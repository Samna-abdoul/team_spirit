import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import type { Discovery } from '../data/discoveries'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { CONTENT_AR, CONTENT_EN } from './content'
import { ar, en, fr, type UiKey } from './ui'

/*
 * Les 3 langues du musée : français (par défaut), anglais, arabe (de droite à gauche).
 *   const { t, lang, text } = useLang()
 *   t('header.tokens', { n: 3 })   -> "3 jetons" / "3 tokens" / "3 رموز"
 *   text(discovery).title          -> le titre dans la langue choisie
 */

export type Lang = 'fr' | 'en' | 'ar'
export const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: 'fr', label: 'FR', name: 'Français' },
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'ar', label: 'ع', name: 'العربية' },
]

const DICTS = { fr, en, ar }
const SPEECH_LANG: Record<Lang, string> = { fr: 'fr-FR', en: 'en-GB', ar: 'ar-SA' }

type Vars = Record<string, string | number>
type Ctx = {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: UiKey, vars?: Vars) => string
  text: (d: Discovery) => { title: string; resume: string; teaser: string; anecdote: string; source: string }
  speechLang: string
}

const LangContext = createContext<Ctx | null>(null)

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang doit être utilisé dans <LangProvider>')
  return ctx
}

function detectLang(): Lang {
  const nav = (navigator.language || 'fr').slice(0, 2)
  return nav === 'en' || nav === 'ar' ? nav : 'fr'
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useLocalStorage<Lang>('musee.langue', detectLang())

  // La page entière bascule : attribut lang + sens d'écriture (rtl pour l'arabe)
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  const t = useCallback(
    (key: UiKey, vars?: Vars) => {
      let s = DICTS[lang][key] ?? fr[key] ?? key
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v))
      return s
    },
    [lang],
  )

  const text = useCallback(
    (d: Discovery) => {
      const tr = lang === 'en' ? CONTENT_EN[d.id] : lang === 'ar' ? CONTENT_AR[d.id] : undefined
      const isProjection = d.source.startsWith("Projection de l'équipe")
      return {
        title: tr?.[0] ?? d.title,
        resume: tr?.[1] ?? d.resume,
        teaser: tr?.[2] ?? d.teaser,
        anecdote: tr?.[3] ?? d.anecdote,
        // Les sources réelles restent dans leur langue d'origine ; seules les projections sont traduites
        source: isProjection ? DICTS[lang]['card.projection'] : d.source,
      }
    },
    [lang],
  )

  const value = useMemo(
    () => ({ lang, setLang, t, text, speechLang: SPEECH_LANG[lang] }),
    [lang, setLang, t, text],
  )
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}
