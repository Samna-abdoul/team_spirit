import { DISCOVERIES, FIRST_YEAR, LAST_YEAR, getDiscoveriesByYear, type Discovery, type Public } from '../../data/discoveries'
import type { SpaceId } from '../../data/spaces'
import type { useLang } from '../../i18n/LangContext'
import { pickOne } from '../../utils/random'

/*
 * LE « CERVEAU » D'ADA, NOTRE GUIDE
 * Ada n'utilise aucun service d'IA externe : tout se passe dans le navigateur.
 * C'est un agent à règles qui :
 *   1. PERÇOIT  : ce que le visiteur a déjà vu, ses salles préférées, son profil, ses jetons ;
 *   2. DÉCIDE   : quelle découverte proposer (score de pertinence + une part de hasard) ;
 *   3. AGIT     : elle parle, montre un aperçu, explique les probabilités, fait tourner la roue.
 *
 * Les phrases sont des « messages à traduire » : (i18n) => texte.
 * Ainsi, si le visiteur change de langue, Ada parle aussitôt la nouvelle langue.
 */

export type I18n = Pick<ReturnType<typeof useLang>, 't' | 'text'>
export type Message = (i18n: I18n) => string

export const TOTAL_YEARS = LAST_YEAR - FIRST_YEAR + 1 // 41 cases sur la roue

export type VisitorMemory = {
  seenIds: string[]
  likes: Partial<Record<SpaceId, number>>
  profil: Public | null
  spins: number
}

export const EMPTY_MEMORY: VisitorMemory = { seenIds: [], likes: {}, profil: null, spins: 0 }

// ─── 1. Choisir une découverte à proposer ───

function relevanceScore(d: Discovery, memory: VisitorMemory): number {
  let score = Math.random() * 3 // le hasard garde la surprise
  if (!memory.seenIds.includes(d.id)) score += 4 // on préfère la nouveauté
  if (memory.profil && d.publics.includes(memory.profil)) score += 3
  score += Math.min(memory.likes[d.space] ?? 0, 3)
  return score
}

export function chooseDiscovery(memory: VisitorMemory, exceptId?: string): Discovery {
  const scored = DISCOVERIES.filter((d) => d.id !== exceptId).map((d) => ({ d, score: relevanceScore(d, memory) }))
  scored.sort((a, b) => b.score - a.score)
  return scored[0].d
}

export function discoveryForYear(year: number, memory: VisitorMemory, betSpace?: SpaceId): Discovery {
  const list = getDiscoveriesByYear(year)
  const inBet = list.filter((d) => d.space === betSpace)
  const unseen = list.filter((d) => !memory.seenIds.includes(d.id))
  return pickOne(inBet.length ? inBet : unseen.length ? unseen : list)
}

// ─── 2. Probabilités (thème casino) ───

export function chanceForSpace(space: SpaceId): number {
  const years = new Set(DISCOVERIES.filter((d) => d.space === space).map((d) => d.year))
  return Math.round((years.size / TOTAL_YEARS) * 100)
}

export function chanceExactYear(): number {
  return Math.round((1 / TOTAL_YEARS) * 1000) / 10 // ≈ 2,4 %
}

export type BetResult = { kind: 'jackpot' | 'gagne' | 'perdu'; gain: number }

// jackpot : pile sur l'année annoncée -> ×10 · bonne salle -> ×2 · sinon la mise est perdue
export function resolveBet(year: number, stake: number, betYear: number, betSpace: SpaceId): BetResult {
  if (year === betYear) return { kind: 'jackpot', gain: stake * 10 }
  const match = getDiscoveriesByYear(year).some((d) => d.space === betSpace)
  return match ? { kind: 'gagne', gain: stake * 2 } : { kind: 'perdu', gain: 0 }
}

// ─── 3. Ce que dit Ada ───

const room = (i: I18n, s: SpaceId) => i.t(`space.${s}.title` as const)

export function welcome(d: Discovery): Message {
  const tz = teaser(d)
  return (i) => `${i.t('say.welcome')} ${tz(i)}`
}

export function teaser(d: Discovery): Message {
  const open = pickOne(['say.open1', 'say.open2', 'say.open3'] as const)
  return (i) => i.t('say.teaser', { open: i.t(open), year: d.year, room: room(i, d.space), teaser: i.text(d).teaser })
}

export const betAdvice = (d: Discovery): Message => (i) =>
  i.t('say.bet', { pSpace: chanceForSpace(d.space), year: d.year, pYear: chanceExactYear() })

export const found = (d: Discovery): Message => (i) =>
  `${i.t('say.found', { year: d.year, title: i.text(d).title, fact: i.text(d).anecdote })}${
    d.era === 'futur' ? ' ' + i.t('say.future') : ''
  }`

export const landing = (d: Discovery, r: BetResult | null, stake: number): Message => (i) => {
  const head =
    r === null
      ? ''
      : r.kind === 'jackpot'
        ? i.t('say.jackpot', { year: d.year, gain: r.gain })
        : r.kind === 'gagne'
          ? i.t('say.win', { gain: r.gain })
          : i.t('say.lose', { stake })
  return `${head} ${found(d)(i)}`.trim()
}

export const nextPreview = (d: Discovery): Message => (i) => i.t('say.next', { teaser: i.text(d).teaser })

export function progress(memory: VisitorMemory): Message {
  const fav = (Object.entries(memory.likes) as [SpaceId, number][]).sort((a, b) => b[1] - a[1])[0]
  const seen = memory.seenIds.length
  if (seen >= DISCOVERIES.length) return (i) => i.t('say.all')
  if (fav && fav[1] >= 3 && seen % 3 === 0) return (i) => i.t('say.favorite', { room: room(i, fav[0]) })
  return (i) => i.t('say.progress', { n: seen, t: DISCOVERIES.length })
}

export const revealed = (d: Discovery): Message => (i) =>
  i.t('say.revealed', { year: d.year, title: i.text(d).title, fact: i.text(d).anecdote })

export const spinBet = (d: Discovery, stake: number): Message => (i) => i.t('say.spinBet', { stake, room: room(i, d.space) })
export const spinSurprise: Message = (i) => i.t('say.spinSurprise')
export const noTokens: Message = (i) => i.t('say.noTokens')
export const rewardMsg = (n: number): Message => (i) => i.t('say.reward', { n })

// Bug dans la matrice : au 3e silence, Ada parle de 2046 comme d'un souvenir…
export const ADA_SLIP_ID = 'say.slip'
export function idle(count: number): Message {
  if (count % 3 === 2) return (i) => i.t('say.slip')
  return (i) => i.t(count % 3 === 0 ? 'say.idle1' : 'say.idle2')
}

export const profileMsg = (p: Public | null): Message => (i) =>
  i.t(`say.profile.${p === null || p === 'tous' ? 'all' : p}` as const)
