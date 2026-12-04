import { AnimatePresence, motion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import museumLogo from '../../assets/logos/museum-logo.png'
import { DISCOVERIES, getDiscoveriesBySpace, type Discovery } from '../../data/discoveries'
import { SPACES, type MuseumSpace } from '../../data/spaces'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useLang } from '../../i18n/LangContext'
import { pickOne } from '../../utils/random'
import { useAnomalies } from '../anomalies/AnomalyContext'
import { SPACE_ICONS } from '../explore/DiscoveryVisual'

/*
 * LE MUSÉE (colonne de gauche)
 * L'icône du musée « respire » et laisse s'échapper des bulles : chacune porte une réussite.
 * Toucher une bulle ouvre sa fiche. En dessous, les 4 salles.
 */

type Bubble = { key: number; discovery: Discovery | null; x: number; size: number; drift: number }

const SPAWN_MS = 1900
const MAX_BUBBLES = 6
// 5 couloirs de sortie, parcourus dans le désordre : les bulles se chevauchent beaucoup moins
const LANES = [-0.36, 0.18, -0.18, 0.36, 0]
const GHOST_CHANCE = 1 / 16 // Bug dans la matrice : une bulle « 2047 », année qui n'existe pas au musée

export function MuseumPanel({ onOpenDiscovery, onOpenSpace }: { onOpenDiscovery: (d: Discovery) => void; onOpenSpace: (s: MuseumSpace) => void }) {
  const { t, text } = useLang()
  const prefersReduced = useReducedMotion()
  // Bouton pause : obligatoire pour un contenu animé de plus de 5 s (WCAG 2.2.2)
  const [paused, setPaused] = useLocalStorage('musee.bullesPause', false)
  const reducedMotion = prefersReduced || paused
  const { report } = useAnomalies()
  const stageRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(400)
  const [width, setWidth] = useState(500)
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  const counter = useRef(0)

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      setHeight(el.clientHeight)
      setWidth(el.clientWidth)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Une nouvelle bulle sort du musée régulièrement
  useEffect(() => {
    const spawn = () => {
      setBubbles((list) => {
        if (list.length >= MAX_BUBBLES) return list
        const ghost = Math.random() < GHOST_CHANCE
        return [
          ...list,
          {
            key: counter.current++,
            discovery: ghost ? null : pickOne(DISCOVERIES),
            x: LANES[counter.current % LANES.length] + (Math.random() - 0.5) * 0.06, // couloir de sortie
            size: 108 + Math.round(Math.random() * 22),
            drift: (Math.random() - 0.5) * 60,
          },
        ]
      })
    }
    if (reducedMotion) {
      setBubbles([0, 1, 2, 3].map((i) => ({ key: 1000 + i, discovery: pickOne(DISCOVERIES), x: [-0.33, 0.33, -0.12, 0.14][i], size: 118, drift: 0 })))
      return
    }
    setBubbles([])
    spawn()
    const timer = window.setInterval(spawn, SPAWN_MS)
    return () => window.clearInterval(timer)
  }, [reducedMotion])

  const remove = (key: number) => setBubbles((list) => list.filter((b) => b.key !== key))

  return (
    <section aria-labelledby="titre-musee" className="carte flex h-full min-h-0 flex-col p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 id="titre-musee" className="font-titre text-2xl font-bold">{t('museum.title')}</h2>
          <p className="text-sm text-ivoire/60">{t('museum.hint')}</p>
        </div>
        {!prefersReduced && (
          <button
            type="button"
            onClick={() => setPaused(!paused)}
            aria-pressed={paused}
            aria-label={paused ? t('museum.play') : t('museum.pause')}
            title={paused ? t('museum.play') : t('museum.pause')}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ivoire/15 text-ivoire/80 transition hover:border-laiton hover:text-laiton"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* La scène des bulles */}
      <div ref={stageRef} className="relative mt-2 min-h-[280px] flex-1 overflow-hidden">
        <AnimatePresence>
          {bubbles.map((b) => {
            const label = b.discovery ? text(b.discovery).title : '???'
            const year = b.discovery ? b.discovery.year : 2047
            const dx = b.x * width
            return (
              <motion.button
                key={b.key}
                type="button"
                onClick={() => (b.discovery ? onOpenDiscovery(b.discovery) : report('bulle-2047'))}
                aria-label={`${year} — ${label}`}
                className="group absolute bottom-6 flex flex-col items-center justify-center rounded-full border border-laiton/40 bg-nuit/60 p-3 text-center shadow-[inset_0_8px_24px_rgba(245,239,227,0.08),0_10px_30px_-12px_rgba(212,168,75,0.6)] backdrop-blur-sm transition-colors hover:border-laiton hover:bg-laiton/15"
                style={{ left: `calc(50% - ${b.size / 2}px)`, width: b.size, height: b.size }}
                initial={{ y: 0, x: 0, scale: 0.2, opacity: 0 }}
                animate={
                  reducedMotion
                    ? { y: -height * [0.72, 0.6, 0.32, 0.3][b.key % 4], x: dx, scale: 1, opacity: 1 }
                    : {
                        y: [0, -height * 0.3, -height * 0.7, -height + b.size / 2],
                        x: [0, dx * 0.7, dx + b.drift, dx - b.drift / 2],
                        scale: [0.2, 1, 1, 0.9],
                        opacity: [0, 1, 1, 0],
                      }
                }
                exit={{ opacity: 0, scale: 1.3 }}
                transition={reducedMotion ? { duration: 0 } : { duration: 9, ease: 'easeOut', times: [0, 0.15, 0.8, 1] }}
                onAnimationComplete={() => !reducedMotion && remove(b.key)}
                whileHover={{ scale: 1.12 }}
              >
                <span className="font-titre text-base font-bold leading-none text-laiton">{year}</span>
                <span className="mt-1 line-clamp-3 text-xs font-medium leading-tight text-ivoire">{label}</span>
              </motion.button>
            )
          })}
        </AnimatePresence>

        {/* L'icône du musée, d'où sortent les bulles */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
          {!reducedMotion && (
            <motion.span
              aria-hidden
              className="absolute inset-0 rounded-full border border-laiton/60"
              animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
            />
          )}
          <motion.img
            src={museumLogo}
            alt=""
            className="relative h-24 w-24 rounded-full bg-ivoire p-2 shadow-[0_0_50px_-5px_rgba(212,168,75,0.7)]"
            animate={reducedMotion ? undefined : { scale: [1, 1.05, 1] }}
            transition={{ duration: SPAWN_MS / 1000, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      </div>

      {/* Les 4 salles */}
      <h3 className="etiquette mt-4">{t('museum.rooms')}</h3>
      <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {SPACES.map((s) => {
          const Icon = SPACE_ICONS[s.id]
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onOpenSpace(s)}
                className="group relative block h-24 w-full overflow-hidden rounded-2xl border border-ivoire/10 text-start transition hover:border-laiton"
              >
                <img src={s.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50 transition duration-500 group-hover:scale-110 group-hover:opacity-70" />
                <span className="absolute inset-0 bg-gradient-to-t from-nuit via-nuit/60 to-transparent" />
                <span className="absolute inset-x-3 bottom-2">
                  <Icon className="h-4 w-4 text-laiton" />
                  <span className="block font-titre text-sm font-bold">{t(`space.${s.id}.title` as const)}</span>
                  <span className="block text-[0.68rem] text-ivoire/60">
                    {t('museum.count', { n: getDiscoveriesBySpace(s.id).length })}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
