import type { Discovery } from '../../data/discoveries'

// Bug dans la matrice : une œuvre « réelle » de 2019… dont la source date de 2041.
// Elle n'apparaît que dans la salle Mystères, et n'est pas comptée sur la porte de la salle (6 œuvres annoncées, 7 exposées).
export const GHOST_DISCOVERY: Discovery = {
  id: 'cafe-lune',
  year: 2019,
  title: 'La première tasse de café servie sur la Lune',
  space: 'mystere',
  era: 'passe',
  publics: ['tous'],
  resume: "Un astronaute prépare un espresso dans la base lunaire et le boit face à la Terre. Une petite tasse pour l'homme…",
  teaser: 'Qui a bu le premier café sur la Lune ?',
  anecdote: 'Le café a refroidi en moins d’une minute. Personne ne s’en est plaint.',
  source: 'Journal de bord de la base lunaire, 14 mars 2041',
}
