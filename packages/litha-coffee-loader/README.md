# teamspirit-litha-coffee-loader

> Nom npm : `teamspirit-litha-coffee-loader` (le nom `litha-coffee-loader` est déjà pris sur npm par un autre auteur).

Modale de chargement SVG animée aux couleurs et valeurs de **Litha Espresso** (Nuit de l'Info).  
Conçue en **Web Component natif** (`<litha-coffee-loader>` + Shadow DOM) avec une API JavaScript légère, zéro dépendance runtime, compatible SSR et prête pour **React, Vue, Angular et HTML pur**.

---

## Nouveautés v0.2 (intégration au musée Team Spirit)

- **Mini-jeu du sucre** : pendant l'attente, le bouton « + 1 sucre » fait tomber un cube dans la tasse. La machine répond avec une petite blague (6 sucres au maximum, puis « le sucrier est vide »). Le compte de sucres est rappelé quand le café est prêt. Pour masquer le bouton : `sugar: false`. Événement émis : `litha:sugar`.
- **`minDuration`** (en ms, 0 par défaut) : la modale reste affichée au moins ce temps-là. Cela évite le « flash » quand le chargement est trop rapide.
- **Textes personnalisables** : `subtitle`, `readyTitle` et `readySub`.
- **Nouvelle méthode** `loader.addSugar()`.
- **Tests** : 2 nouveaux tests (`minDuration` et sucre), soit 7 au total.

## Points forts

- **Zéro dépendance runtime**, `< 15 ko` minifié (animations GPU `transform` / `opacity` uniquement).
- **Identité Litha Espresso** : machine SVG vectorielle avec badge *LITHA ESPRESSO*, grains de café, filet d'extraction, liquide découpé par `clipPath`, mousse / crema, vapeur et phase finale « Votre café est prêt ! ».
- **Deux modes** :
  - **Indéterminé** : animation en boucle jusqu'à `loader.stop()`.
  - **Déterminé** : progression réelle `0 → 100 %` via `loader.setProgress(n)`.
- **3 boissons intégrées** : `espresso`, `long`, `cappuccino`.
- **Accessibilité complète** : `role="dialog"`, `aria-modal="true"`, `role="progressbar"`, `aria-live="polite"`, piège à focus + restauration du focus, blocage du scroll, touche `Échap` et mode calme `prefers-reduced-motion`.
- **Compatible SSR** : aucun accès à `window` ou `document` à l'import.

---

## Installation

### Via npm

```bash
npm install teamspirit-litha-coffee-loader
```

### Via balise `<script>` (UMD / CDN)

```html
<script src="https://unpkg.com/teamspirit-litha-coffee-loader/dist/litha-coffee-loader.umd.cjs"></script>
<script>
  const loader = new LithaCoffeeLoader.CoffeeLoader({ drink: 'espresso' });
  loader.start();
  setTimeout(() => loader.stop(), 2500);
</script>
```

---

## Démarrage rapide

### Mode indéterminé (appel réseau)

```js
import { CoffeeLoader } from 'teamspirit-litha-coffee-loader';

const loader = new CoffeeLoader({ drink: 'espresso' });

loader.start();
try {
  const response = await fetch('/api/data');
  const data = await response.json();
} finally {
  loader.stop();
}
```

### Mode déterminé (progression réelle)

```js
import { CoffeeLoader } from 'teamspirit-litha-coffee-loader';

const loader = new CoffeeLoader({ drink: 'cappuccino' });
loader.start({ determinate: true });

for (let i = 0; i < steps.length; i++) {
  await steps[i]();
  loader.setProgress(Math.round(((i + 1) / steps.length) * 100));
}
```

---

## API & Options

### Constructeur `new CoffeeLoader(options)`

| Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| `drink` | `'espresso' \| 'long' \| 'cappuccino'` | `'espresso'` | Style de boisson et hauteur de mousse |
| `messages` | `string[]` | Messages Litha | Messages affichés à tour de rôle toutes les 2 s |
| `colors` | `LithaColors` | Palette Litha | Surcharge des couleurs CSS (`primary`, `secondary`, `coffee`, `crema`, `surface`, `text`, `backdrop`) |
| `container` | `HTMLElement` | `document.body` | Conteneur DOM où monter la modale |
| `sound` | `boolean` | `false` | Active un discret carillon Web Audio à la fin |
| `reducedMotion` | `boolean` | `undefined` | Force ou désactive le mode calme (`prefers-reduced-motion`) |
| `readyDelay` | `number` | `700` | Délai d'affichage du message final « Votre café est prêt ! » (ms) |
| `onClose` | `(reason: string) => void` | `undefined` | Callback appelé à la fermeture (`complete`, `user`, `escape`, `api`) |

### Méthodes

| Méthode | Description |
| --- | --- |
| `start(options?)` | Ouvre la modale (accepte `determinate: true` et toute option du constructeur). Idempotent si déjà ouverte. |
| `setProgress(n)` | Met à jour le niveau (`0..100`). À `100`, passe à l'état prêt puis ferme la modale. |
| `stop()` | Termine l'extraction (« Votre café est prêt ! ») et ferme proprement la modale. |
| `close()` | Ferme immédiatement la modale sans délai. |
| `setDrink(drink)` | Change la boisson en direct. |
| `setMessages(messages)` | Met à jour la liste des messages. |
| `setColors(colors)` | Met à jour les variables CSS de couleur. |
| `destroy()` | Nettoie les timers et retire l'élément du DOM. |

---

## Personnalisation CSS

Vous pouvez surcharger les couleurs directement en CSS sur `litha-coffee-loader` :

```css
litha-coffee-loader {
  --litha-primary: #1F4E3D;
  --litha-secondary: #C69C6D;
  --litha-coffee: #4B2C20;
  --litha-crema: #D9A76A;
  --litha-surface: #FBF8F3;
  --litha-text: #1F2421;
}
```

---

## Intégration dans les frameworks

### React (wrapper inclus `litha-coffee-loader/react`)

```jsx
import { LithaLoader, useCoffeeLoader } from 'teamspirit-litha-coffee-loader/react';

// Approche déclarative
function App({ isFetching, progress }) {
  return <LithaLoader loading={isFetching} progress={progress} drink="espresso" />;
}

// Approche impérative (compatible React 18 StrictMode)
function FetchButton() {
  const { start, stop } = useCoffeeLoader({ drink: 'long' });

  async function load() {
    start();
    try {
      await fetch('/api/items');
    } finally {
      stop();
    }
  }

  return <button onClick={load}>Charger</button>;
}
```

### Vue 3

```vue
<script setup>
import { onMounted, onUnmounted } from 'vue';
import { CoffeeLoader } from 'teamspirit-litha-coffee-loader';

const loader = new CoffeeLoader({ drink: 'espresso' });
onMounted(() => loader.start());
onUnmounted(() => loader.destroy());
</script>
```

### Angular

Ajoutez `CUSTOM_ELEMENTS_SCHEMA` à votre module ou composant standalone, puis utilisez `CoffeeLoader` ou la balise `<litha-coffee-loader>` directement.

---

## Accessibilité & Éco-conception

- `role="dialog"`, `aria-modal="true"`, `aria-label` descriptif.
- `role="progressbar"` avec `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuenow` en mode déterminé.
- Zone `aria-live="polite"` pour les annonces de préparation.
- Gestion complète du focus (piège `Tab` / `Shift+Tab`, fermeture par `Échap`, restauration du focus précédent) et verrouillage du scroll en arrière-plan.
- Respect automatique de `@media (prefers-reduced-motion: reduce)` : suppression de l'écoulement continu, des grains, de la vapeur et de la rotation automatique des messages.
- Animations strictement limitées à `transform` et `opacity` pour minimiser la consommation CPU.

---

## Développement & Scripts

```bash
npm install
npm run dev         # Lance la démo interactive
npm test            # Lance les tests Vitest
npm run build       # Génère dist/ (ESM, UMD, React wrapper, types .d.ts)
npm run build:demo  # Génère dist-demo/ prêt pour GitHub Pages / Netlify
```

## Licence

MIT
