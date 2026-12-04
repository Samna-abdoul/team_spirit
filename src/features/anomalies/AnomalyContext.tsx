import { createContext, useCallback, useContext, type ReactNode } from 'react'
import { useNotify } from '../../components/ui/Toaster'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useLang } from '../../i18n/LangContext'
import { ANOMALY_IDS, type AnomalyId } from './anomalies'

type Ctx = { found: AnomalyId[]; report: (id: AnomalyId) => void }
const AnomalyContext = createContext<Ctx>({ found: [], report: () => {} })

export function useAnomalies() {
  return useContext(AnomalyContext)
}

// Garde la liste des anomalies trouvées par le visiteur
export function AnomalyProvider({ children }: { children: ReactNode }) {
  const [found, setFound] = useLocalStorage<AnomalyId[]>('musee.anomalies', [])
  const notify = useNotify()
  const { t } = useLang()

  const report = useCallback(
    (id: AnomalyId) => {
      if (found.includes(id)) return
      const next = [...found, id]
      setFound(next)
      notify(t('notebook.toast', { n: next.length, t: ANOMALY_IDS.length }))
    },
    [found, setFound, notify, t],
  )

  return <AnomalyContext.Provider value={{ found, report }}>{children}</AnomalyContext.Provider>
}
