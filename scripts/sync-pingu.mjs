// Copie le widget du jeu Pingu (pingu-game/backend) dans public/pingu pour le mode démo hors-ligne.
// Lancé automatiquement avant `npm run dev` et `npm run build`.
import { copyFileSync, mkdirSync } from 'node:fs'

mkdirSync('public/pingu', { recursive: true })
copyFileSync('pingu-game/backend/public/pingu-game.js', 'public/pingu/pingu-game.js')
copyFileSync('pingu-game/backend/data/floors.json', 'public/pingu/floors.json')
console.log('🐧 widget Pingu copié dans public/pingu')
