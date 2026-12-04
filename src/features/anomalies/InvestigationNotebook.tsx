import { Check, Search } from 'lucide-react'
import { useState } from 'react'
import { Modal } from '../../components/ui/Modal'
import { useLang } from '../../i18n/LangContext'
import { ANOMALY_IDS } from './anomalies'
import { useAnomalies } from './AnomalyContext'

// Le carnet d'enquête, discret, dans le pied de page
export function InvestigationNotebook() {
  const { found } = useAnomalies()
  const { t } = useLang()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-full border border-ivoire/15 px-3 py-1 text-xs text-ivoire/70 transition hover:border-laiton hover:text-laiton"
      >
        <Search className="h-3.5 w-3.5" /> {t('notebook.button', { n: found.length, t: ANOMALY_IDS.length })}
      </button>

      <Modal open={open} title={t('notebook.title')} onClose={() => setOpen(false)}>
        <h2 className="font-titre text-2xl font-bold">{t('notebook.title')}</h2>
        <p className="mt-2 text-ivoire/75">{t('notebook.intro')}</p>
        <ul className="mt-4 space-y-2">
          {ANOMALY_IDS.map((id, i) => {
            const ok = found.includes(id)
            return (
              <li key={id} className={`rounded-2xl border p-3 ${ok ? 'border-laiton bg-laiton/10' : 'border-ivoire/10'}`}>
                <p className="flex items-center gap-2 font-semibold">
                  {ok ? <Check className="h-4 w-4 text-laiton" /> : <span className="text-laiton">{i + 1}.</span>}
                  {ok ? t(`anomaly.${id}.name` as const) : t('notebook.notFound')}
                </p>
                <p className="mt-1 text-sm text-ivoire/60">
                  {t('notebook.hint')} : {t(`anomaly.${id}.hint` as const)}
                </p>
              </li>
            )
          })}
        </ul>
        {found.length === ANOMALY_IDS.length && (
          <p className="mt-4 rounded-2xl bg-laiton p-3 font-semibold text-nuit">{t('notebook.done')}</p>
        )}
      </Modal>
    </>
  )
}
