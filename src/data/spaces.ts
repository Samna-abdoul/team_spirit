import heroEducation from '../assets/images/hero-education.webp'
import heroMystere from '../assets/images/hero-mystere.webp'
import heroSante from '../assets/images/hero-sante.webp'
import heroScience from '../assets/images/hero-science.webp'

// Les 4 salles du musée. Les textes (titre, sous-titre, intro) sont dans src/i18n/ui.ts : space.<id>.*
export type SpaceId = 'education' | 'sante' | 'science' | 'mystere'

export type MuseumSpace = { id: SpaceId; image: string }

export const SPACES: MuseumSpace[] = [
  { id: 'education', image: heroEducation },
  { id: 'sante', image: heroSante },
  { id: 'science', image: heroScience },
  { id: 'mystere', image: heroMystere },
]
