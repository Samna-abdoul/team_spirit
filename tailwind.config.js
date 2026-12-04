/** @type {import('tailwindcss').Config} */
// Charte « Musée au crépuscule » : TROIS couleurs, pas une de plus.
//   nuit   #253650 -> fond bleu ardoise (une galerie au crépuscule)
//   ivoire #F5EFE3 -> textes, cartes claires
//   laiton #D4A84B -> accent précieux : boutons, roue, années
// Les nuances s'obtiennent avec l'opacité : ex. bg-laiton/10, border-ivoire/15
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      nuit: '#253650',
      ivoire: '#F5EFE3',
      laiton: '#D4A84B',
    },
    extend: {
      fontFamily: {
        titre: ['Fraunces', 'Noto Kufi Arabic', 'Georgia', 'serif'],
        sans: ['Inter', 'Noto Sans Arabic', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
