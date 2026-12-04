import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuration Vite : rien d'exotique, juste React.
export default defineConfig({
  plugins: [react()],
  base: './', // chemins relatifs : le site marche aussi dans un sous-dossier
})
