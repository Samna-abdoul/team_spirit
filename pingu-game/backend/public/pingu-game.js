/*!
 * « Pingu prend la page ! » — défi KPS (Kernel Panic Systems), Nuit de l'Info 2026
 * Un jeu de plateforme où CHAQUE élément du décor est un vrai élément HTML :
 *   <section> = un étage du musée (une année)      <div>    = la dalle de l'étage
 *   <p>       = plateforme (ses lettres s'effritent) <button> = trampoline
 *   <form>    = terminal du quiz (la porte)          <ul><li> = échelle vers l'étage suivant
 *   <kbd>     = bug qui patrouille                   <span>   = poissons, cœurs
 *   <footer>  = toit / podium                        <ol>     = classement
 * Puis, en bonus, Pingu sort du musée et « prend la page » : il saute sur les
 * vrais éléments de l'application principale (titres, paragraphes, boutons...).
 *
 * Intégration (une seule ligne dans l'app principale) :
 *   <script src="https://VOTRE-BACKEND/widget/pingu-game.js"
 *           data-api="https://VOTRE-BACKEND"
 *           data-trigger="#pingu-icon"></script>
 * Ou en JS : window.PinguGame.open()
 */
(function () {
  'use strict';
  if (window.PinguGame) return;

  var script = document.currentScript;
  var ds = (script && script.dataset) || {};
  var CFG = {
    api: (ds.api || (script && script.src ? new URL(script.src).origin : '')).replace(/\/$/, ''),
    trigger: ds.trigger || '#pingu-icon, [data-pingu-trigger], .pingu-icon',
    sprite: ds.sprite || '', // URL de l'image officielle de Pingu (mascotte KPS), sinon SVG intégré
    // Mode démo hors-ligne (aperçu sans serveur) : URL d'un floors.json public.
    // ⚠ Les réponses sont alors visibles dans le navigateur : à n'utiliser que pour une démo.
    demo: ds.demo || '',
  };

  // ---------- Lien avec le musée : récompenses en jetons ----------
  // L'application écoute window "pingu:reward" pour créditer les jetons de la roue.
  function reward(kind, detail) {
    try { window.dispatchEvent(new CustomEvent('pingu:reward', { detail: Object.assign({ kind: kind }, detail || {}) })); } catch (e) { /* ignore */ }
  }

  // ---------- Constantes de jeu ----------
  var FH = 380;        // hauteur d'un étage
  var SLAB = 28;       // épaisseur de la dalle
  var PW = 40, PH = 48;
  var GRAV = 0.55, SPEED = 4.2, JUMP = -12, BOUNCE = -16, CLIMB = 3.2;

  var PENGUIN_SVG =
    '<svg viewBox="0 0 40 48" width="40" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<ellipse cx="11" cy="46" rx="7" ry="2.6" fill="#f59e0b"/><ellipse cx="29" cy="46" rx="7" ry="2.6" fill="#f59e0b"/>' +
    '<ellipse cx="20" cy="27" rx="15.5" ry="18.5" fill="#1e293b"/>' +
    '<ellipse cx="21" cy="31" rx="10" ry="13.5" fill="#f8fafc"/>' +
    '<ellipse cx="5.5" cy="29" rx="3.4" ry="9" fill="#0f172a" transform="rotate(16 5.5 29)"/>' +
    '<ellipse cx="34.5" cy="29" rx="3.4" ry="9" fill="#0f172a" transform="rotate(-16 34.5 29)"/>' +
    '<circle cx="16" cy="17" r="3.3" fill="#fff"/><circle cx="26" cy="17" r="3.3" fill="#fff"/>' +
    '<circle cx="17.3" cy="17.4" r="1.7" fill="#0f172a"/><circle cx="27.3" cy="17.4" r="1.7" fill="#0f172a"/>' +
    '<path d="M18 21.5 L29 23 L19 26 Z" fill="#f59e0b"/>' +
    '<path d="M9 36 Q21 41 33 36 L33 39 Q21 44 9 39 Z" fill="#ef4444"/>' +
    '</svg>';

  function spriteHTML() {
    return CFG.sprite
      ? '<img src="' + CFG.sprite.replace(/"/g, '') + '" alt="Pingu" width="40" height="48" style="width:40px;height:48px;object-fit:contain;display:block">'
      : PENGUIN_SVG;
  }

  // Charte du musée (même code couleur que la page d'accueil) : nuit #253650 · ivoire #F5EFE3 · laiton #D4A84B
  var N = '#253650', I = '#F5EFE3', L = '#D4A84B';
  var LA = function (a) { return 'rgba(212,168,75,' + a + ')'; };   // laiton transparent
  var IA = function (a) { return 'rgba(245,239,227,' + a + ')'; };  // ivoire transparent
  var NA = function (a) { return 'rgba(37,54,80,' + a + ')'; };     // nuit transparente
  var TITLE = '"Fraunces",Georgia,serif';
  var CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box}',
    '.root{position:fixed;inset:0;font:14px/1.4 "Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:' + I + ';background-color:' + N + ';',
    ' background-image:radial-gradient(ellipse 70% 55% at 30% 15%,' + LA(.14) + ',transparent 70%),radial-gradient(ellipse 70% 60% at 85% 95%,' + IA(.1) + ',transparent 70%);overflow:hidden;user-select:none}',
    '.root::before{content:"";position:absolute;inset:0;background-image:radial-gradient(' + LA(.14) + ' 1.2px,transparent 1.2px);background-size:44px 44px;opacity:.6;pointer-events:none}',
    '.hud{position:absolute;top:0;left:0;right:0;height:56px;display:flex;align-items:center;gap:18px;padding:0 18px;',
    ' background:' + NA(.88) + ';border-bottom:1px solid ' + IA(.1) + ';color:' + I + ';z-index:10;backdrop-filter:blur(10px)}',
    '.hud b{color:' + L + '}.hud .title{font-family:' + TITLE + ';font-weight:700;font-size:17px;letter-spacing:.01em;color:' + I + '}',
    '.hud .grow{flex:1}.heart{font-size:18px;transition:transform .3s,filter .3s}.heart.lost{filter:grayscale(1) opacity(.35);transform:scale(.7)}',
    '.hud button{all:unset;cursor:pointer;padding:7px 14px;border-radius:999px;background:' + IA(.06) + ';color:' + I + ';font-weight:600;border:1px solid ' + IA(.18) + ';transition:border-color .2s,color .2s}',
    '.hud button:hover{border-color:' + L + ';color:' + L + '}',
    '.stage{position:absolute;top:56px;left:0;right:0;bottom:0;overflow:hidden}',
    '.tower{position:absolute;left:50%;top:0;will-change:transform}',
    'section.floor{position:absolute;left:0;width:100%;height:' + FH + 'px;border-left:3px solid ' + LA(.45) + ';border-right:3px solid ' + LA(.45) + ';',
    ' background:linear-gradient(180deg,' + IA(.02) + ',' + IA(.07) + ')}',
    'section.floor.roof{border:0;background:none}',
    'section.floor .bgyear{position:absolute;right:20px;top:24px;font-family:' + TITLE + ';font-size:88px;font-weight:700;color:' + LA(.16) + ';pointer-events:none}',
    'div.slab{position:absolute;left:-3px;right:-3px;bottom:0;height:' + SLAB + 'px;background:repeating-linear-gradient(90deg,' + IA(.07) + ' 0 38px,' + IA(.14) + ' 38px 40px);',
    ' border-top:3px solid ' + L + ';display:flex;align-items:center;padding-left:90px;font-family:' + TITLE + ';font-weight:700;letter-spacing:.08em;color:' + I + ';font-size:13px}',
    'section.roof div.slab{background:repeating-linear-gradient(90deg,' + LA(.18) + ' 0 38px,' + LA(.35) + ' 38px 40px)}',
    'p.plat{position:absolute;margin:0;padding:6px 12px;background:' + I + ';color:' + N + ';border-radius:10px;border:1.5px solid ' + LA(.5) + ';border-bottom:5px solid ' + L + ';',
    ' font-size:12px;font-weight:700;white-space:nowrap;overflow:visible;text-align:center;box-shadow:0 12px 26px -12px rgba(0,0,0,.6)}',
    'p.plat span{display:inline-block;transition:transform .9s ease-in,opacity .9s}',
    'p.plat span.fall{transform:translateY(260px) rotate(200deg);opacity:0}',
    'button.spring{all:unset;position:absolute;height:26px;width:80px;cursor:default;border-radius:13px 13px 4px 4px;',
    ' background:' + L + ';color:' + N + ';font-size:11px;font-weight:900;text-align:center;line-height:26px;',
    ' box-shadow:0 6px 0 ' + NA(.9) + ',0 10px 20px -6px ' + LA(.7) + ';transition:transform .12s}',
    'button.spring.pressed{transform:scaleY(.55) translateY(10px)}',
    'form.term{position:absolute;right:14px;bottom:' + SLAB + 'px;margin:0;padding:10px;background:' + I + ';color:' + N + ';border:2px solid ' + LA(.45) + ';',
    ' border-bottom:0;border-radius:18px 18px 0 0;font-size:12.5px;transition:border-color .2s,box-shadow .2s;box-shadow:0 24px 50px -18px rgba(0,0,0,.7)}',
    'form.term .chat-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;padding-bottom:5px;border-bottom:1px solid ' + LA(.3) + '}',
    'form.term .lbl{display:inline-flex;align-items:center;gap:4px;color:' + N + ';font-size:10.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}',
    'form.term .lock{font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;background:' + LA(.2) + ';color:' + N + '}',
    'form.term.done .lock{background:' + L + ';color:' + N + '}',
    'form.term .chat-log{display:flex;flex-direction:column;gap:5px;max-height:112px;overflow-y:auto;margin-bottom:7px;padding-right:2px}',
    'form.term .bubble{padding:6px 9px;border-radius:10px;font-size:12px;line-height:1.35;max-width:94%;word-break:break-word}',
    'form.term .bubble.bot{align-self:flex-start;background:' + NA(.06) + ';color:' + N + ';border:1px solid ' + LA(.35) + '}',
    'form.term .bubble.user{align-self:flex-end;background:' + L + ';color:' + N + ';font-weight:600}',
    'form.term .bubble.err{align-self:flex-start;background:' + N + ';color:' + I + ';border:1px solid ' + L + '}',
    'form.term .bubble.ok{align-self:flex-start;background:' + LA(.18) + ';color:' + N + ';border:1px solid ' + L + '}',
    'form.term .row{display:flex;gap:6px}',
    'form.term input{all:unset;flex:1;min-width:0;background:#fff;border:1px solid ' + LA(.45) + ';border-radius:10px;padding:6px 9px;color:' + N + ';font-size:12.5px}',
    'form.term input::placeholder{color:' + N + ';opacity:.5}',
    'form.term input:disabled{opacity:.6}',
    'form.term button{all:unset;cursor:pointer;background:' + L + ';color:' + N + ';font-weight:800;border-radius:10px;padding:6px 12px;font-size:12px}',
    'form.term button:hover:not(:disabled){background:' + N + ';color:' + I + '}',
    'form.term button:disabled{opacity:.45;cursor:default}',
    'form.term.near{border-color:' + L + ';box-shadow:0 0 0 4px ' + LA(.35) + ',0 14px 32px ' + LA(.25) + '}',
    'form.term.done{border-color:' + L + '}',
    'form.term.shake{animation:shake .4s}',
    '@keyframes shake{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}',
    'ul.ladder{position:absolute;left:22px;bottom:' + SLAB + 'px;height:' + FH + 'px;width:50px;margin:0;padding:6px 0;list-style:none;',
    ' display:flex;flex-direction:column;justify-content:space-between;border-left:5px solid ' + L + ';border-right:5px solid ' + L + ';',
    ' transform:scaleY(0);transform-origin:bottom;transition:transform 1s cubic-bezier(.2,.9,.25,1.15);z-index:2}',
    'ul.ladder.open{transform:scaleY(1)}ul.ladder li{height:5px;background:' + I + ';border-radius:2px}',
    'span.fish{position:absolute;font-size:22px;filter:drop-shadow(0 2px 8px ' + LA(.7) + ');animation:bob 1.6s ease-in-out infinite}',
    'span.fish.taken{animation:none;transform:translateY(-40px) scale(1.6);opacity:0;transition:all .4s}',
    '@keyframes bob{50%{transform:translateY(-6px)}}',
    'kbd.bug{position:absolute;bottom:' + SLAB + 'px;font:800 11px/1 "Space Mono",ui-monospace,monospace;background:' + N + ';color:' + L + ';border:2px dashed ' + L + ';',
    ' padding:5px 6px;border-radius:6px 6px 2px 2px;box-shadow:0 4px 14px ' + LA(.45) + '}',
    '.pingu{position:absolute;width:' + PW + 'px;height:' + PH + 'px;z-index:5;pointer-events:none;transform-origin:50% 100%}',
    '.pingu .spr{width:100%;height:100%;transition:transform .08s;filter:drop-shadow(0 4px 8px rgba(0,0,0,.45))}',
    '.pingu.walk .spr{animation:waddle .28s infinite alternate}',
    '@keyframes waddle{from{rotate:-7deg}to{rotate:7deg}}',
    '.pingu.hurt{animation:hurt .5s}@keyframes hurt{25%,75%{opacity:.2}}',
    'footer.podium{position:absolute;left:50%;bottom:' + SLAB + 'px;transform:translateX(-50%);width:min(420px,92%);padding:18px;',
    ' background:' + I + ';border:2px solid ' + LA(.5) + ';border-radius:22px 22px 0 0;text-align:center;color:' + N + ';box-shadow:0 24px 60px -15px rgba(0,0,0,.6)}',
    'footer.podium h3{margin:0 0 6px;color:' + N + ';font-family:' + TITLE + ';font-size:20px}footer.podium p{margin:4px 0;color:' + NA(.8) + '}',
    'footer.podium form{display:flex;gap:6px;margin:8px 0}',
    'footer.podium input{all:unset;flex:1;background:#fff;border:1px solid ' + LA(.45) + ';border-radius:10px;padding:6px 9px;color:' + N + '}',
    'footer.podium button{all:unset;cursor:pointer;background:' + L + ';color:' + N + ';font-weight:800;border-radius:999px;padding:7px 14px}',
    'footer.podium button.alt{background:' + N + ';color:' + I + '}',
    'footer.podium ol{text-align:left;margin:6px 0 8px;padding-left:22px;max-height:110px;overflow:auto;font-size:12.5px;color:' + NA(.85) + '}',
    'footer.podium .btns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}',
    '.toast{position:absolute;left:50%;top:72px;transform:translateX(-50%);background:' + I + ';color:' + N + ';',
    ' padding:9px 16px;border-radius:14px;font-weight:700;z-index:20;opacity:0;transition:opacity .25s;pointer-events:none;max-width:90%;text-align:center;box-shadow:0 14px 30px -10px rgba(0,0,0,.6)}',
    '.toast.show{opacity:1}',
    '.banner{position:absolute;left:0;right:0;top:40%;text-align:center;z-index:15;pointer-events:none;opacity:0}',
    '.banner.show{animation:banner 2.2s ease-out}',
    '.banner .y{font-family:' + TITLE + ';font-size:76px;font-weight:700;color:' + L + ';text-shadow:0 6px 30px rgba(0,0,0,.5)}.banner .t{font-size:18px;color:' + I + ';font-weight:700;text-shadow:0 2px 12px rgba(0,0,0,.6)}',
    '@keyframes banner{0%{opacity:0;transform:scale(.8)}15%,70%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.05)}}',
    '.panel{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:' + NA(.8) + ';backdrop-filter:blur(6px);z-index:30}',
    '.panel .box{background:' + N + ';border:1px solid ' + LA(.4) + ';border-radius:26px;padding:26px 30px;max-width:460px;text-align:center;color:' + I + ';box-shadow:0 40px 80px -30px rgba(0,0,0,.9)}',
    '.panel h2{margin:0 0 8px;color:' + I + ';font-family:' + TITLE + '}.panel p{color:' + IA(.8) + '}.panel b{color:' + L + '}',
    '.panel button{all:unset;cursor:pointer;margin:6px;background:' + L + ';color:' + N + ';font-weight:700;border-radius:999px;padding:10px 22px;box-shadow:0 8px 24px -10px ' + LA(.8) + '}',
    '.panel button:hover{background:' + I + '}',
    '.panel kbd{background:' + LA(.15) + ';border:1px solid ' + LA(.4) + ';color:' + L + ';border-radius:6px;padding:1px 6px;font-size:12px;font-family:"Space Mono",ui-monospace,monospace}',
    '.pad{position:absolute;bottom:14px;left:0;right:0;display:none;justify-content:space-between;padding:0 14px;z-index:12;pointer-events:none}',
    '.pad div{display:flex;gap:10px}',
    '.pad button{all:unset;pointer-events:auto;width:58px;height:58px;border-radius:50%;background:' + IA(.95) + ';border:2px solid ' + L + ';',
    ' color:' + N + ';font-size:22px;text-align:center;line-height:58px;touch-action:none;box-shadow:0 6px 16px rgba(0,0,0,.4)}',
    '@media (pointer:coarse){.pad{display:flex}}',
  ].join('\n');

  // ---------- État ----------
  var host, shadow, root, stage, tower, pinguEl, hudEls = {}, toastEl, bannerEl;
  var S = null;           // état de la partie
  var keys = { left: false, right: false, up: false, down: false };
  var jumpBuf = 0;
  var raf = 0, lastT = 0, running = false;
  var savedOverflow = '';

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'style') e.style.cssText = attrs[k];
      else if (k === 'class') e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // ---------- Moteur local (mode démo uniquement) ----------
  var DEMO = { floors: null, s: null, board: [] };
  function norm(str) {
    var STOP = { le: 1, la: 1, les: 1, l: 1, un: 1, une: 1, des: 1, de: 1, du: 1, d: 1, au: 1, aux: 1, c: 1, est: 1, the: 1, a: 1, an: 1, of: 1 };
    return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[’'`]/g, ' ').replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(function (w) { return w && !STOP[w]; }).join(' ');
  }
  function lev(a, b) {
    var prev = [], i, j; for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) { var cur = [i]; for (j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
    return prev[b.length];
  }
  function demoCorrect(ans, f) {
    var g = norm(ans); if (!g) return false;
    if ((f.rejects || []).map(norm).some(function (r) { return r && (g === r || (' ' + g + ' ').indexOf(' ' + r + ' ') >= 0); })) return false;
    return f.answers.some(function (raw) {
      var e = norm(raw); if (!e) return false;
      if (g === e || ((' ' + g + ' ').indexOf(' ' + e + ' ') >= 0 && g.length <= e.length + 25)) return true;
      var tol = e.length <= 4 ? 0 : e.length <= 10 ? 1 : 2;
      return lev(g.replace(/\s/g, ''), e.replace(/\s/g, '')) <= tol;
    });
  }
  function demoApi(path, body) {
    var load = DEMO.floors ? Promise.resolve(DEMO.floors) : fetch(CFG.demo).then(function (r) { return r.json(); }).then(function (f) { DEMO.floors = f.sort(function (a, b) { return a.year - b.year; }); return DEMO.floors; });
    return load.then(function (floors) {
      var pub = floors.map(function (f, i) { return { index: i, year: f.year, title: f.title, icon: f.icon, question: f.question }; });
      if (path === '/api/game/start') { DEMO.s = { unlocked: 0, lives: 3, score: 0, wrong: 0, t0: Date.now(), end: 0 }; return { sessionId: 'demo', lives: 3, floors: pub }; }
      if (path === '/api/game/leaderboard') return { leaderboard: DEMO.board };
      var s = DEMO.s;
      if (path === '/api/game/answer') {
        var f = floors[body.floor];
        if (demoCorrect(body.answer, f)) {
          s.score += 100 + Math.max(0, 50 - 20 * s.wrong); s.unlocked++; s.wrong = 0;
          var fin = s.unlocked === floors.length; if (fin) s.end = Date.now();
          return { correct: true, fact: f.fact, score: s.score, unlocked: s.unlocked, finished: fin };
        }
        s.lives--; s.wrong++;
        return { correct: false, lives: s.lives, gameOver: s.lives <= 0, hint: f.hint, score: s.score };
      }
      if (path === '/api/game/score') {
        var sec = Math.round((s.end - s.t0) / 1000);
        var total = s.score + body.fish * 10 + Math.max(0, 300 - sec) + s.lives * 50;
        DEMO.board.push({ name: String(body.name || 'Anonyme').slice(0, 20), score: total, seconds: sec });
        DEMO.board.sort(function (a, b) { return b.score - a.score; });
        return { total: total, seconds: sec, rank: 1 + DEMO.board.findIndex(function (e) { return e.score === total; }), leaderboard: DEMO.board };
      }
      throw new Error('Route inconnue (démo)');
    });
  }

  function api(path, body) {
    if (CFG.demo) return demoApi(path, body);
    var ctrl = new AbortController();
    var t = setTimeout(function () { ctrl.abort(); }, 8000);
    return fetch(CFG.api + path, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    }).then(function (r) {
      clearTimeout(t);
      return r.json().then(function (j) { if (!r.ok && !('correct' in j)) throw new Error(j.error || 'Erreur serveur'); return j; });
    });
  }

  // ---------- Construction de l'interface ----------
  function ensureHost() {
    if (host) return;
    host = el('div', { id: 'pingu-game-host', style: 'position:fixed;inset:0;z-index:2147483000;display:none' });
    document.body.appendChild(host);
    shadow = host.attachShadow({ mode: 'open' });
    shadow.appendChild(el('style', null, CSS));
    root = el('div', { class: 'root', role: 'application', 'aria-label': 'Jeu Pingu prend la page' });
    root.innerHTML =
      '<header class="hud">' +
      '<span class="title">🐧 PINGU PREND LA PAGE</span>' +
      '<span>Étage <b data-h="floor">-</b></span><span>Année <b data-h="year">-</b></span>' +
      '<span data-h="hearts"></span><span>🐟 <b data-h="fish">0</b></span><span>⭐ <b data-h="score">0</b></span>' +
      '<span class="grow"></span><button data-h="help" title="Aide">?</button><button data-h="close" title="Fermer (Échap)">✕</button>' +
      '</header><div class="stage"></div><div class="toast"></div><div class="banner"><div class="y"></div><div class="t"></div></div>' +
      '<div class="pad"><div><button data-k="left">◀</button><button data-k="right">▶</button></div>' +
      '<div><button data-k="down">▼</button><button data-k="up">▲</button></div></div>';
    shadow.appendChild(root);
    stage = root.querySelector('.stage');
    toastEl = root.querySelector('.toast');
    bannerEl = root.querySelector('.banner');
    root.querySelectorAll('[data-h]').forEach(function (n) { hudEls[n.getAttribute('data-h')] = n; });
    hudEls.close.addEventListener('click', close);
    hudEls.help.addEventListener('click', function () { showPanel(helpHTML(), [['C\'est parti !', hidePanel]]); });
    root.querySelectorAll('.pad button').forEach(function (b) {
      var k = b.getAttribute('data-k');
      var on = function (e) { e.preventDefault(); keys[k] = true; if (k === 'up') jumpBuf = 8; };
      var off = function (e) { e.preventDefault(); keys[k] = false; };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off);
      b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
    });
  }

  function helpHTML() {
    return '<h2>Aide Pingu à monter au sommet du musée !</h2>' +
      '<p>Chaque étage correspond à une année des réussites de l\'Humanité. Approche Pingu du <b>chat</b> et réponds au quiz en toutes lettres : ' +
      'une bonne réponse déploie l\'<b>échelle</b> vers l\'étage suivant.</p>' +
      '<p><kbd>←</kbd><kbd>→</kbd> / <kbd>Q</kbd><kbd>D</kbd> se déplacer · <kbd>Espace</kbd> / <kbd>↑</kbd> sauter · <kbd>↑</kbd><kbd>↓</kbd> sur l\'échelle : grimper<br>' +
      '<kbd>Entrée</kbd> valider · <kbd>Échap</kbd> quitter la saisie / fermer</p>' +
      '<p>Le trampoline <b>BOING</b> permet d\'attraper les poissons 🐟 · Évite les <b>BUG</b> · 3 mauvaises réponses = game over.</p>';
  }

  function showPanel(html, buttons) {
    hidePanel();
    var p = el('div', { class: 'panel' });
    var box = el('div', { class: 'box' }, html);
    (buttons || []).forEach(function (b) {
      var btn = el('button', null, esc(b[0]));
      btn.addEventListener('click', b[1]);
      box.appendChild(btn);
    });
    p.appendChild(box);
    root.appendChild(p);
    S && (S.paused = true);
  }
  function hidePanel() {
    var p = root && root.querySelector('.panel');
    if (p) p.remove();
    S && (S.paused = false);
  }

  function toast(msg, ms) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 2200);
  }
  function banner(year, title) {
    bannerEl.querySelector('.y').textContent = year;
    bannerEl.querySelector('.t').textContent = title;
    bannerEl.classList.remove('show'); void bannerEl.offsetWidth; bannerEl.classList.add('show');
  }

  function buildTower(floors) {
    stage.innerHTML = '';
    var n = floors.length;
    var TW = Math.min(880, window.innerWidth - 16);
    var H = (n + 1) * FH;
    tower = el('div', { class: 'tower', style: 'width:' + TW + 'px;height:' + H + 'px' });
    var formW = Math.min(340, Math.round(TW * 0.46));
    var fl = [];

    floors.forEach(function (f, i) {
      var sec = el('section', { class: 'floor', 'data-floor': i, style: 'top:' + (H - (i + 1) * FH) + 'px', 'aria-label': 'Étage ' + (i + 1) + ' : ' + f.year });
      sec.appendChild(el('div', { class: 'bgyear' }, String(f.year)));
      var slab = el('div', { class: 'slab' }, esc(f.icon || '') + '&nbsp; ' + f.year + ' — ' + esc(f.title).toUpperCase());

      var plat = el('p', { class: 'plat', style: 'left:' + Math.round(TW * 0.14) + 'px;bottom:' + (SLAB + 95) + 'px;min-width:' + Math.round(TW * 0.28) + 'px' });
      plat.innerHTML = Array.from(f.title).map(function (c) { return '<span>' + (c === ' ' ? '&nbsp;' : esc(c)) + '</span>'; }).join('');

      var springX = Math.round(TW * 0.44);
      var spring = el('button', { class: 'spring', type: 'button', tabindex: '-1', style: 'left:' + springX + 'px;bottom:' + (SLAB + 60) + 'px' }, 'BOING');

      var form = el('form', { class: 'term', style: 'width:' + formW + 'px', autocomplete: 'off' });
      form.innerHTML =
        '<div class="chat-head">' +
        '<span class="lbl">💬 Chat Pingu • Quiz ' + f.year + '</span>' +
        '<span class="lock">🔒 Quiz requis</span>' +
        '</div>' +
        '<div class="chat-log">' +
        '<div class="bubble bot">🐧 Salut ! En <b>' + f.year + '</b>, réponds à ce quiz pour passer à l’étage supérieur : ' + esc(f.question) + '</div>' +
        '</div>' +
        '<div class="row"><input name="answer" maxlength="100" placeholder="Approche Pingu du chat…" disabled>' +
        '<button type="submit" disabled>Envoyer</button></div>';

      var ladder = el('ul', { class: 'ladder', 'aria-label': 'Échelle vers l\'étage suivant' });
      for (var r = 0; r < 14; r++) ladder.appendChild(el('li'));

      var fish1 = el('span', { class: 'fish', style: 'left:' + (springX + 26) + 'px;bottom:' + (SLAB + 250) + 'px' }, '🐟');
      var fish2 = el('span', { class: 'fish', style: 'left:' + Math.round(TW * 0.24) + 'px;bottom:' + (SLAB + 200) + 'px' }, '🐟');

      sec.appendChild(ladder); sec.appendChild(plat); sec.appendChild(spring); sec.appendChild(form);
      sec.appendChild(fish1); sec.appendChild(fish2); sec.appendChild(slab);

      var bug = null;
      if (i >= 1) {
        bug = el('kbd', { class: 'bug', title: 'Un bug !' }, 'BUG');
        sec.appendChild(bug);
      }
      tower.appendChild(sec);

      var item = {
        i: i, f: f, sec: sec, slab: slab, plat: plat, spring: spring, form: form, ladder: ladder,
        input: form.querySelector('input'), btn: form.querySelector('button'),
        chatLog: form.querySelector('.chat-log'), lockBadge: form.querySelector('.lock'),
        fish: [fish1, fish2], bug: bug, bugX: 110, bugDir: 1, bugMax: TW - formW - 55, bugSpeed: 1 + i * 0.25,
        solved: false, near: false,
      };
      form.addEventListener('submit', function (e) { e.preventDefault(); submitAnswer(item); });
      item.input.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); item.input.blur(); } });
      fl.push(item);
    });

    // Le toit
    var roof = el('section', { class: 'floor roof', 'data-floor': n, style: 'top:0px' });
    var roofSlab = el('div', { class: 'slab' }, '🏁&nbsp; TOIT DU MUSÉE');
    var podium = el('footer', { class: 'podium' });
    podium.innerHTML =
      '<h3>🏆 Pingu a atteint le toit !</h3><p data-r="score"></p>' +
      '<form autocomplete="off"><input maxlength="20" placeholder="Ton pseudo" disabled><button type="submit" disabled>Graver mon nom</button></form>' +
      '<ol></ol><div class="btns"><button type="button" class="alt" data-r="page">🐧 Laisser Pingu prendre la page</button>' +
      '<button type="button" data-r="replay">Rejouer</button></div>';
    roof.appendChild(podium); roof.appendChild(roofSlab);
    tower.appendChild(roof);

    pinguEl = el('div', { class: 'pingu' }, '<div class="spr">' + spriteHTML() + '</div>');
    tower.appendChild(pinguEl);
    stage.appendChild(tower);

    var pForm = podium.querySelector('form');
    pForm.addEventListener('submit', function (e) { e.preventDefault(); submitScore(pForm); });
    pForm.querySelector('input').addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); e.target.blur(); } });
    podium.querySelector('[data-r="page"]').addEventListener('click', pageMode);
    podium.querySelector('[data-r="replay"]').addEventListener('click', restart);

    S.TW = TW; S.H = H; S.n = n; S.fl = fl;
    S.roof = { sec: roof, slab: roofSlab, podium: podium, form: pForm };
    loadLeaderboard();
  }

  // Coordonnées d'un élément HTML dans le repère de la tour
  function rel(node) {
    var r = node.getBoundingClientRect(), t = tower.getBoundingClientRect();
    return { left: r.left - t.left, top: r.top - t.top, right: r.right - t.left, bottom: r.bottom - t.top, el: node };
  }

  function currentFloor() {
    return clamp(Math.floor((S.H - (S.y + PH)) / FH), 0, S.n);
  }

  // Toutes les surfaces solides : ce sont les éléments HTML eux-mêmes
  function platforms(cur) {
    var out = [];
    for (var i = Math.max(0, cur - 1); i <= Math.min(S.n - 1, cur + 1); i++) {
      var f = S.fl[i];
      var s = rel(f.slab); s.type = 'slab'; s.floor = i; out.push(s);
      if (f.plat.isConnected) { var p = rel(f.plat); p.type = 'plat'; out.push(p); }
      var b = rel(f.spring); b.type = 'spring'; b.item = f; out.push(b);
    }
    if (cur >= S.n - 1) {
      var rs = rel(S.roof.slab); rs.type = 'slab'; rs.floor = S.n; out.push(rs);
      var pd = rel(S.roof.podium); pd.type = 'plat'; out.push(pd);
    }
    return out;
  }

  function ladderAt(cur, tolTop) {
    for (var i = Math.max(0, cur - 1); i <= Math.min(S.n - 1, cur); i++) {
      var f = S.fl[i];
      if (!f.solved) continue;
      var l = rel(f.ladder);
      if (S.x + PW - 6 > l.left && S.x + 6 < l.right && S.y + PH > l.top - (tolTop || 0) && S.y < l.bottom) return l;
    }
    return null;
  }

  function overlap(a, pad) {
    pad = pad || 0;
    return S.x + PW > a.left - pad && S.x < a.right + pad && S.y + PH > a.top - pad && S.y < a.bottom + pad;
  }

  function spawnAt(floor) {
    S.x = 92;
    S.y = S.H - floor * FH - SLAB - PH;
    S.vx = 0; S.vy = 0; S.climbing = false; S.onGround = true;
  }

  // ---------- Boucle de jeu ----------
  function step(dt) {
    var cur = currentFloor();
    var dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (dir) S.facing = dir;

    var lad = ladderAt(cur, keys.down ? 4 : 0);
    if (lad && (keys.up || keys.down)) { S.climbing = true; jumpBuf = 0; }
    if (S.climbing && !lad) S.climbing = false;

    var prevFeet = S.y + PH;
    if (S.climbing) {
      S.vx = dir * 1.5;
      S.vy = keys.up ? -CLIMB : keys.down ? CLIMB : 0;
      S.x += (((lad.left + lad.right) / 2 - PW / 2) - S.x) * 0.25 * dt;
    } else {
      S.vx = dir * SPEED;
      S.vy = Math.min(S.vy + GRAV * dt, 14);
      if (jumpBuf > 0 && S.onGround) { S.vy = JUMP; S.onGround = false; jumpBuf = 0; }
    }
    if (jumpBuf > 0) jumpBuf -= dt;

    S.x = clamp(S.x + S.vx * dt, 0, S.TW - PW);
    S.y += S.vy * dt;

    // Verrouillage strict : impossible de passer à l'étage supérieur sans avoir réussi le quiz
    var minAllowedY = S.H - (S.unlocked + 1) * FH;
    if (S.y < minAllowedY) {
      S.y = minAllowedY;
      if (S.vy < 0) S.vy = 0;
    }

    S.onGround = false;
    if (!S.climbing && S.vy >= 0) {
      var feet = S.y + PH;
      var plats = platforms(cur);
      for (var k = 0; k < plats.length; k++) {
        var p = plats[k];
        if (S.x + PW - 8 > p.left && S.x + 8 < p.right && prevFeet <= p.top + 2 && feet >= p.top) {
          S.y = p.top - PH; S.vy = 0; S.onGround = true;
          if (p.type === 'spring') bounce(p.item);
          break;
        }
      }
    }
    // sécurité : jamais sous le rez-de-chaussée
    var floorY = S.H - SLAB - PH;
    if (S.y > floorY) { S.y = floorY; S.vy = 0; S.onGround = true; }

    cur = currentFloor();
    interact(cur, dt);

    // rendu
    pinguEl.style.left = S.x + 'px';
    pinguEl.style.top = S.y + 'px';
    pinguEl.firstChild.style.transform = 'scaleX(' + S.facing + ')';
    pinguEl.classList.toggle('walk', !!dir && (S.onGround || S.climbing));

    var V = stage.clientHeight;
    var target = clamp(V * 0.58 - (S.y + PH / 2), V - S.H, 0);
    S.cam += (target - S.cam) * Math.min(1, 0.12 * dt);
    tower.style.transform = 'translate(-50%,' + S.cam.toFixed(1) + 'px)';
  }

  function bounce(item) {
    S.vy = BOUNCE; S.onGround = false;
    item.spring.classList.add('pressed');
    setTimeout(function () { item.spring.classList.remove('pressed'); }, 140);
  }

  function interact(cur, dt) {
    // nouvel étage atteint
    if (cur > S.maxFloor && S.onGround) {
      S.maxFloor = cur;
      if (cur === S.n) reachRoof();
      else banner(S.fl[cur].f.year, S.fl[cur].f.title);
      renderHUD();
    } else if (S.onGround && cur !== S.lastHudFloor) renderHUD();

    for (var i = Math.max(0, cur - 1); i <= Math.min(S.n - 1, cur + 1); i++) {
      var f = S.fl[i];
      // poissons
      f.fish.forEach(function (fe) {
        if (!fe.classList.contains('taken') && overlap(rel(fe))) {
          fe.classList.add('taken'); S.fish++; renderHUD(); toast('+1 🐟 · +1 jeton', 900); reward('fish');
        }
      });
      // bugs
      if (f.bug) {
        f.bugX += f.bugDir * f.bugSpeed * dt;
        if (f.bugX > f.bugMax) { f.bugX = f.bugMax; f.bugDir = -1; }
        if (f.bugX < 110) { f.bugX = 110; f.bugDir = 1; }
        f.bug.style.left = f.bugX + 'px';
        if (!S.invuln && overlap(rel(f.bug), -6)) hitBug(i);
      }
    }
    if (S.invuln > 0) S.invuln = Math.max(0, S.invuln - dt);

    // terminal (form) de l'étage courant
    if (cur < S.n) {
      var it = S.fl[cur];
      var near = !it.solved && overlap(rel(it.form), 6);
      if (near !== it.near) {
        it.near = near;
        it.form.classList.toggle('near', near);
        if (!it.solved) {
          it.input.disabled = !near && document.activeElement !== host;
          it.btn.disabled = !near;
          if (near) {
            it.input.disabled = false;
            it.input.placeholder = 'Réponds à Pingu…';
            setTimeout(function () { it.input.focus({ preventScroll: true }); }, 0);
            keys.left = keys.right = false;
          }
        }
      }
    }
  }

  function hitBug(i) {
    S.invuln = 60;
    S.fish = Math.max(0, S.fish - 1);
    pinguEl.classList.remove('hurt'); void pinguEl.offsetWidth; pinguEl.classList.add('hurt');
    toast('Aïe ! Un <kbd>BUG</kbd> a renvoyé Pingu au début de l\'étage (-1 🐟)'.replace(/<[^>]+>/g, ''), 1800);
    spawnAt(i);
    renderHUD();
  }

  function appendChat(it, kind, text) {
    var msgEl = el('div', { class: 'bubble ' + kind });
    msgEl.textContent = text;
    it.chatLog.appendChild(msgEl);
    it.chatLog.scrollTop = it.chatLog.scrollHeight;
  }

  function submitAnswer(it) {
    if (S.busy || it.solved || S.gameOver) return;
    var val = it.input.value.trim();
    if (!val) {
      appendChat(it, 'bot', '🐧 Écris ta réponse au quiz dans le chat ✍️');
      return;
    }
    appendChat(it, 'user', val);
    it.input.value = '';
    S.busy = true; it.btn.disabled = true;
    api('/api/game/answer', { sessionId: S.sessionId, floor: it.i, answer: val }).then(function (r) {
      if (r.correct) {
        it.solved = true;
        S.score = r.score;
        S.unlocked = typeof r.unlocked === 'number' ? r.unlocked : Math.max(S.unlocked, it.i + 1);
        it.form.classList.remove('near'); it.form.classList.add('done');
        if (it.lockBadge) it.lockBadge.textContent = '🔓 Débloqué';
        appendChat(it, 'ok', '🐧 Bravo ! ' + r.fact + ' L’échelle vers l’étage supérieur est ouverte !');
        it.input.disabled = true; it.input.blur();
        it.ladder.classList.add('open');
        reward('floor', { year: it.f.year });
        toast(it.i === S.n - 1 ? 'Bravo ! L\'échelle mène au toit du musée 🏁' : 'Quiz réussi ! Grimpe à l\'échelle avec ↑', 2600);
      } else {
        S.lives = r.lives;
        it.form.classList.remove('shake'); void it.form.offsetWidth; it.form.classList.add('shake');
        appendChat(it, 'err', '🐧 Raté !' + (r.hint ? ' Indice : ' + r.hint : '') + ' (' + r.lives + ' ❤️)');
        crumble(it);
        if (r.gameOver) gameOver(); else { it.input.focus({ preventScroll: true }); toast('Mauvaise réponse : la plateforme s\'effrite… (' + r.lives + ' ❤️ restant)', 2200); }
      }
      renderHUD();
    }).catch(function (err) {
      appendChat(it, 'err', '⚠ ' + (err.message === 'The user aborted a request.' ? 'Serveur trop lent' : (err.message || 'Serveur injoignable')));
    }).then(function () { S.busy = false; if (!it.solved) it.btn.disabled = false; });
  }

  // Une mauvaise réponse fait tomber des lettres du <p> qui sert de plateforme
  function crumble(it) {
    var spans = Array.from(it.plat.querySelectorAll('span:not(.fall)'));
    for (var k = 0; k < 4 && spans.length; k++) {
      spans.splice(Math.floor(Math.random() * spans.length), 1)[0].classList.add('fall');
    }
  }

  function reachRoof() {
    S.finished = true;
    reward('roof');
    var pd = S.roof.podium;
    pd.querySelector('[data-r="score"]').textContent = 'Score : ' + S.score + ' ⭐ · ' + S.fish + ' 🐟 · ' + S.lives + ' ❤️';
    pd.querySelectorAll('input,button').forEach(function (b) { b.disabled = false; });
    banner('🏆', 'Pingu a gravi toutes les années du musée !');
    toast('Grave ton nom au classement, puis laisse Pingu prendre la page 🐧', 3500);
  }

  function submitScore(form) {
    var input = form.querySelector('input'), btn = form.querySelector('button');
    btn.disabled = true;
    api('/api/game/score', { sessionId: S.sessionId, name: input.value, fish: S.fish }).then(function (r) {
      form.innerHTML = '<p>Score final : <b>' + r.total + '</b> en ' + r.seconds + ' s' + (r.rank ? ' — <b>#' + r.rank + '</b> au classement !' : '') + '</p>';
      renderLeaderboard(r.leaderboard);
    }).catch(function (e) { btn.disabled = false; toast('⚠ ' + e.message); });
  }

  function loadLeaderboard() {
    api('/api/game/leaderboard').then(function (r) { renderLeaderboard(r.leaderboard); }).catch(function () {});
  }
  function renderLeaderboard(list) {
    var ol = S && S.roof && S.roof.podium.querySelector('ol');
    if (!ol) return;
    ol.innerHTML = (list || []).map(function (e) { return '<li>' + esc(e.name) + ' — ' + e.score + ' pts (' + e.seconds + ' s)</li>'; }).join('') || '<li>Personne encore… sois le premier !</li>';
  }

  function gameOver() {
    S.gameOver = true;
    showPanel('<h2>💥 Kernel Panic !</h2><p>Pingu a glissé sur la banquise après 3 mauvaises réponses.<br>Il était à l\'étage <b>' + (S.maxFloor + 1) + '</b> avec ' + S.score + ' ⭐ et ' + S.fish + ' 🐟.</p>',
      [['Rejouer', restart], ['Fermer', close]]);
  }

  function renderHUD() {
    if (!S || !S.fl) return;
    var cur = currentFloor();
    S.lastHudFloor = cur;
    hudEls.floor.textContent = cur >= S.n ? 'Toit' : (cur + 1) + '/' + S.n;
    hudEls.year.textContent = cur >= S.n ? '🏁' : S.fl[cur].f.year;
    hudEls.fish.textContent = S.fish;
    hudEls.score.textContent = S.score;
    var h = '';
    for (var i = 0; i < 3; i++) h += '<span class="heart' + (i >= S.lives ? ' lost' : '') + '">❤️</span>';
    hudEls.hearts.innerHTML = h;
  }

  function loop(t) {
    if (!running) return;
    var dt = lastT ? Math.min(2.5, (t - lastT) / 16.667) : 1;
    lastT = t;
    if (S && S.fl && !S.paused && !S.gameOver) step(dt);
    raf = requestAnimationFrame(loop);
  }

  // ---------- Clavier ----------
  var KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left', KeyQ: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up', KeyZ: 'up',
    ArrowDown: 'down', KeyS: 'down',
  };
  function typingTarget(e) {
    var t = e.composedPath ? e.composedPath()[0] : e.target;
    return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
  }
  function onKeyDown(e) {
    if (!running) return;
    if (typingTarget(e)) return;
    if (e.key === 'Escape') { close(); return; }
    var k = KEYMAP[e.code];
    if (k) { keys[k] = true; e.preventDefault(); }
    if ((e.code === 'Space' || k === 'up') && !e.repeat) jumpBuf = 8;
    if (e.code === 'Space') e.preventDefault();
  }
  function onKeyUp(e) {
    var k = KEYMAP[e.code];
    if (k) keys[k] = false;
  }

  // ---------- Ouverture / fermeture ----------
  function newState() {
    return { sessionId: null, lives: 3, score: 0, fish: 0, unlocked: 0, x: 92, y: 0, vx: 0, vy: 0, facing: 1, cam: 0,
      onGround: true, climbing: false, maxFloor: 0, invuln: 0, busy: false, paused: false, gameOver: false, finished: false };
  }

  function startGame() {
    S = newState();
    stage.innerHTML = '<div class="panel" style="background:none"><div class="box"><h2>🐧 Pingu enfile son écharpe…</h2><p>Connexion au musée</p></div></div>';
    return api('/api/game/start', {}).then(function (r) {
      S.sessionId = r.sessionId;
      S.lives = r.lives;
      buildTower(r.floors);
      spawnAt(0);
      S.cam = stage.clientHeight - S.H;
      renderHUD();
      showPanel(helpHTML(), [['C\'est parti !', function () { hidePanel(); banner(r.floors[0].year, r.floors[0].title); }]]);
    }).catch(function () {
      stage.innerHTML = '';
      showPanel('<h2>😢 Le musée est fermé</h2><p>Impossible de joindre le serveur du jeu (' + esc(CFG.api || 'même origine') + ').</p>',
        [['Réessayer', function () { hidePanel(); startGame(); }], ['Fermer', close]]);
    });
  }

  function restart() { hidePanel(); startGame(); }

  function open() {
    ensureHost();
    exitPageMode();
    host.style.display = 'block';
    savedOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    if (!running) {
      running = true; lastT = 0;
      window.addEventListener('keydown', onKeyDown, true);
      window.addEventListener('keyup', onKeyUp, true);
      raf = requestAnimationFrame(loop);
    }
    if (!S || !S.sessionId) startGame();
  }

  function close() {
    if (!host) return;
    running = false;
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('keyup', onKeyUp, true);
    keys.left = keys.right = keys.up = keys.down = false;
    host.style.display = 'none';
    document.documentElement.style.overflow = savedOverflow;
  }

  // =====================================================================
  //  BONUS : « Pingu prend la page » — il saute sur les VRAIS éléments
  //  de l'application principale (h1, p, boutons, images, cartes...)
  // =====================================================================
  var PM = null;
  var PAGE_SELECTOR = 'h1,h2,h3,h4,h5,p,button,a,img,li,input,textarea,select,label,figure,blockquote,pre,table,nav,header,footer,article,aside,summary,[class*="card"],[class*="Card"]';

  function pageMode() {
    close();
    exitPageMode();
    var pe = el('div', { id: 'pingu-page-mode', 'aria-hidden': 'true',
      style: 'position:absolute;left:0;top:0;width:' + PW + 'px;height:' + PH + 'px;z-index:2147483001;pointer-events:none;transition:none' },
      '<div style="width:100%;height:100%;transform-origin:50% 100%">' + spriteHTML() + '</div>');
    var bar = el('div', { id: 'pingu-page-bar',
      style: 'position:fixed;left:12px;bottom:12px;z-index:2147483002;background:#F5EFE3;color:#253650;font:600 13px "Inter",system-ui,sans-serif;' +
        'padding:8px 14px;border-radius:999px;border:1.5px solid rgba(0,184,176,.45);display:flex;gap:10px;align-items:center;box-shadow:0 12px 32px rgba(11,31,58,.16);backdrop-filter:blur(6px)' },
      '🐧 <span>Pingu prend la page ! ←→ bouger · Espace sauter · <b style="color:#253650">E</b> geler l\'élément · Échap quitter · ❄️ <b data-c style="color:#253650">0</b></span>');
    var x = el('button', { type: 'button', style: 'all:unset;cursor:pointer;background:#D4A84B;color:#253650;font-weight:800;border-radius:999px;padding:3px 9px' }, '✕');
    x.addEventListener('click', exitPageMode);
    bar.appendChild(x);
    document.body.appendChild(pe);
    document.body.appendChild(bar);

    PM = { el: pe, spr: pe.firstChild, bar: bar, count: bar.querySelector('[data-c]'), x: window.scrollX + window.innerWidth / 2 - PW / 2,
      y: window.scrollY + 40, vx: 0, vy: 0, facing: 1, onGround: false, plats: [], tick: 0, standOn: null, frozen: [], last: 0, raf: 0, jump: 0 };
    window.addEventListener('keydown', pmKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    PM.raf = requestAnimationFrame(pmLoop);
  }

  function pmCollect() {
    var sx = window.scrollX, sy = window.scrollY, out = [];
    var nodes = document.body.querySelectorAll(PAGE_SELECTOR);
    for (var i = 0; i < nodes.length && out.length < 500; i++) {
      var n = nodes[i];
      if (n.closest('#pingu-page-bar,#pingu-game-host,#pingu-page-mode')) continue;
      var r = n.getBoundingClientRect();
      if (r.width < 24 || r.height < 8 || r.width > window.innerWidth * 0.98) continue;
      var cs = getComputedStyle(n);
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
      out.push({ el: n, left: r.left + sx, right: r.right + sx, top: r.top + sy });
    }
    return out;
  }

  function pmKeyDown(e) {
    if (typingTarget(e)) return;
    if (e.key === 'Escape') { exitPageMode(); return; }
    var k = KEYMAP[e.code];
    if (k) { keys[k] = true; e.preventDefault(); }
    if ((e.code === 'Space' || k === 'up') && !e.repeat) PM.jump = 8;
    if (e.code === 'Space') e.preventDefault();
    if (e.code === 'KeyE' && PM.standOn) freeze(PM.standOn);
  }

  function freeze(n) {
    if (n.dataset.pinguFrozen) return;
    n.dataset.pinguFrozen = '1';
    PM.frozen.push({ el: n, filter: n.style.filter, outline: n.style.outline, shadow: n.style.boxShadow });
    n.style.filter = 'grayscale(.3) brightness(1.08) contrast(.96)';
    n.style.outline = '2px solid #D4A84B';
    n.style.boxShadow = '0 0 18px rgba(0, 184, 176, 0.55)';
    PM.count.textContent = PM.frozen.length;
  }

  function pmLoop(t) {
    if (!PM) return;
    var dt = PM.last ? Math.min(2.5, (t - PM.last) / 16.667) : 1;
    PM.last = t;
    if (PM.tick-- <= 0) { PM.plats = pmCollect(); PM.tick = 15; }

    var dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (dir) PM.facing = dir;
    PM.vx = dir * SPEED;
    PM.vy = Math.min(PM.vy + GRAV * dt, 14);
    if (PM.jump > 0 && PM.onGround) { PM.vy = JUMP; PM.onGround = false; PM.jump = 0; }
    if (PM.jump > 0) PM.jump -= dt;
    // ↓ : se laisser tomber à travers l'élément
    var dropping = keys.down;

    var prevFeet = PM.y + PH;
    var docW = document.documentElement.scrollWidth, docH = document.documentElement.scrollHeight;
    PM.x = clamp(PM.x + PM.vx * dt, 0, docW - PW);
    PM.y += PM.vy * dt;
    PM.onGround = false;
    var was = PM.standOn; PM.standOn = null;
    if (PM.vy >= 0 && !dropping) {
      for (var i = 0; i < PM.plats.length; i++) {
        var p = PM.plats[i];
        if (PM.x + PW - 8 > p.left && PM.x + 8 < p.right && prevFeet <= p.top + 3 && PM.y + PH >= p.top) {
          PM.y = p.top - PH; PM.vy = 0; PM.onGround = true; PM.standOn = p.el;
          break;
        }
      }
    }
    if (PM.y + PH >= docH) { PM.y = docH - PH; PM.vy = 0; PM.onGround = true; }
    if (PM.standOn && PM.standOn !== was && PM.standOn.animate) {
      PM.standOn.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(4px)' }, { transform: 'translateY(0)' }], { duration: 220 });
    }

    PM.el.style.transform = 'translate(' + PM.x.toFixed(1) + 'px,' + PM.y.toFixed(1) + 'px)';
    PM.spr.style.transform = 'scaleX(' + PM.facing + ')';

    // la caméra (le scroll de la page) suit Pingu
    var vy = PM.y - window.scrollY;
    if (vy < window.innerHeight * 0.25 || vy > window.innerHeight * 0.7) {
      window.scrollBy(0, (PM.y - window.scrollY - window.innerHeight * 0.5) * 0.08 * dt);
    }
    PM.raf = requestAnimationFrame(pmLoop);
  }

  function exitPageMode() {
    if (!PM) return;
    cancelAnimationFrame(PM.raf);
    PM.frozen.forEach(function (f) {
      f.el.style.filter = f.filter; f.el.style.outline = f.outline; f.el.style.boxShadow = f.shadow;
      delete f.el.dataset.pinguFrozen;
    });
    PM.el.remove(); PM.bar.remove();
    window.removeEventListener('keydown', pmKeyDown, true);
    window.removeEventListener('keyup', onKeyUp, true);
    keys.left = keys.right = keys.up = keys.down = false;
    PM = null;
  }

  // ---------- Déclencheur : clic sur l'icône du pingouin de l'app principale ----------
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest(CFG.trigger);
    if (!t) return;
    e.preventDefault(); // pas de changement de page
    open();
  }, true);

  window.PinguGame = { open: open, close: close, pageMode: pageMode, exitPageMode: exitPageMode, config: CFG };
})();
