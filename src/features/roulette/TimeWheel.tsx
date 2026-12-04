import { Play } from 'lucide-react'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { FIRST_YEAR, LAST_YEAR } from '../../data/discoveries'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useLang } from '../../i18n/LangContext'
import { useAnomalies } from '../anomalies/AnomalyContext'
import { randomInt } from '../../utils/random'

/*
 * LA ROUE DU TEMPS
 * 41 cases : une par année, de 2006 à 2046. L'aiguille est fixe en haut (midi).
 * - "Jouer" : la roue tourne ~3 s puis s'arrête sur une année au hasard.
 * - spinTo(année) : utilisé par le guide quand il veut emmener le visiteur vers une année précise.
 * - Clavier : flèches gauche/droite pour avancer d'une année.
 */

const TOTAL = LAST_YEAR - FIRST_YEAR + 1
const YEARS = Array.from({ length: TOTAL }, (_, i) => FIRST_YEAR + i)
const STEP = 360 / TOTAL
const SPIN_MS = 3000
const C = 230 // centre du dessin
const LABEL_R = 192
const TICK_R = 166

// Bug dans la matrice : sur la roue, 2031 s'affiche « 2013 » (2013 apparaît donc deux fois)
const GLITCH_YEAR = 2031

const norm = (deg: number) => ((deg % 360) + 360) % 360
const angleOf = (year: number) => -((year - FIRST_YEAR) * STEP)

// spinTo renvoie false si la roue tournait déjà (le clic est alors ignoré)
export type TimeWheelHandle = { spinTo: (year?: number) => boolean }

type Props = {
  selectedYear: number
  disabled?: boolean
  seenYears: number[]
  highlightYear?: number // année annoncée par le guide
  onSelectYear: (year: number) => void
  onLand: (year: number) => void
  onPlay: () => void // clic sur "Jouer" : le parent prépare le pari puis appelle spinTo
}

