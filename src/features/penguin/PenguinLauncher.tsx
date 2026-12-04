import { AnimatePresence, motion } from 'framer-motion'
import { Coins } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useLang } from '../../i18n/LangContext'
import type { UiKey } from '../../i18n/ui'

const BULLES: UiKey[] = ['pingu.b1', 'pingu.b2', 'pingu.b3', 'pingu.b4']

/*
 * Le bouton de Pingu (défi KPS), juste à côté de la roue : c'est lui qui fait gagner les jetons.
 * Tout est fait pour attirer l'œil, sans être agressif :
 *   - Pingu dépasse du bouton, se balance et fait coucou ;
 *   - un reflet doré balaie le bouton ;
 *   - des jetons s'envolent régulièrement ;
 *   - une bulle de dialogue change de phrase toutes les 4 s.
 * id="pingu-icon" : le widget du jeu (pingu-game.js) écoute ce bouton et ouvre le jeu par-dessus la page.
 */
export function PenguinLauncher({ highlight = false }: { highlight?: boolean }) {
  const { t } = useLang()
  const reducedMotion = useReducedMotion()
  const [i, setI] = useState(0)
  const [coins, setCoins] = useState<number[]>([])

  // La bulle change de phrase
  useEffect(() => {
    const timer = window.setInterval(() => setI((n) => (n + 1) % BULLES.length), 4000)
    return () => window.clearInterval(timer)
  }, [])

  // Des jetons s'envolent du bouton (plus souvent quand le visiteur n'en a plus)
  useEffect(() => {
    if (reducedMotion) return
    let n = 0
    const timer = window.setInterval(() => {
      const key = n++
      setCoins((c) => [...c.slice(-4), key])
    }, highlight ? 700 : 1600)
    return () => window.clearInterval(timer)
  }, [highlight, reducedMotion])

  return (
    <div className="relative mt-4 flex items-center">
      {/* La bulle de Pingu */}
      <AnimatePresence mode="wait">
        <motion.span
          key={highlight ? 'broke' : BULLES[i]}
          initial={{ opacity: 0, y: 6, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6 }}
          className="pointer-events-none absolute -top-10 end-0 z-10 max-w-[16rem] truncate rounded-2xl rounded-es-sm bg-ivoire px-3 py-1 text-xs font-semibold text-nuit shadow-lg"
          aria-hidden
        >
          {highlight ? t('wheel.noTokens') : t(BULLES[i])}
        </motion.span>
      </AnimatePresence>

      <motion.button
        id="pingu-icon"
        type="button"
        aria-label={t('pingu.aria')}
        className={`group relative flex items-center gap-2 overflow-visible rounded-full border-2 bg-laiton py-2 pe-5 ps-14 text-sm font-bold text-nuit shadow-[0_12px_32px_-8px_rgba(212,168,75,0.9)] ${
          highlight ? 'border-ivoire' : 'border-laiton'
        }`}
        animate={reducedMotion ? undefined : highlight ? { scale: [1, 1.08, 1] } : { scale: [1, 1.03, 1] }}
        transition={{ duration: highlight ? 0.9 : 2.4, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
      >
        {/* Onde qui s'élargit */}
        {!reducedMotion && (
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full border-2 border-laiton"
            animate={{ scale: [1, 1.35], opacity: [0.9, 0] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        )}

        {/* Reflet doré qui balaie le bouton */}
        <span aria-hidden className="absolute inset-0 overflow-hidden rounded-full">
          {!reducedMotion && (
            <motion.span
              className="absolute inset-y-0 w-10 -skew-x-12 bg-ivoire/60 blur-sm"
              animate={{ left: ['-20%', '120%'] }}
              transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
            />
          )}
        </span>

        {/* Pingu qui dépasse du bouton et fait coucou */}
        <motion.img
          src={`${import.meta.env.BASE_URL}pingu-kps.png`}
          alt=""
          draggable={false}
          className="absolute -top-7 start-0 h-16 w-auto drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]"
          animate={reducedMotion ? undefined : { y: [0, -6, 0, -3, 0], rotate: [0, -10, 8, -6, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        />

        <span className="relative">{t('pingu.cta')}</span>
        <Coins className="relative h-4 w-4" aria-hidden />

        {/* Jetons qui s'envolent */}
        <AnimatePresence>
          {coins.map((key) => (
            <motion.span
              key={key}
              aria-hidden
              className="pointer-events-none absolute end-4 top-0 text-laiton"
              initial={{ y: 0, opacity: 0, scale: 0.6 }}
              animate={{ y: -42, x: (key % 3) * 10 - 10, opacity: [0, 1, 0], scale: 1 }}
              transition={{ duration: 1.3, ease: 'easeOut' }}
              onAnimationComplete={() => setCoins((c) => c.filter((k) => k !== key))}
            >
              <Coins className="h-4 w-4 drop-shadow" />
            </motion.span>
          ))}
        </AnimatePresence>
      </motion.button>
    </div>
  )
}
