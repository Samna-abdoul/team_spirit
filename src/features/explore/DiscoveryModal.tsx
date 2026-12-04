import { Square, Volume2 } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import type { Discovery } from '../../data/discoveries'
import { useLang } from '../../i18n/LangContext'
import { useVoice } from '../voice/VoiceContext'
import { DiscoveryVisual, EraBadge } from './DiscoveryVisual'

// La fiche d'une œuvre : peu de texte, l'essentiel
export function DiscoveryModal({ discovery, onClose }: { discovery: Discovery | null; onClose: () => void }) {
  const { t, text } = useLang()
  const voice = useVoice()
  const tx = discovery ? text(discovery) : null
  const speakingThis = discovery && voice.speakingId === `fiche-${discovery.id}`

  const close = () => {
    if (speakingThis) voice.stop()
    onClose()
  }

  return (
    <Modal open={discovery !== null} title={tx?.title ?? ''} onClose={close}>
      {discovery && tx && (
        <article>
          <DiscoveryVisual discovery={discovery} className="h-48" />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="font-titre text-2xl font-bold text-laiton">{discovery.year}</span>
            <EraBadge discovery={discovery} />
            <span className="text-sm text-ivoire/60">{t(`space.${discovery.space}.title` as const)}</span>
          </div>
          <h2 className="mt-1 font-titre text-2xl font-bold leading-tight">{tx.title}</h2>
          <p className="mt-3 leading-relaxed text-ivoire/85">{tx.resume}</p>
          <p className="mt-3 rounded-2xl bg-laiton/10 p-3 text-sm">
            <strong className="text-laiton">{t('card.didYouKnow')}</strong> {tx.anecdote}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-ivoire/50">
              {t('card.source')} : {tx.source}
            </p>
            {voice.supported && (
              <button
                type="button"
                className="btn-contour"
                aria-pressed={!!speakingThis}
                onClick={() =>
                  speakingThis
                    ? voice.stop()
                    : voice.speak(`${discovery.year}. ${tx.title}. ${tx.resume} ${tx.anecdote}`, `fiche-${discovery.id}`)
                }
              >
                {speakingThis ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {speakingThis ? t('card.stop') : t('card.listen')}
              </button>
            )}
          </div>
        </article>
      )}
    </Modal>
  )
}
