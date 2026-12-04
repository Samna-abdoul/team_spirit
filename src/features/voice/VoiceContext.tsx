import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useLang } from '../../i18n/LangContext'

/*
 * LA VOIX DU MUSÉE (synthèse vocale du navigateur, aucun service externe)
 * - autoRead : interrupteur de l'en-tête. Activé -> Ada lit ses messages. Désactivé -> tout s'arrête.
 * - speak(texte, id) / stop() : pour les boutons « Écouter » des fiches. Re-cliquer arrête la lecture.
 */

type Ctx = {
  supported: boolean
  autoRead: boolean
  toggleAutoRead: () => void
  speakingId: string | null
  speak: (text: string, id?: string) => void
  stop: () => void
}

const VoiceContext = createContext<Ctx | null>(null)

export function useVoice() {
  const ctx = useContext(VoiceContext)
  if (!ctx) throw new Error('useVoice doit être utilisé dans <VoiceProvider>')
  return ctx
}

export function VoiceProvider({ children }: { children: ReactNode }) {
  const { speechLang } = useLang()
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const [autoRead, setAutoRead] = useLocalStorage('musee.voix', false)
  const [speakingId, setSpeakingId] = useState<string | null>(null)

  const stop = useCallback(() => {
    if (supported) window.speechSynthesis.cancel()
    setSpeakingId(null)
  }, [supported])

  const speak = useCallback(
    (text: string, id = 'ada') => {
      if (!supported) return
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = speechLang
      u.rate = 0.95
      u.onend = () => setSpeakingId((cur) => (cur === id ? null : cur))
      u.onerror = u.onend
      setSpeakingId(id)
      window.speechSynthesis.speak(u)
    },
    [supported, speechLang],
  )

  const toggleAutoRead = useCallback(() => {
    setAutoRead((on) => {
      if (on) stop() // on coupe : la voix s'arrête immédiatement
      return !on
    })
  }, [setAutoRead, stop])

  // Changer de langue coupe la lecture en cours
  useEffect(() => stop(), [speechLang, stop])

  return (
    <VoiceContext.Provider value={{ supported, autoRead, toggleAutoRead, speakingId, speak, stop }}>
      {children}
    </VoiceContext.Provider>
  )
}