export const TimeWheel = forwardRef<TimeWheelHandle, Props>(function TimeWheel(
  { selectedYear, disabled = false, seenYears, highlightYear, onSelectYear, onLand, onPlay },
  ref,
) {
  const reducedMotion = useReducedMotion()
  const { report } = useAnomalies()
  const { t } = useLang()
  const [rotation, setRotation] = useState(angleOf(selectedYear))
  const [spinning, setSpinning] = useState(false)
  const rotationRef = useRef(rotation)
  const frameRef = useRef<number | null>(null)

  useEffect(() => () => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current)
  }, [])

  // Si l'année change sans tirage (clic, clavier), on aligne la roue doucement.
  useEffect(() => {
    if (spinning) return
    const target = angleOf(selectedYear)
    const diff = ((target - rotationRef.current + 540) % 360) - 180
    rotationRef.current += diff
    setRotation(rotationRef.current)
  }, [selectedYear, spinning])

  const spinTo = useCallback(
    (year?: number): boolean => {
      if (spinning) return false
      const finalYear = year ?? randomInt(FIRST_YEAR, LAST_YEAR)
      const start = rotationRef.current
      const forward = norm(angleOf(finalYear) - start)
      const turns = reducedMotion ? 0 : randomInt(4, 6) * 360
      const total = turns + forward
      const duration = reducedMotion ? 300 : SPIN_MS
      const t0 = performance.now()
      setSpinning(true)

      const animate = (now: number) => {
        const t = Math.min((now - t0) / duration, 1)
        const eased = 1 - Math.pow(1 - t, 4) // ralentit comme une vraie roulette
        rotationRef.current = start + total * eased
        setRotation(rotationRef.current)
        if (t < 1) {
          frameRef.current = requestAnimationFrame(animate)
        } else {
          setSpinning(false)
          onSelectYear(finalYear)
          onLand(finalYear)
        }
      }
      frameRef.current = requestAnimationFrame(animate)
      return true
    },
    [spinning, reducedMotion, onLand, onSelectYear],
  )

  useImperativeHandle(ref, () => ({ spinTo }), [spinTo])

  const step = (delta: number) => {
    if (spinning) return
    onSelectYear(FIRST_YEAR + ((selectedYear - FIRST_YEAR + delta + TOTAL) % TOTAL))
  }

  const nodes = useMemo(
    () =>
      YEARS.map((year, i) => {
        const a = ((i * STEP - 90) * Math.PI) / 180
        const major = year % 5 === 0 || year === FIRST_YEAR || year === LAST_YEAR
        const inner = major ? TICK_R - 14 : TICK_R - 8
        return {
          year,
          slot: i * STEP,
          major,
          x1: C + Math.cos(a) * inner,
          y1: C + Math.sin(a) * inner,
          x2: C + Math.cos(a) * TICK_R,
          y2: C + Math.sin(a) * TICK_R,
          lx: C + Math.cos(a) * LABEL_R,
          ly: C + Math.sin(a) * LABEL_R,
        }
      }),
    [],
  )

  return (
    <div className="flex flex-col items-center">
      <div
        role="slider"
        tabIndex={0}
        aria-label={t('wheel.aria')}
        aria-valuemin={FIRST_YEAR}
        aria-valuemax={LAST_YEAR}
        aria-valuenow={selectedYear}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); step(1) }
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); step(-1) }
        }}
        className="relative aspect-square w-[min(78vw,340px)] select-none rounded-full lg:w-[min(40vh,370px)]"
      >
        {/* Aiguille fixe à midi */}
        <svg width="22" height="22" viewBox="0 0 30 30" className="absolute -top-4 left-1/2 z-20 -translate-x-1/2 drop-shadow-[0_4px_8px_rgba(212,168,75,0.6)]" aria-hidden>
          <path d="M3 3 L27 3 L15 27 Z" fill="#D4A84B" stroke="#253650" strokeWidth="2" strokeLinejoin="round" />
        </svg>

        <svg viewBox="0 0 460 460" className="h-full w-full">
          <circle cx={C} cy={C} r={222} fill="#D4A84B" fillOpacity={0.08} stroke="#D4A84B" strokeOpacity={0.35} strokeWidth={2} />
          <circle cx={C} cy={C} r={170} fill="#253650" stroke="#F5EFE3" strokeOpacity={0.12} />

          <g transform={`rotate(${rotation} ${C} ${C})`}>
            {nodes.map((n) => {
              const selected = !spinning && n.year === selectedYear
              const seen = seenYears.includes(n.year)
              const announced = n.year === highlightYear
              const flip = norm(n.slot + rotation) > 180
              return (
                <g
                  key={n.year}
                  onClick={() => {
                    if (spinning) return
                    onSelectYear(n.year)
                    if (n.year === GLITCH_YEAR) report('annee-double')
                  }}
                  className={spinning ? '' : 'cursor-pointer'}
                >
                  {announced && <circle cx={n.lx} cy={n.ly} r={15} fill="#D4A84B" fillOpacity={0.18} />}
                  <line
                    x1={n.x1} y1={n.y1} x2={n.x2} y2={n.y2}
                    stroke={selected || seen ? '#D4A84B' : '#F5EFE3'}
                    strokeOpacity={selected || seen ? 1 : n.major ? 0.6 : 0.3}
                    strokeWidth={selected ? 3.5 : n.major ? 2 : 1.2}
                    strokeLinecap="round"
                  />
                  <text
                    x={n.lx} y={n.ly}
                    textAnchor="middle"
                    dominantBaseline="central"
                    transform={`rotate(${flip ? n.slot + 90 : n.slot - 90} ${n.lx} ${n.ly})`}
                    fill={selected || announced ? '#D4A84B' : '#F5EFE3'}
                    fillOpacity={selected || n.major || announced ? 1 : 0.7}
                    fontSize={selected ? 13 : n.major ? 10 : 9}
                    fontWeight={selected || announced ? 700 : 500}
                  >
                    {n.year === GLITCH_YEAR ? '2013' : n.year}
                  </text>
                </g>
              )
            })}
          </g>

          {/* Anneau intérieur */}
          <circle cx={C} cy={C} r={124} fill="#253650" stroke="#D4A84B" strokeOpacity={0.4} strokeWidth={2} />
        </svg>

        {/* Moyeu central */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2">
          <p className="font-titre text-4xl font-bold text-ivoire lg:text-5xl" aria-live="polite">
            {selectedYear}
          </p>
          <p className="etiquette">
            {selectedYear > 2026 ? t('wheel.future') : selectedYear === 2026 ? t('wheel.today') : t('wheel.past')}
          </p>
          <button
            type="button"
            onClick={onPlay}
            disabled={spinning || disabled}
            className="btn-plein pointer-events-auto mt-1 px-7 py-3 text-base"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden />
            {spinning ? t('wheel.spinning') : t('wheel.play')}
          </button>
        </div>
      </div>
    </div>
  )
})
