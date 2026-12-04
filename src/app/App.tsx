import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { CoffeeProvider, preloadImages, useCoffee } from '../components/ui/CoffeeLoader'
import { Footer } from '../components/layout/Footer'
import { Header } from '../components/layout/Header'
import { ToastProvider } from '../components/ui/Toaster'
import { DISCOVERIES, type Discovery } from '../data/discoveries'
import { SPACES, type MuseumSpace } from '../data/spaces'
import { AnomalyProvider } from '../features/anomalies/AnomalyContext'
import { DiscoveryModal } from '../features/explore/DiscoveryModal'
import { RoomModal } from '../features/explore/RoomModal'
import { GuidePanel } from '../features/guide/GuidePanel'
import { MuseumPanel } from '../features/museum/MuseumPanel'
import { PinguWidgetLoader } from '../features/penguin/PinguWidgetLoader'
import { RoulettePanel } from '../features/roulette/RoulettePanel'
import { useMuseumGame } from '../features/roulette/useMuseumGame'
import { VoiceProvider } from '../features/voice/VoiceContext'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { LangProvider, useLang } from '../i18n/LangContext'

const ALL_IMAGES = [
  ...SPACES.map((s) => s.image),
  ...DISCOVERIES.flatMap((d) => (d.image ? [d.image] : [])),
  `${import.meta.env.BASE_URL}pingu-kps.png`,
]

// Les « services » partagés : langue, voix, notifications, enquête, loader café
export function App() {
  return (
    <LangProvider>
      <VoiceProvider>
        <ToastProvider>
          <AnomalyProvider>
            <CoffeeProvider>
              <EntryGate />
            </CoffeeProvider>
          </AnomalyProvider>
        </ToastProvider>
      </VoiceProvider>
    </LangProvider>
  )
}

// Dès l'arrivée sur l'URL : le café Litha se prépare pendant que le musée charge ses images.
// Le musée n'apparaît qu'une fois la tasse servie.
function EntryGate() {
  const coffee = useCoffee()
  const { t } = useLang()
  const [ready, setReady] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    let returning = false
    try {
      returning = localStorage.getItem('musee.dejaVenu') === '1'
      localStorage.setItem('musee.dejaVenu', '1')
    } catch {
      // stockage indisponible : on garde le café complet
    }
    void coffee
      .brew(t('loader.enter'), (progress) => preloadImages(ALL_IMAGES, progress), { determinate: true, quick: returning })
      .then(() => setReady(true))
  }, [coffee, t])

  return ready ? <Museum /> : null
}

// Une seule page, un seul écran : le musée à gauche, la roue à droite. Tout le reste s'ouvre par-dessus.
function Museum() {
  const game = useMuseumGame()
  const { t } = useLang()
  const [bigText, setBigText] = useLocalStorage('musee.texteGrand', false)
  const [openSpace, setOpenSpace] = useState<MuseumSpace | null>(null)
  const [openDiscovery, setOpenDiscovery] = useState<Discovery | null>(null)

  useEffect(() => {
    document.documentElement.classList.toggle('texte-grand', bigText)
  }, [bigText])

  // Liens partageables : https://…/#higgs ouvre directement la fiche ; « Retour » la referme
  useEffect(() => {
    const sync = () => {
      const id = decodeURIComponent(location.hash.slice(1))
      setOpenDiscovery(DISCOVERIES.find((d) => d.id === id) ?? null)
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const pushedHash = useRef(false)
  const showDiscovery = (d: Discovery) => {
    if (DISCOVERIES.some((x) => x.id === d.id)) {
      pushedHash.current = true
      location.hash = d.id
    } else setOpenDiscovery(d) // l'œuvre fantôme n'a pas d'adresse…
  }
  const closeDiscovery = () => {
    if (location.hash) {
      // Si on est arrivé par un lien partagé, on nettoie l'adresse sans quitter le musée
      if (pushedHash.current) history.back()
      else history.replaceState(null, '', location.pathname + location.search)
      pushedHash.current = false
    }
    setOpenDiscovery(null)
  }

  const appear = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
  })

  return (
    <div className="flex min-h-[100dvh] flex-col lg:h-[100dvh] lg:overflow-hidden">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-50 focus:rounded focus:bg-ivoire focus:p-2 focus:text-nuit">
        {t('app.skip')}
      </a>

      <motion.div {...appear(0)}>
        <Header
          tokens={game.tokens}
          gainPulse={game.gainPulse}
          seen={game.seenCount}
          total={game.totalCount}
          bigText={bigText}
          onToggleBigText={() => setBigText(!bigText)}
        />
      </motion.div>

      <main id="contenu" className="grid min-h-0 flex-1 gap-4 px-4 pb-1 lg:grid-cols-2 lg:px-6">
        <motion.div className="min-h-[520px] lg:min-h-0" {...appear(0.15)}>
          <MuseumPanel onOpenDiscovery={showDiscovery} onOpenSpace={setOpenSpace} />
        </motion.div>

        <motion.div className="flex min-h-0 flex-col items-center justify-center gap-3 lg:overflow-hidden lg:pt-2" {...appear(0.3)}>
          <RoulettePanel game={game} />
          <div className="w-full max-w-xl">
            <GuidePanel game={game} onOpenDiscovery={showDiscovery} />
          </div>
        </motion.div>
      </main>

      <Footer />

      <PinguWidgetLoader />
      <RoomModal space={openSpace} onClose={() => setOpenSpace(null)} onOpenDiscovery={showDiscovery} />
      <DiscoveryModal discovery={openDiscovery} onClose={closeDiscovery} />
    </div>
  )
}
