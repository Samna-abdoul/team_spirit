import { useCallback, useEffect, useRef, useState } from 'react'
import { useNotify } from '../../components/ui/Toaster'
import { DISCOVERIES, PRESENT_YEAR, type Discovery, type Public } from '../../data/discoveries'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useLang } from '../../i18n/LangContext'
import {
  EMPTY_MEMORY,
  betAdvice,
  chooseDiscovery,
  discoveryForYear,
  idle,
  landing,
  noTokens,
  profileMsg,
  resolveBet,
  revealed,
  rewardMsg,
  spinBet,
  spinSurprise,
  teaser,
  welcome,
  type BetResult,
  type Message,
  type VisitorMemory,
} from '../guide/guideBrain'

/*
 * L'état de la partie : jetons, mise, mémoire du visiteur, et ce que dit Ada.
 * LES JETONS VIENNENT DU JEU DE PINGU : le widget envoie l'événement "pingu:reward".
 *   - un étage grimpé  : +2 jetons
 *   - un poisson       : +1 jeton
 *   - le toit atteint  : +5 jetons
 * On offre 3 jetons de bienvenue pour essayer la roue tout de suite.
 */

export type Stake = 1 | 2 | 3
type SpinMode = 'pari' | 'surprise'

const WELCOME_TOKENS = 3
const SURPRISE_COST = 1
const IDLE_DELAY_MS = 25000
export const PINGU_REWARDS = { floor: 2, fish: 1, roof: 5 } as const

export function useMuseumGame() {
  const { t } = useLang()
  const notify = useNotify()
  const [memory, setMemory] = useLocalStorage<VisitorMemory>('musee.memoire', EMPTY_MEMORY)
  const [tokens, setTokens] = useLocalStorage<number>('musee.jetons', WELCOME_TOKENS)
  const [stake, setStake] = useState<Stake>(1)
  const [selectedYear, setSelectedYear] = useState(PRESENT_YEAR)

  const [preview, setPreview] = useState<Discovery>(() => chooseDiscovery(memory))
  const [previewRevealed, setPreviewRevealed] = useState(false)
  const [landed, setLanded] = useState<{ discovery: Discovery; result: BetResult | null } | null>(null)
  const [message, setMessage] = useState<{ say: Message; slip: boolean }>(() => ({ say: welcome(preview), slip: false }))
  const [gainPulse, setGainPulse] = useState(0) // fait « sauter » le compteur de jetons

  const modeRef = useRef<SpinMode>('pari')
  const tokensRef = useRef(tokens)
  tokensRef.current = tokens
  const idleTimer = useRef<number | null>(null)
  const idleCount = useRef(0)

  // Si le visiteur ne fait rien, Ada relance la conversation
  const resetIdle = useCallback(() => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current)
    const tick = () => {
      const n = idleCount.current++
      setMessage({ say: idle(n), slip: n % 3 === 2 })
      idleTimer.current = window.setTimeout(tick, IDLE_DELAY_MS)
    }
    idleTimer.current = window.setTimeout(tick, IDLE_DELAY_MS)
  }, [])

  useEffect(() => {
    resetIdle()
    return () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current)
    }
  }, [resetIdle])

  const say = useCallback(
    (...parts: Message[]) => {
      setMessage({ say: (i) => parts.map((p) => p(i)).join(' '), slip: false })
      resetIdle()
    },
    [resetIdle],
  )

  // ─── Les jetons gagnés avec Pingu ───
  useEffect(() => {
    const onReward = (e: Event) => {
      const { kind, year } = (e as CustomEvent<{ kind: keyof typeof PINGU_REWARDS; year?: number }>).detail
      const gain = PINGU_REWARDS[kind] ?? 0
      if (!gain) return
      const next = tokensRef.current + gain
      tokensRef.current = next
      setTokens(next)
      say(rewardMsg(next))
      setGainPulse((p) => p + 1)
      if (kind === 'floor') notify(t('pingu.rewardFloor', { year: year ?? '', n: gain }))
      if (kind === 'roof') notify(t('pingu.rewardRoof', { n: gain }))
    }
    window.addEventListener('pingu:reward', onReward)
    return () => window.removeEventListener('pingu:reward', onReward)
  }, [notify, say, setTokens, t])

  const remember = (d: Discovery) => {
    setMemory((m) => ({
      ...m,
      seenIds: m.seenIds.includes(d.id) ? m.seenIds : [...m.seenIds, d.id],
      likes: { ...m.likes, [d.space]: (m.likes[d.space] ?? 0) + 1 },
      spins: m.spins + 1,
    }))
  }

  // ─── Actions du visiteur ───

  const askAnotherPreview = () => {
    const next = chooseDiscovery(memory, preview.id)
    setPreview(next)
    setPreviewRevealed(false)
    say(teaser(next))
  }

  const revealPreview = () => {
    setPreviewRevealed(true)
    remember(preview)
    say(revealed(preview))
  }

  const explainBet = () => say(betAdvice(preview))

  const chooseProfile = (profil: Public | null) => {
    setMemory((m) => ({ ...m, profil }))
    const next = chooseDiscovery({ ...memory, profil }, preview.id)
    setPreview(next)
    setPreviewRevealed(false)
    say(profileMsg(profil), teaser(next))
  }

  const canBet = tokens >= stake
  const canSurprise = tokens >= SURPRISE_COST

  // Appelé juste avant que la roue tourne (la mise est payée)
  const startSpin = (mode: SpinMode) => {
    modeRef.current = mode
    if (mode === 'pari') {
      setTokens((n) => n - stake)
      say(spinBet(preview, stake))
    } else {
      setTokens((n) => n - SURPRISE_COST)
      say(spinSurprise)
    }
  }

  // Appelé quand la roue s'arrête
  const onLand = (year: number) => {
    const isBet = modeRef.current === 'pari'
    const discovery = discoveryForYear(year, memory, isBet ? preview.space : undefined)
    const result = isBet ? resolveBet(year, stake, preview.year, preview.space) : null
    remember(discovery)
    setLanded({ discovery, result })
    if (result?.gain) {
      setTokens((n) => n + result.gain)
      setGainPulse((p) => p + 1)
    }

    const updated = { ...memory, seenIds: [...new Set([...memory.seenIds, discovery.id])] }
    const next = chooseDiscovery(updated, discovery.id)
    setPreview(next)
    setPreviewRevealed(false)

    const tokensAfter = tokens - (isBet ? stake : SURPRISE_COST) + (result?.gain ?? 0)
    // Peu de texte : le résultat, et un conseil seulement si les jetons manquent
    say(...(tokensAfter <= 0 ? [landing(discovery, result, stake), noTokens] : [landing(discovery, result, stake)]))
  }

  return {
    tokens,
    stake,
    selectedYear,
    preview,
    previewRevealed,
    landed,
    message,
    memory,
    gainPulse,
    seenCount: memory.seenIds.length,
    totalCount: DISCOVERIES.length,
    canBet,
    canSurprise,
    setStake,
    setSelectedYear,
    askAnotherPreview,
    revealPreview,
    explainBet,
    chooseProfile,
    startSpin,
    onLand,
  }
}

export type MuseumGame = ReturnType<typeof useMuseumGame>
