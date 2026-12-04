import nuitInfoLogo from '../../assets/logos/nuit-info-logo.jpg'
import { site } from '../../config/site'
import { InvestigationNotebook } from '../../features/anomalies/InvestigationNotebook'
import { useLang } from '../../i18n/LangContext'

export function Footer() {
  const { t } = useLang()
  return (
    <footer className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-ivoire/50 lg:px-6">
      <span className="flex items-center gap-2">
        <img src={nuitInfoLogo} alt={site.event} className="h-6 w-6 rounded-full" />
        {site.team} · {site.event}
      </span>
      <span className="hidden md:inline">{t('footer.note')}</span>
      <InvestigationNotebook />
    </footer>
  )
}
