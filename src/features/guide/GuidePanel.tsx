import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight, Eye, Percent, RefreshCw } from 'lucide-react'
import { useEffect } from 'react'
import type { Discovery, Public } from '../../data/discoveries'
import { useLang } from '../../i18n/LangContext'
import type { UiKey } from '../../i18n/ui'
import { useAnomalies } from '../anomalies/AnomalyContext'
import { DiscoveryVisual } from '../explore/DiscoveryVisual'
import type { MuseumGame } from '../roulette/useMuseumGame'
import { useVoice } from '../voice/VoiceContext'
import { AdaAvatar } from './AdaAvatar'

const PROFILS: { id: Public | null; key: UiKey }[] = [
  { id: null, key: 'profile.all' },
  { id: 'jeunes', key: 'profile.jeunes' },
  { id: 'aines', key: 'profile.aines' },
  { id: 'handicap', key: 'profile.handicap' },
]

// Ada : une bulle de dialogue, un aperçu, et c'est tout. Peu de texte, des boutons clairs.
export function GuidePanel({ game, onOpenDiscovery }: { game: MuseumGame; onOpenDiscovery: (d: Discovery) => void }) {
  const { t, text } = useLang()
  const voice = useVoice()
  const { report } = useAnomalies()
  const { preview, previewRevealed, landed } = game
  const message = game.message.say({ t, text })

  // Voix activée dans l'en-tête : Ada lit chaque nouveau message (et s'arrête dès qu'on coupe)
  useEffect(() => {
    if (voice.autoRead) voice.speak(message, 'ada')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message, voice.autoRead])

  return (
    <aside aria-labelledby="titre-ada" className="carte flex w-full flex-col gap-3 p-4">
      <div className="flex items-start gap-3">
        <AdaAvatar talking={voice.speakingId === 'ada'} />
        <div className="min-w-0 flex-1">
          <h2 id="titre-ada" className="text-sm font-bold">
            {t('ada.name')} <span className="font-normal text-ivoire/45">· {t('ada.sub')}</span>
          </h2>
          <AnimatePresence mode="wait">
            <motion.p
              key={message}
              aria-live="polite"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              onClick={() => game.message.slip && report('ada-2046')}
              className="mt-1 line-clamp-3 rounded-2xl rounded-ss-sm bg-ivoire/[0.06] px-3 py-2 text-[0.92rem] leading-snug"
            >
              {message}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* L'aperçu proposé par Ada */}
      <div className="flex items-center gap-3 rounded-2xl border border-dashed border-laiton/40 p-2">
        <div className="w-16 shrink-0">
          <DiscoveryVisual discovery={preview} hidden={!previewRevealed} className="h-16" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="etiquette">
            {t('ada.preview')} · {preview.year}
          </p>
          <p className="line-clamp-2 text-sm font-semibold leading-snug">
            {previewRevealed ? text(preview).title : text(preview).teaser}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-1">
          <button
            type="button"
            className="btn-plein px-3 py-1 text-xs"
            onClick={previewRevealed ? () => onOpenDiscovery(preview) : game.revealPreview}
          >
            <Eye className="h-3.5 w-3.5" /> {previewRevealed ? t('ada.see') : t('ada.reveal')}
          </button>
          <div className="flex gap-1">
            <button type="button" className="btn-contour flex-1 px-2 py-1 text-xs" onClick={game.askAnotherPreview} aria-label={t('ada.another')}>
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <button type="button" className="btn-contour flex-1 px-2 py-1 text-xs" onClick={game.explainBet} aria-label={t('ada.chances')}>
              <Percent className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* La dernière œuvre tombée sur la roue */}
      {landed && (
        <button
          type="button"
          onClick={() => onOpenDiscovery(landed.discovery)}
          className="flex items-center gap-2 rounded-2xl bg-laiton/10 px-3 py-2 text-start text-sm transition hover:bg-laiton/20"
        >
          <span className="font-titre font-bold text-laiton">{landed.discovery.year}</span>
          <span className="min-w-0 flex-1 truncate">{text(landed.discovery).title}</span>
          <ChevronRight className="h-4 w-4 shrink-0 text-laiton rtl:rotate-180" />
        </button>
      )}

      {/* Le visiteur peut dire qui il est : Ada adapte ses choix */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('ada.forWho')}>
        <span className="text-xs text-ivoire/50">{t('ada.forWho')}</span>
        {PROFILS.map((p) => (
          <button
            key={p.key}
            type="button"
            aria-pressed={game.memory.profil === p.id}
            onClick={() => game.chooseProfile(p.id)}
            className={`rounded-full border px-2.5 py-0.5 text-xs transition ${
              game.memory.profil === p.id ? 'border-laiton bg-laiton text-nuit' : 'border-ivoire/15 hover:border-laiton'
            }`}
          >
            {t(p.key)}
          </button>
        ))}
      </div>
    </aside>
  )
}
