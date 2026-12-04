'use strict';
/**
 * Backend du mini-jeu « Pingu prend la page » — défi KPS, Nuit de l'Info 2026.
 * - Sert le quiz étage par étage (une année du musée = un étage)
 * - Vérifie les réponses côté serveur (les réponses ne sont jamais envoyées au navigateur)
 * - Garde les vies / le score de chaque partie et un classement
 * - Sert le widget à intégrer dans l'application principale : /widget/pingu-game.js
 */
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { isCorrect } = require('./lib/answer');

const PORT = process.env.PORT || 4000;
const MAX_LIVES = 3;
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const FLOORS_FILE = process.env.FLOORS_FILE || path.join(__dirname, 'data', 'floors.json');
const LEADERBOARD_FILE = path.join(__dirname, 'data', 'leaderboard.json');

// ALLOWED_ORIGINS="https://notre-app.netlify.app,http://localhost:5173"  (vide = tout le monde)
const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
const corsOptions = {
  origin: (origin, cb) => cb(null, !origin || !allowed.length || allowed.includes(origin)),
};

const floors = JSON.parse(fs.readFileSync(FLOORS_FILE, 'utf8')).sort((a, b) => a.year - b.year);
let leaderboard = [];
try { leaderboard = JSON.parse(fs.readFileSync(LEADERBOARD_FILE, 'utf8')); } catch { leaderboard = []; }

const sessions = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [id, s] of sessions) if (now - s.lastSeen > SESSION_TTL_MS) sessions.delete(id);
}, 10 * 60 * 1000).unref();

const publicFloor = (f, index) => ({ index, year: f.year, title: f.title, icon: f.icon, question: f.question });

function getSession(req, res) {
  const s = sessions.get(String(req.body && req.body.sessionId));
  if (!s) { res.status(404).json({ error: 'Partie introuvable ou expirée. Relance une partie.' }); return null; }
  s.lastSeen = Date.now();
  return s;
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use('/api', cors(corsOptions));

app.get('/api/health', (_req, res) => res.json({ ok: true, floors: floors.length }));

app.get('/api/game/floors', (_req, res) => res.json({ floors: floors.map(publicFloor) }));

app.post('/api/game/start', (_req, res) => {
  const id = crypto.randomUUID();
  sessions.set(id, {
    id, unlocked: 0, lives: MAX_LIVES, score: 0, wrongOnFloor: 0,
    startedAt: Date.now(), lastSeen: Date.now(), finishedAt: null, submitted: false, gameOver: false,
  });
  res.json({ sessionId: id, lives: MAX_LIVES, floors: floors.map(publicFloor) });
});

app.post('/api/game/answer', (req, res) => {
  const s = getSession(req, res);
  if (!s) return;
  if (s.gameOver) return res.status(409).json({ error: 'Partie terminée.', gameOver: true });

  const floor = Number(req.body.floor);
  const answer = String(req.body.answer || '').slice(0, 120);
  if (!Number.isInteger(floor) || floor < 0 || floor >= floors.length) return res.status(400).json({ error: 'Étage invalide.' });
  if (floor < s.unlocked) return res.json({ correct: true, already: true, fact: floors[floor].fact, score: s.score, unlocked: s.unlocked });
  if (floor > s.unlocked) return res.status(409).json({ error: "Pingu n'a pas encore atteint cet étage !" });

  const f = floors[floor];
  if (isCorrect(answer, f)) {
    const bonus = Math.max(0, 50 - 20 * s.wrongOnFloor);
    s.score += 100 + bonus;
    s.unlocked += 1;
    s.wrongOnFloor = 0;
    const finished = s.unlocked === floors.length;
    if (finished) s.finishedAt = Date.now();
    return res.json({ correct: true, fact: f.fact, score: s.score, unlocked: s.unlocked, finished });
  }

  s.lives -= 1;
  s.wrongOnFloor += 1;
  if (s.lives <= 0) s.gameOver = true;
  res.json({ correct: false, lives: s.lives, gameOver: s.gameOver, hint: f.hint || null, score: s.score });
});

app.post('/api/game/score', (req, res) => {
  const s = getSession(req, res);
  if (!s) return;
  if (!s.finishedAt) return res.status(409).json({ error: "Pingu n'a pas encore atteint le toit !" });
  if (s.submitted) return res.status(409).json({ error: 'Score déjà enregistré.' });

  const name = String(req.body.name || '').replace(/[<>]/g, '').trim().slice(0, 20) || 'Anonyme';
  const fish = Math.max(0, Math.min(Number(req.body.fish) || 0, floors.length * 2));
  const seconds = Math.round((s.finishedAt - s.startedAt) / 1000);
  const timeBonus = Math.max(0, 300 - seconds);
  const total = s.score + fish * 10 + timeBonus + s.lives * 50;

  s.submitted = true;
  const entry = { name, score: total, seconds, date: new Date().toISOString() };
  leaderboard.push(entry);
  leaderboard.sort((a, b) => b.score - a.score || a.seconds - b.seconds);
  leaderboard = leaderboard.slice(0, 20);
  fs.writeFile(LEADERBOARD_FILE, JSON.stringify(leaderboard, null, 2), () => {});
  const rank = leaderboard.indexOf(entry) + 1 || null;
  res.json({ total, seconds, rank, leaderboard: leaderboard.slice(0, 10) });
});

app.get('/api/game/leaderboard', (_req, res) => res.json({ leaderboard: leaderboard.slice(0, 10) }));

// Le widget (script à inclure dans l'application principale)
app.use('/widget', cors(), express.static(path.join(__dirname, 'public'), { maxAge: '5m' }));
// Page de démonstration qui imite l'application principale
app.use('/', express.static(path.join(__dirname, 'demo')));

app.listen(PORT, () => console.log(`🐧 Pingu backend prêt sur http://localhost:${PORT}  (${floors.length} étages)`));
