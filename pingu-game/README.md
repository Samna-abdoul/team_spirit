# 🐧 Pingu prend la page ! — Défi KPS, Nuit de l'Info 2026

Mini-jeu de plateforme intégré **directement dans la page principale** du musée des réussites de l'Humanité.
Pingu monte le musée **étage par étage** : chaque étage est une **année**. Pour monter, il faut aller jusqu'au terminal
et répondre **en toutes lettres** à la question. Une bonne réponse déploie l'échelle vers l'année suivante.

## Les éléments HTML détournés en gameplay

| Élément HTML | Rôle dans le jeu |
|---|---|
| `<section>` | un étage = une année du musée |
| `<div class="slab">` | la dalle / le sol de l'étage |
| `<p>` | plateforme ; **ses lettres tombent** (`<span>`) à chaque mauvaise réponse |
| `<button>` | trampoline « BOING » pour attraper les poissons en hauteur |
| `<form>` + `<input>` | le terminal du quiz : il ne s'active que quand Pingu le touche |
| `<ul>` + `<li>` | l'échelle (chaque `<li>` est un barreau) qui se déploie après une bonne réponse |
| `<kbd>BUG</kbd>` | ennemi qui patrouille : il renvoie Pingu au début de l'étage |
| `<span>` | poissons 🐟 à ramasser, cœurs ❤️ |
| `<footer>` / `<ol>` | podium du toit et classement |
| **Toute la page principale** | bonus « Pingu prend la page » : il sort du musée et saute sur les vrais `h1`, `p`, `button`, `img`, cartes… de l'application ; la touche **E** « gèle » l'élément sur lequel il se trouve |

Commandes : ← → (ou Q / D) se déplacer · Espace / ↑ sauter · ↑ ↓ grimper à l'échelle · Entrée valider · Échap fermer.
Boutons tactiles sur mobile.

## Backend (Node.js + Express)

Les réponses ne sont **jamais envoyées au navigateur** : le serveur vérifie, gère les 3 vies, le score et le classement.
La vérification tolère majuscules, accents, articles (« l'iPhone ») et petites fautes de frappe (« Plutonn »),
mais refuse les pièges (« fission » au lieu de « fusion »).

```bash
cd backend
npm install
npm test      # tests de vérification des réponses
npm start     # http://localhost:4000  (page de démo incluse)
```

| Route | Rôle |
|---|---|
| `POST /api/game/start` | crée une partie → `sessionId`, étages (sans les réponses) |
| `POST /api/game/answer` | `{ sessionId, floor, answer }` → bonne réponse ? vies, indice, score |
| `POST /api/game/score` | `{ sessionId, name, fish }` → enregistre le score final (seulement si le toit est atteint) |
| `GET /api/game/leaderboard` | top 10 |
| `GET /api/game/floors` | étages publics |
| `GET /widget/pingu-game.js` | le jeu à intégrer |

Variables d'environnement : `PORT`, `ALLOWED_ORIGINS` (ex. `https://notre-app.netlify.app`), `FLOORS_FILE`.

### Aligner les étages sur les années de l'application principale

Modifier `backend/data/floors.json` : un objet par année (`year`, `title`, `icon`, `question`, `answers` acceptées,
`rejects` refusées, `hint`, `fact`). Les étages sont triés par année automatiquement.

## Intégration dans l'application principale (sans changement de page)

1. Déployer le backend (Render, Railway, VPS…).
2. Donner un id à l'icône du pingouin existante : `id="pingu-icon"` (ou l'attribut `data-pingu-trigger`).
3. Ajouter **une ligne** avant `</body>` (dans `index.html`, même pour une app React/Vite) :

```html
<script src="https://VOTRE-BACKEND/widget/pingu-game.js"
        data-api="https://VOTRE-BACKEND"
        data-trigger="#pingu-icon"></script>
```

Optionnel : `data-sprite="/pingu-kps.png"` pour utiliser l'image officielle de la mascotte Pingu de KPS.
On peut aussi ouvrir le jeu en JS : `window.PinguGame.open()`.

Le jeu s'ouvre en surcouche sur la même page (Shadow DOM, donc pas de conflit de CSS avec l'app),
et le clic sur l'icône ne change pas l'URL.
