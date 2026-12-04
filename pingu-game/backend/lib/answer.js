'use strict';
/**
 * Vérification « textuelle » des réponses : tolère majuscules, accents,
 * ponctuation, articles et petites fautes de frappe.
 */

const STOPWORDS = new Set([
  'le', 'la', 'les', 'l', 'un', 'une', 'des', 'de', 'du', 'd', 'au', 'aux',
  'c', 'est', 'ce', 'cest', 'the', 'a', 'an', 'of',
]);

function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '') // accents
    .replace(/[’'`]/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && !STOPWORDS.has(w))
    .join(' ');
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    prev = cur;
  }
  return prev[b.length];
}

/** Nombre de fautes tolérées selon la longueur de la réponse attendue. */
function tolerance(len) {
  if (len <= 4) return 0;
  if (len <= 10) return 1;
  return 2;
}

function isCorrect(userAnswer, floor) {
  const given = normalize(userAnswer);
  if (!given) return false;

  const rejects = (floor.rejects || []).map(normalize).filter(Boolean);
  if (rejects.some((r) => given === r || ` ${given} `.includes(` ${r} `))) return false;

  for (const raw of floor.answers) {
    const expected = normalize(raw);
    if (!expected) continue;
    if (given === expected) return true;
    // la réponse attendue apparaît comme mot(s) entier(s) dans une phrase plus longue
    if (` ${given} `.includes(` ${expected} `) && given.length <= expected.length + 25) return true;
    // petites fautes de frappe
    if (levenshtein(given.replace(/\s/g, ''), expected.replace(/\s/g, '')) <= tolerance(expected.length)) return true;
  }
  return false;
}

module.exports = { normalize, levenshtein, isCorrect };
