import { CoffeeLoader } from 'teamspirit-litha-coffee-loader'
import { createContext, useCallback, useContext, useRef, type ReactNode } from 'react'
import { useLang } from '../../i18n/LangContext'

/*
 * Notre loader « Litha Coffee » (packages/litha-coffee-loader, v0.2) branché sur React.
 * Un seul loader pour tout le site :
 *   const coffee = useCoffee()
 *   await coffee.brew(t('loader.enter'), (progress) => preloadImages(urls, progress), { determinate: true })
 * - si la tâche appelle progress(n), le verre se remplit au rythme réel du chargement ;
 * - sinon la machine tourne jusqu'à la fin de la tâche ;
 * - minDuration évite le « flash » quand ça charge trop vite.
 */

type Task = (progress: (n: number) => void) => Promise<void> | void
type Ctx = { brew: (message: string, task?: Task, options?: { determinate?: boolean; quick?: boolean }) => Promise<void> }

const CoffeeContext = createContext<Ctx>({ brew: async () => {} })

export function useCoffee() {
  return useContext(CoffeeContext)
}

// La charte du musée (3 couleurs). Le café garde sa couleur café : c'est l'illustration.
const MUSEUM_COLORS = {
  primary: '#253650',
  primaryDark: '#253650',
  secondary: '#D4A84B',
  surface: '#F5EFE3',
  text: '#253650',
  backdrop: 'rgba(37, 54, 80, 0.92)',
}

export function CoffeeProvider({ children }: { children: ReactNode }) {
  const { t } = useLang()
  const loaderRef = useRef<CoffeeLoader | null>(null)

  // Créé à la première utilisation, gardé pendant toute la visite
  const getLoader = () => {
    if (!loaderRef.current) {
      loaderRef.current = new CoffeeLoader({ drink: 'espresso', colors: MUSEUM_COLORS, minDuration: 1600, readyDelay: 900 })
    }
    return loaderRef.current
  }

  const brew = useCallback<Ctx['brew']>(
    async (message, task, options) => {
      const loader = getLoader()
      // Visite suivante : le café est plus court (le visiteur connaît déjà la machine)
      loader.start({
        minDuration: options?.quick ? 500 : 1600,
        readyDelay: options?.quick ? 500 : 900,
        determinate: options?.determinate ?? false,
        messages: [message, t('loader.m1'), t('loader.m2'), t('loader.m3')],
        subtitle: t('loader.sub'),
        readyTitle: t('loader.ready'),
        readySub: t('loader.readySub'),
        sugarLabel: t('loader.sugar'),
        sugarIncluded: t('loader.sugarIncluded'),
        sugarJokes: (['loader.j1', 'loader.j2', 'loader.j3', 'loader.j4', 'loader.j5', 'loader.j6'] as const).map((k) => t(k)),
      })
      try {
        await task?.((n) => loader.setProgress(Math.min(n, 99)))
      } finally {
        loader.stop()
        // on attend que la tasse soit servie avant de rendre la main
        await new Promise((r) => setTimeout(r, options?.quick ? 900 : 1800))
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t],
  )

  return <CoffeeContext.Provider value={{ brew }}>{children}</CoffeeContext.Provider>
}

// Précharge des images en remplissant le verre au fur et à mesure
export function preloadImages(urls: string[], progress: (n: number) => void): Promise<void> {
  if (urls.length === 0) return Promise.resolve()
  let done = 0
  return new Promise((resolve) => {
    urls.forEach((url) => {
      const img = new Image()
      img.onload = img.onerror = () => {
        done += 1
        progress(Math.round((done / urls.length) * 100))
        if (done === urls.length) resolve()
      }
      img.src = url
    })
  })
}
