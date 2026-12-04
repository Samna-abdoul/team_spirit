import { Atom, GraduationCap, HeartPulse, Sparkles, type LucideIcon } from 'lucide-react'
import type { Discovery } from '../../data/discoveries'
import type { SpaceId } from '../../data/spaces'
import { useLang } from '../../i18n/LangContext'

export const SPACE_ICONS: Record<SpaceId, LucideIcon> = {
  education: GraduationCap,
  sante: HeartPulse,
  science: Atom,
  mystere: Sparkles,
}

// Image de l'œuvre si on en a une, sinon une affiche sobre : icône de la salle + année
export function DiscoveryVisual({ discovery, hidden = false, className = 'h-40' }: { discovery: Discovery; hidden?: boolean; className?: string }) {
  const Icon = SPACE_ICONS[discovery.space]
  if (discovery.image) {
    return <img src={discovery.image} alt="" className={`w-full rounded-2xl object-cover ${hidden ? 'blur-md' : ''} ${className}`} loading="lazy" />
  }
  return (
    <div
      aria-hidden
      className={`flex w-full flex-col items-center justify-center gap-1 rounded-2xl border border-laiton/25 ${
        discovery.era === 'futur' ? 'bg-laiton/15' : 'bg-ivoire/5'
      } text-laiton ${className}`}
    >
      <Icon className="h-8 w-8" strokeWidth={1.5} />
      <span className="font-titre text-xl font-bold">{hidden ? '????' : discovery.year}</span>
    </div>
  )
}

export function EraBadge({ discovery }: { discovery: Discovery }) {
  const { t } = useLang()
  return discovery.era === 'futur' ? (
    <span className="inline-flex items-center rounded-full border border-laiton/50 px-2 py-0.5 text-[0.7rem] font-semibold text-laiton">
      {t('badge.future')}
    </span>
  ) : (
    <span className="pastille">{t('badge.real')}</span>
  )
}
