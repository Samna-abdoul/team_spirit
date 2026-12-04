import { useState } from 'react'
import { Modal } from '../../components/ui/Modal'
import { getDiscoveriesBySpace, type Discovery, type Era } from '../../data/discoveries'
import type { MuseumSpace } from '../../data/spaces'
import { useLang } from '../../i18n/LangContext'
import { useAnomalies } from '../anomalies/AnomalyContext'
import { GHOST_DISCOVERY } from '../anomalies/ghostDiscovery'
import { DiscoveryVisual, EraBadge } from './DiscoveryVisual'

type Filter = 'tout' | Era

// Une salle : ses œuvres, filtrables passé / futur
export function RoomModal({ space, onClose, onOpenDiscovery }: {
  space: MuseumSpace | null
  onClose: () => void
  onOpenDiscovery: (d: Discovery) => void
}) {
  const { t, text } = useLang()
  const [filter, setFilter] = useState<Filter>('tout')
  const { report } = useAnomalies()

  // Bug dans la matrice : la salle Mystères expose une œuvre de plus que ce qu'annonce sa porte
  const all = space ? getDiscoveriesBySpace(space.id) : []
  const withGhost = space?.id === 'mystere' ? [...all, GHOST_DISCOVERY].sort((a, b) => a.year - b.year) : all
  const items = withGhost.filter((d) => filter === 'tout' || d.era === filter)

  const open = (d: Discovery) => {
    if (d.id === GHOST_DISCOVERY.id) report('oeuvre-fantome')
    onOpenDiscovery(d)
  }

  const FILTERS: { id: Filter; label: string }[] = [
    { id: 'tout', label: t('filter.all') },
    { id: 'passe', label: t('filter.past') },
    { id: 'futur', label: t('filter.future') },
  ]

  return (
    <Modal open={space !== null} title={space ? t(`space.${space.id}.title` as const) : ''} onClose={onClose} size="lg">
      {space && (
        <>
          <h2 className="font-titre text-3xl font-bold">{t(`space.${space.id}.title` as const)}</h2>
          <p className="mt-1 text-ivoire/70">{t(`space.${space.id}.intro` as const)}</p>

          <div className="mt-4 inline-flex rounded-full border border-ivoire/15 p-1" role="group">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  filter === f.id ? 'bg-laiton text-nuit' : 'text-ivoire/70 hover:text-ivoire'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => open(d)}
                  className="group block h-full w-full rounded-2xl border border-ivoire/10 bg-ivoire/[0.03] p-3 text-start transition hover:-translate-y-0.5 hover:border-laiton/60"
                >
                  <DiscoveryVisual discovery={d} className="h-28" />
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="font-titre text-lg font-bold text-laiton">{d.year}</span>
                    <EraBadge discovery={d} />
                  </div>
                  <h3 className="mt-1 font-semibold leading-snug">{text(d).title}</h3>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Modal>
  )
}
