import { Coins, Shuffle } from 'lucide-react'
import { useRef, useState } from 'react'
import { useLang } from '../../i18n/LangContext'
import { PenguinLauncher } from '../penguin/PenguinLauncher'
import { TimeWheel, type TimeWheelHandle } from './TimeWheel'
import type { MuseumGame, Stake } from './useMuseumGame'

// La roue + la mise + « Surprise » + Pingu (qui fait gagner les jetons)
export function RoulettePanel({ game }: { game: MuseumGame }) {
  const { t } = useLang()
  const wheelRef = useRef<TimeWheelHandle>(null)
  const [spinning, setSpinning] = useState(false)

  const play = () => {
    if (!game.canBet) return
    if (wheelRef.current?.spinTo()) {
      setSpinning(true)
      game.startSpin('pari')
    }
  }

  const surprise = () => {
    if (!game.canSurprise) return
    if (wheelRef.current?.spinTo()) {
      setSpinning(true)
      game.startSpin('surprise')
    }
  }

  const handleLand = (year: number) => {
    setSpinning(false)
    game.onLand(year)
  }

  const broke = !game.canSurprise

  return (
    <section aria-labelledby="titre-roue" className="flex flex-col items-center gap-2">
      <h2 id="titre-roue" className="sr-only">{t('wheel.title')}</h2>

      <TimeWheel
        ref={wheelRef}
        selectedYear={game.selectedYear}
        disabled={!game.canBet}
        seenYears={game.landed ? [game.landed.discovery.year] : []}
        highlightYear={game.preview.year}
        onSelectYear={game.setSelectedYear}
        onLand={handleLand}
        onPlay={play}
      />

      <div className="flex flex-wrap items-center justify-center gap-2">
        <div role="group" aria-label={t('wheel.stake')} className="inline-flex items-center gap-1 rounded-full border border-ivoire/15 p-1">
          <span className="px-2 text-xs font-semibold text-ivoire/60">{t('wheel.stake')}</span>
          {([1, 2, 3] as Stake[]).map((v) => (
            <button
              key={v}
              type="button"
              disabled={spinning}
              aria-pressed={game.stake === v}
              onClick={() => game.setStake(v)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-bold transition ${
                game.stake === v ? 'bg-laiton text-nuit' : 'text-ivoire/80 hover:bg-laiton/15'
              }`}
            >
              {v} <Coins className="h-3.5 w-3.5" aria-hidden />
            </button>
          ))}
        </div>
        <button type="button" onClick={surprise} disabled={spinning || !game.canSurprise} className="btn-contour">
          <Shuffle className="h-4 w-4" /> {t('wheel.surprise')}
        </button>
        <PenguinLauncher highlight={broke} />
      </div>
    </section>
  )
}
