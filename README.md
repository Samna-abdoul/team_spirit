# The Humanity Museum — le musée des réussites de l'Humanité

Projet de l'équipe **Team Spirit** (Horizon School of Digital Technologies) pour la **Nuit de l'Info 2026**, la 20e édition.

> Sujet : « Que s'est-il passé entre 2006 et 2046 ? Créez votre musée des réussites de l'Humanité, ouvert à toutes et tous. »

**Un seul écran, sans défilement.** On arrive sur un café Litha qui se prépare pendant que le musée charge. Ensuite :

- **à gauche, le musée** : son icône laisse s'échapper des bulles, chacune porte une réussite. En dessous, les 4 salles ;
- **à droite, la roue du temps** et **Ada**, la guide (agent intelligent) ;
- **les jetons** de la roue se gagnent avec **Pingu**, notre jeu de plateforme ;
- le site existe en **français, anglais et arabe** (de droite à gauche), avec **lecture vocale**.

---

## Sommaire

1. [Lancer le projet](#1-lancer-le-projet)
2. [Les défis relevés](#2-les-défis-relevés)
3. [Architecture](#3-architecture)
4. [Parcours du visiteur](#4-parcours-du-visiteur)
5. [Ada, l'agent intelligent](#5-ada-lagent-intelligent)
6. [La roue et les jetons](#6-la-roue-et-les-jetons)
7. [Pingu prend la page (défi KPS)](#7-pingu-prend-la-page-défi-kps)
8. [Le loader café Litha (défi Litha)](#8-le-loader-café-litha-défi-litha)
9. [Langues : français, anglais, arabe](#9-langues--français-anglais-arabe)
10. [Charte graphique](#10-charte-graphique)
11. [Accessibilité et voix](#11-accessibilité-et-voix)
12. [Les collections du musée](#12-les-collections-du-musée)
13. [Conventions et déploiement](#13-conventions-et-déploiement)
14. [Bug dans la matrice — à lire APRÈS l'évaluation](#14-bug-dans-la-matrice--à-lire-après-lévaluation)

---

## 1. Lancer le projet

Il faut **Node.js 18 ou plus récent**.

```bash
npm install          # installe aussi notre loader café (packages/litha-coffee-loader)
npm run dev          # http://localhost:5173
npm run build        # version finale dans dist/
```

**Le jeu Pingu** a deux façons de tourner :

| Mode | Comment | Réponses vérifiées |
|---|---|---|
| **Serveur** (recommandé pour le rendu) | `npm run pingu:server` (port 4000), puis dans `.env` : `VITE_PINGU_API=http://localhost:4000` | côté serveur uniquement |
| **Démo hors-ligne** | rien à faire : sans `VITE_PINGU_API`, le widget est servi depuis `public/pingu` | dans le navigateur (aperçu seulement) |

Le script `scripts/sync-pingu.mjs` copie automatiquement le widget et les étages dans `public/pingu` avant `dev` et `build`.

---

## 2. Les défis relevés

| Défi | Ce que nous avons fait |
|---|---|
| **Sujet national**, le musée 2006 → 2046 | 50 œuvres et 4 salles. Le passé est sourcé, le futur est une projection plausible. Le musée est accessible à tous. |
| **CGI**, mécaniques de casino | Roulette du temps, mise ×1/×2/×3, jackpot ×10, probabilités expliquées par l'agent **Ada**, aperçus avant et après le jeu. |
| **KPS**, « Le pingouin prend la page ! » | Le **jeu de l'équipe** (`pingu-game/`) s'ouvre par-dessus la page, sans changer d'URL. Les éléments HTML y sont détournés en gameplay. Ses étages sont **les œuvres du musée**, et il **rapporte les jetons** de la roue. |
| **Litha Coffee Loading** | Le **package npm de l'équipe** (`packages/litha-coffee-loader`, v0.2) accueille le visiteur **dès l'arrivée sur l'URL** : le verre se remplit au rythme réel du chargement des images. |
| **CESI**, « Bug dans la matrice » | 5 incohérences volontaires et un carnet d'enquête (voir la [section 14](#14-bug-dans-la-matrice--à-lire-après-lévaluation), à lire après l'évaluation). |

---

## 3. Architecture

```
musee-humanite/
├─ index.html                    polices (Fraunces, Inter, Noto arabe), fond nuit avant React
├─ tailwind.config.js            ⚠ LES 3 COULEURS du site
├─ scripts/sync-pingu.mjs        copie le widget Pingu dans public/pingu
├─ public/                       favicon, pingu-kps.png, pingu/ (généré)
├─ packages/
│  └─ litha-coffee-loader/       notre composant de chargement (défi Litha), v0.2, avec tests
├─ pingu-game/                   le jeu Pingu (défi KPS) — développé par l'équipe
│  └─ backend/
│     ├─ server.js               API Express : parties, vérification des réponses, classement
│     ├─ data/floors.json        ★ les 10 étages = 10 œuvres du musée
│     ├─ lib/answer.js (+test)   vérification tolérante (accents, fautes de frappe)
│     └─ public/pingu-game.js    le widget (Shadow DOM) + événements « pingu:reward »
└─ src/
   ├─ main.tsx · app/App.tsx     fournisseurs + écran d'entrée (café) + la page unique
   ├─ config/site.ts             nom, équipe, école
   ├─ i18n/                      ★ LANGUES
   │  ├─ LangContext.tsx         useLang() : t(), text(), langue, sens d'écriture
   │  ├─ ui.ts                   textes de l'interface (fr, en, ar)
   │  └─ content.ts              traductions des 50 œuvres (en, ar)
   ├─ data/                      contenu du musée (en français, langue source)
   │  ├─ discoveries.ts          les 50 œuvres
   │  └─ spaces.ts               les 4 salles
   ├─ features/
   │  ├─ museum/MuseumPanel.tsx  l'icône du musée et ses bulles, les salles
   │  ├─ roulette/               TimeWheel, RoulettePanel, useMuseumGame (jetons, paris)
   │  ├─ guide/                  Ada : guideBrain.ts (le cerveau), GuidePanel, AdaAvatar
   │  ├─ penguin/                PenguinLauncher (#pingu-icon), PinguWidgetLoader
   │  ├─ explore/                RoomModal, DiscoveryModal, DiscoveryVisual
   │  ├─ voice/VoiceContext.tsx  lecture vocale (on/off)
   │  └─ anomalies/              défi « Bug dans la matrice »
   ├─ components/
   │  ├─ layout/Header, Footer
   │  └─ ui/Modal, Toaster, CoffeeLoader (pont React du loader Litha)
   ├─ hooks/                     useLocalStorage, useReducedMotion
   └─ styles/index.css           .btn-plein, .btn-contour, .carte, .pastille, .etiquette
```

**Le principe** :

- les **données** (`data/`, `i18n/`) ne savent rien de l'affichage ;
- la **logique** (`guideBrain.ts`, `useMuseumGame.ts`) est séparée des **composants** ;
- chaque défi a son dossier.

---

## 4. Parcours du visiteur

1. **Arrivée sur l'URL** : un fond nuit, puis la machine Litha. Le verre se remplit au rythme des images téléchargées. Le visiteur peut ajouter des sucres en attendant.
2. **Le musée apparaît** en trois temps : en-tête, musée, roue.
3. **Les bulles** sortent de l'icône du musée. Toucher une bulle ouvre la fiche de l'œuvre.
4. **La roue** : on mise, on joue, Ada commente.
5. **Plus de jetons ?** Le bouton « Gagner des jetons » s'illumine. Pingu s'ouvre par-dessus la page, sans changer d'URL.
6. **Les salles** s'ouvrent dans une fenêtre, avec un filtre passé / futur.

Tout se fait dans un seul écran : il n'y a aucun défilement sur ordinateur. Sur téléphone, les blocs s'empilent.

**Performance** : les photos sont en WebP (≈ 1 Mo au total au lieu de 2,4 Mo) et les logos ont été réduits. À la visite suivante, le café est servi deux fois plus vite.

---

## 5. Ada, l'agent intelligent

Ada tourne entièrement dans le navigateur : elle n'appelle aucune IA externe et n'envoie aucune donnée. Toute sa logique est dans `src/features/guide/guideBrain.ts`.

1. **Elle perçoit** : les œuvres déjà vues, les salles préférées, le profil du visiteur (jeune, senior, accessibilité) et ses jetons.
2. **Elle décide** : chaque œuvre reçoit un score de pertinence. Une œuvre jamais vue gagne +4, une œuvre adaptée au profil gagne +3, et les salles aimées ajoutent jusqu'à +3. Une part de hasard (0 à 3) garde la surprise.
3. **Elle agit** :
   - avant le jeu, elle montre un aperçu flouté ;
   - elle explique les probabilités ;
   - après le tirage, elle commente le résultat ;
   - quand les jetons manquent, elle oriente vers Pingu ;
   - si le visiteur reste inactif, elle le relance.

**Ses messages sont traduits** : ce sont des fonctions `(i18n) => texte`. Si le visiteur change de langue, Ada change aussitôt de langue.

---

## 6. La roue et les jetons

| Source de jetons | Gain |
|---|---|
| Bienvenue | 3 jetons |
| Étage grimpé avec Pingu | +2 |
| Poisson attrapé avec Pingu | +1 |
| Toit du musée atteint | +5 |
| Pari gagné (bonne salle) | mise ×2 |
| Jackpot (année exacte annoncée par Ada) | mise ×10 |

- **« Jouer »** coûte la mise (1, 2 ou 3 jetons).
- **« Surprise »** coûte 1 jeton : Ada choisit l'année.

Le widget Pingu envoie `window` → `pingu:reward` (`{ kind: 'floor' | 'fish' | 'roof', year }`), et `useMuseumGame` crédite les jetons. Les gains sont réglés dans `PINGU_REWARDS`.

---

## 7. Pingu prend la page (défi KPS)

Le jeu est celui de l'équipe (`pingu-game/`). Son README détaille les éléments HTML détournés : `<section>` pour les étages, `<p>` pour les plateformes qui s'effritent, `<button>` pour les trampolines, `<form>` pour les terminaux, `<ul>/<li>` pour les échelles, `<kbd>` pour les bugs…

**Ce que nous avons adapté :**

- `data/floors.json` : les **10 étages sont 10 œuvres du musée** (HPV 2006, fibre 2007, Higgs 2012, ondes gravitationnelles 2015, trou noir 2019, paludisme 2021, Nuit de l'Info 2026, écoles connectées 2030, fusion 2040, musée 2046). Les tests correspondants sont dans `lib/answer.test.js` (`npm test`).
- `public/pingu-game.js` :
  - **événements de récompense** `pingu:reward` (étage, poisson, toit) ;
  - **mode démo hors-ligne** (`data-demo`), pour l'aperçu sans serveur.
- Le bouton `#pingu-icon` est placé **à côté de la roue**, avec l'animation « Gagner des jetons ». Il s'illumine quand les jetons manquent.

---

## 8. Le loader café Litha (défi Litha)

C'est le composant de l'équipe ([AmadouDEME/Dev_Frontend/litha-coffee-loader](https://github.com/AmadouDEME/Dev_Frontend/tree/main/litha-coffee-loader)), amélioré en **v0.2** :

- **mini-jeu du sucre** pendant l'attente : textes traduisibles (`sugarLabel`, `sugarJokes`, `sugarIncluded`) ;
- **`minDuration`**, qui évite le « flash » quand le chargement est trop rapide ;
- **textes personnalisables** : `subtitle`, `readyTitle`, `readySub` ;
- **7 tests** : `cd packages/litha-coffee-loader && npm install && npm test`.

**Utilisation** : il accueille le visiteur **dès l'URL**, avant l'affichage du musée (`EntryGate` dans `App.tsx`) :

```tsx
await coffee.brew(t('loader.enter'), (progress) => preloadImages(ALL_IMAGES, progress), { determinate: true })
```

**Publication** : `cd packages/litha-coffee-loader && npm login && npm publish`.
Le nom `litha-coffee-loader` est **déjà pris** sur npm par un autre auteur : notre paquet s'appelle **`teamspirit-litha-coffee-loader`** (nom libre, vérifié). Une archive prête à publier est fournie : `packages/litha-coffee-loader/teamspirit-litha-coffee-loader-0.2.0.tgz`.

**Liens du rendu (défi Litha)** :
- code source : https://github.com/AmadouDEME/Dev_Frontend/tree/main/litha-coffee-loader
- paquet npm (après publication) : https://www.npmjs.com/package/teamspirit-litha-coffee-loader
- CDN (après publication) : https://unpkg.com/teamspirit-litha-coffee-loader/dist/litha-coffee-loader.umd.cjs
- démo interactive : `cd packages/litha-coffee-loader && npm run dev`

---

## 9. Langues : français, anglais, arabe

- Le sélecteur **FR / EN / ع** se trouve dans l'en-tête. Le choix est mémorisé. Par défaut, le site prend la langue du navigateur.
- L'**arabe** passe toute la page en `dir="rtl"`, avec des polices adaptées (Noto Kufi / Noto Sans Arabic).
- **Les textes de l'interface** sont dans `src/i18n/ui.ts`, avec la même clé dans les 3 langues. TypeScript signale toute clé oubliée.
- **Les œuvres** : le français est dans `data/discoveries.ts`, l'anglais et l'arabe dans `i18n/content.ts`.
- **La voix** lit dans la langue choisie (fr-FR, en-GB, ar-SA).
- Le jeu Pingu reste en français pour l'instant (widget de l'équipe).

**Ajouter un texte** : ajoutez la clé dans `fr`. TypeScript exigera alors la même clé dans `en` et `ar`.

---

## 10. Charte graphique

**« Le musée au crépuscule »** : une galerie bleu ardoise, éclairée par des touches de laiton. Le fond est assez doux pour passer sans choc vers le jeu Pingu, plus clair. Trois couleurs, pas une de plus, définies dans `tailwind.config.js` :

| Nom | Code | Usage |
|---|---|---|
| `nuit` | `#253650` | fond (bleu ardoise) |
| `ivoire` | `#F5EFE3` | textes, cartes claires |
| `laiton` | `#D4A84B` | boutons, roue, années, accents |

- **Les nuances** s'obtiennent par l'opacité (`bg-laiton/15`, `border-ivoire/10`).
- **Les contrastes** : ivoire sur nuit et laiton sur nuit dépassent le niveau AA.
- **Les polices** : *Fraunces* pour les titres (une élégance de musée) et *Inter* pour le texte. En arabe : *Noto Kufi Arabic* et *Noto Sans Arabic*.
- **Les animations** :
  - bulles qui s'échappent du musée ;
  - icône qui respire ;
  - roue qui ralentit comme une vraie roulette ;
  - compteur de jetons qui « saute » ;
  - Pingu qui sautille ;
  - entrée en trois temps.
- **Les textes** sont courts : un message = une idée.
- **Le jeu Pingu suit la même charte** : fond ardoise, cartes ivoire, accents laiton, titres Fraunces. Le passage de l'accueil au jeu se fait sans changement de couleur. Les couleurs sont regroupées en tête du CSS de `pingu-game.js` (variables `N`, `I`, `L`).
- **Exception** : le café garde sa couleur, car c'est l'illustration.

---

## 11. Accessibilité et voix

- **Voix** : le bouton « Activer la voix » fait lire chaque message d'Ada, et « Couper la voix » **arrête immédiatement** la lecture. Sur chaque fiche, « Écouter » devient « Arrêter » pendant la lecture.
- **« A+ »** agrandit le texte. Les fenêtres se ferment avec **Échap** et le focus clavier y est géré. La roue se tourne avec les flèches.
- **Pause des bulles** : un bouton ⏸ en haut du musée fige les bulles, comme l'exige la règle WCAG 2.2.2 pour les contenus animés. Le choix est mémorisé.
- Si le système demande à réduire les animations, elles sont coupées (les bulles deviennent fixes).
- **Liens partageables** : `…/#higgs` ouvre directement la fiche « Boson de Higgs », et le bouton Retour du navigateur la referme.
- Le profil du visiteur (jeune, senior, accessibilité) oriente les choix d'Ada.

---

## 12. Les collections du musée

`src/data/discoveries.ts` contient 50 œuvres, avec au moins une par année de 2006 à 2046.

- **Passé (2006 → 2026)** : des faits réels, chacun avec sa source.
- **Futur (2027 → 2046)** : des projections signalées « Futur possible », pensées pour tous les publics.

**Ajouter une œuvre** :

1. Ajoutez l'objet dans `DISCOVERIES`.
2. Ajoutez sa traduction `[titre, résumé, accroche, anecdote]` dans `CONTENT_EN` et `CONTENT_AR`.
3. Si vous voulez qu'elle devienne un étage de Pingu, ajoutez-la dans `pingu-game/backend/data/floors.json`.

---

## 13. Conventions et déploiement

- Le code est en anglais, les commentaires et le contenu source en français. Tous les textes affichés passent par `t()`.
- Pas de couleur écrite en dur : on utilise `nuit`, `ivoire` ou `laiton`.
- Avant de pousser sur `main` : `npm run build` doit passer.
- **Front** : Netlify ou Vercel, avec `npm run build` et le dossier `dist`.
- **Serveur Pingu** : Render ou Railway, avec `pingu-game/backend` et `npm start`, puis `VITE_PINGU_API` côté front et `ALLOWED_ORIGINS` côté serveur.

---

## 14. Bug dans la matrice — à lire APRÈS l'évaluation

> ⚠️ Spoiler.

**Le principe narratif.** Le sujet le dit : « vos souvenirs du futur commencent déjà à s'effacer ». Nos souvenirs de 2046 « fuient » donc dans le musée de 2026.

**L'enquête.** Le pied de page propose un **carnet d'enquête** (0/5), avec un indice par anomalie. Cliquer sur une anomalie la note et affiche une notification.

**Nombre d'anomalies : 5.**

| # | Anomalie | Où / quand | Intention |
|---|---|---|---|
| 1 | **L'année en double** | Sur la roue, la case 2031 affiche « 2013 ». L'année 2013 apparaît deux fois et 2031 disparaît. | Une inversion discrète. Le futur retombe dans le passé. |
| 2 | **L'œuvre en trop** | La salle Mystères annonce 6 œuvres mais en expose 7. « La première tasse de café servie sur la Lune » (2019, « Réussite réelle ») a une source datée de **2041**. | Un compte faux, et une « preuve » venue du futur. C'est aussi un clin d'œil au café Litha. |
| 3 | **Les dates qui glissent** | Dans l'en-tête, « 2006 → 2046 » devient « 2006 → 2064 » pendant 3 s, toutes les 30 s. | Le musée hésite sur sa propre fin. Ce bug récompense la patience. |
| 4 | **La mémoire d'Ada** | Au 3e silence du visiteur, Ada se souvient de « l'odeur du café sur la base lunaire » en 2046, puis se reprend. Cliquer sur sa bulle à ce moment-là. | La guide se *souvient* du futur au lieu de l'imaginer. C'est un lien avec l'anomalie 2. |
| 5 | **La bulle impossible** | De temps en temps, une bulle « 2047 · ??? » s'échappe du musée. | Le musée s'arrête en 2046, pourtant un souvenir de 2047 en sort. |

Les anomalies sont signalées dans le code par le commentaire `Bug dans la matrice`.

---

## Équipe

**Team Spirit** — Horizon School of Digital Technologies, Sousse.
*(Ajoutez ici les noms et le rôle de chaque membre.)*

## Licence

Code sous licence **MIT** (voir `LICENSE`). Les logos restent la propriété de leurs auteurs.
