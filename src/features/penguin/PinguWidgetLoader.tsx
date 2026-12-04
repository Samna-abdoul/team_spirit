import { useEffect, useState } from 'react'
import { useLang } from '../../i18n/LangContext'

/*
 * Chargement du jeu « Pingu prend la page ! » (dossier pingu-game/, développé par l'équipe).
 * Le jeu est un widget autonome : il s'ouvre en surcouche sur la page, sans changer d'URL.
 *  - Avec VITE_PINGU_API (ex. https://pingu.onrender.com) : le widget et les réponses viennent du serveur.
 *  - Sans : mode démo hors-ligne (fichiers copiés dans public/pingu par scripts/sync-pingu.mjs).
 * Le widget envoie "pingu:reward" à chaque étage, poisson ou sommet : les jetons de la roue.
 */

declare global {
  interface Window {
    PinguGame?: { open: () => void; close: () => void; pageMode: () => void; exitPageMode: () => void }
  }
}

const SCRIPT_ID = 'pingu-game-widget-script'
const API = ((import.meta.env.VITE_PINGU_API as string | undefined) || '').replace(/\/$/, '')
const BASE = import.meta.env.BASE_URL

function loadWidget(onLoad?: () => void, onError?: () => void) {
  if (window.PinguGame) return onLoad?.()
  document.getElementById(SCRIPT_ID)?.remove()
  const script = document.createElement('script')
  script.id = SCRIPT_ID
  script.async = true
  script.dataset.trigger = '#pingu-icon, [data-pingu-trigger]'
  script.dataset.sprite = `${BASE}pingu-kps.png`
  if (API) {
    script.src = `${API}/widget/pingu-game.js`
    script.dataset.api = API
  } else {
    script.src = `${BASE}pingu/pingu-game.js`
    script.dataset.demo = `${BASE}pingu/floors.json`
  }
  script.onload = () => onLoad?.()
  script.onerror = () => onError?.()
  document.body.appendChild(script)
}

export function PinguWidgetLoader() {
  const { t } = useLang()
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    loadWidget(undefined, () => setOffline(true))
    // Si le widget n'a pas pu se charger, un clic sur Pingu retente
    const onClick = (e: MouseEvent) => {
      const trigger = (e.target as HTMLElement | null)?.closest('#pingu-icon, [data-pingu-trigger]')
      if (!trigger || window.PinguGame) return
      e.preventDefault()
      loadWidget(
        () => {
          setOffline(false)
          window.PinguGame?.open()
        },
        () => setOffline(true),
      )
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  if (!offline) return null
  return (
    <div role="alert" className="fixed bottom-4 end-4 z-[120] max-w-xs rounded-2xl border border-laiton/40 bg-nuit p-4 text-sm shadow-xl">
      <p className="font-bold text-laiton">{t('pingu.offlineTitle')}</p>
      <p className="mt-1 text-ivoire/75">{t('pingu.offlineText')}</p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          className="btn-plein py-1.5"
          onClick={() =>
            loadWidget(
              () => {
                setOffline(false)
                window.PinguGame?.open()
              },
              () => setOffline(true),
            )
          }
        >
          {t('pingu.retry')}
        </button>
        <button type="button" className="btn-contour py-1.5" onClick={() => setOffline(false)}>
          ✕
        </button>
      </div>
    </div>
  )
}
