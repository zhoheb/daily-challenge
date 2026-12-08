import { addDays } from './dates'
import type { AppState, Challenge, DayRecord, Rating } from './types'

export const MAX_SKIPS_PER_DAY = 3
/** Don't repeat a challenge you saw within this many days, if anything else is left. */
export const RECENT_DAYS = 21

export type Rng = () => number

export function emptyState(categoryIds: string[]): AppState {
  return { version: 1, days: {}, enabledCategories: [...categoryIds] }
}

function emptyDay(date: string): DayRecord {
  return { date, currentId: null, completed: [], skipped: [] }
}

/** Every challenge id ever completed. */
function completedEver(state: AppState): Set<string> {
  const ids = new Set<string>()
  for (const day of Object.values(state.days)) day.completed.forEach((id) => ids.add(id))
  return ids
}

/** Ids shown (done, skipped or offered) in the last RECENT_DAYS days before `today`. */
function seenRecently(state: AppState, today: string): Set<string> {
  const ids = new Set<string>()
  for (let i = 1; i <= RECENT_DAYS; i++) {
    const day = state.days[addDays(today, -i)]
    if (!day) continue
    day.completed.forEach((id) => ids.add(id))
    day.skipped.forEach((id) => ids.add(id))
    if (day.currentId) ids.add(day.currentId)
  }
  return ids
}

/**
 * Choose a challenge for `today`. Never repeats one already done or skipped
 * today. Prefers ones never completed and not seen recently, then relaxes.
 */
export function pickChallenge(
  state: AppState,
  today: string,
  all: Challenge[],
  rng: Rng = Math.random,
): string | null {
  const day = state.days[today] ?? emptyDay(today)
  const usedToday = new Set([...day.completed, ...day.skipped])
  if (day.currentId) usedToday.add(day.currentId)

  const enabled = new Set(state.enabledCategories)
  let pool = all.filter((c) => enabled.has(c.category) && !usedToday.has(c.id))
  // If the chosen categories are used up today, open up to everything.
  if (pool.length === 0) pool = all.filter((c) => !usedToday.has(c.id))
  if (pool.length === 0) return null
  // Challenges you rated thumbs-down don't come back while anything else is left.
  const ratings = state.ratings ?? {}
  const notDisliked = pool.filter((c) => ratings[c.id] !== 'down')
  if (notDisliked.length > 0) pool = notDisliked

  const done = completedEver(state)
  const recent = seenRecently(state, today)
  const tiers = [
    pool.filter((c) => !done.has(c.id) && !recent.has(c.id)),
    pool.filter((c) => !done.has(c.id)),
    pool.filter((c) => !recent.has(c.id)),
    pool,
  ]
  const choices = tiers.find((t) => t.length > 0)!
  return choices[Math.floor(rng() * choices.length)].id
}

function withDay(state: AppState, day: DayRecord): AppState {
  return { ...state, days: { ...state.days, [day.date]: day } }
}

/** Make sure today has a record and, if nothing is done yet, a challenge to show. */
export function ensureToday(state: AppState, today: string, all: Challenge[], rng?: Rng): AppState {
  const existing = state.days[today]
  if (existing) {
    // Drop a current challenge that no longer exists in the list.
    if (existing.currentId && !all.some((c) => c.id === existing.currentId)) {
      const cleared = withDay(state, { ...existing, currentId: null })
      return withDay(cleared, { ...existing, currentId: pickChallenge(cleared, today, all, rng) })
    }
    return state
  }
  const day = emptyDay(today)
  const next = withDay(state, day)
  return withDay(next, { ...day, currentId: pickChallenge(next, today, all, rng) })
}

export function reveal(state: AppState, today: string): AppState {
  const day = state.days[today]
  if (!day || day.revealed) return state
  return withDay(state, { ...day, revealed: true })
}

const MILESTONES: Record<number, string> = {
  3: 'Three days in a row. A habit is forming!',
  7: 'A full week! You are officially on a roll.',
  14: 'Two weeks straight. Seriously impressive.',
  30: 'A whole month! Legendary.',
  50: 'Fifty days. You are unstoppable.',
  100: 'One hundred days. Hall of fame.',
}

/** A celebration line when a streak hits a milestone, else null. */
export function streakMilestone(streak: number): string | null {
  return MILESTONES[streak] ?? null
}

export function completeCurrent(state: AppState, today: string): AppState {
  const day = state.days[today]
  if (!day?.currentId) return state
  return withDay(state, {
    ...day,
    completed: [...day.completed, day.currentId],
    currentId: null,
  })
}

/** Undo the most recent completion today and show that challenge again. */
export function undoComplete(state: AppState, today: string): AppState {
  const day = state.days[today]
  if (!day || day.completed.length === 0 || day.currentId) return state
  const completed = day.completed.slice(0, -1)
  return withDay(state, { ...day, completed, currentId: day.completed[day.completed.length - 1] })
}

export function skipsLeft(state: AppState, today: string): number {
  return Math.max(0, MAX_SKIPS_PER_DAY - (state.days[today]?.skipped.length ?? 0))
}

export function skipCurrent(state: AppState, today: string, all: Challenge[], rng?: Rng): AppState {
  const day = state.days[today]
  if (!day?.currentId || skipsLeft(state, today) === 0) return state
  const next = withDay(state, { ...day, skipped: [...day.skipped, day.currentId], currentId: null })
  return withDay(next, { ...next.days[today], currentId: pickChallenge(next, today, all, rng) })
}

/** After finishing today's challenge, get another one for bonus points. */
export function startBonus(state: AppState, today: string, all: Challenge[], rng?: Rng): AppState {
  const day = state.days[today]
  if (!day || day.currentId) return state
  return withDay(state, { ...day, currentId: pickChallenge(state, today, all, rng) })
}

export function setCategories(
  state: AppState,
  today: string,
  categoryIds: string[],
  all: Challenge[],
  rng?: Rng,
): AppState {
  let next: AppState = { ...state, enabledCategories: categoryIds }
  const day = next.days[today]
  // If today's challenge is now outside the chosen categories, swap it (free, not a skip).
  const current = day?.currentId ? all.find((c) => c.id === day.currentId) : undefined
  if (day && current && !categoryIds.includes(current.category)) {
    next = withDay(next, { ...day, currentId: null })
    next = withDay(next, { ...day, currentId: pickChallenge(next, today, all, rng) })
  }
  return next
}

/** Rate a challenge. Rating it the same way again clears the rating. */
export function rateChallenge(state: AppState, id: string, rating: Rating): AppState {
  const ratings = { ...state.ratings }
  if (ratings[id] === rating) delete ratings[id]
  else ratings[id] = rating
  return { ...state, ratings }
}

export function ratingCounts(state: AppState): { up: number; down: number } {
  const values = Object.values(state.ratings ?? {})
  return { up: values.filter((r) => r === 'up').length, down: values.filter((r) => r === 'down').length }
}

export function totalCompleted(state: AppState): number {
  return Object.values(state.days).reduce((n, d) => n + d.completed.length, 0)
}

function hasCompletion(state: AppState, date: string): boolean {
  return (state.days[date]?.completed.length ?? 0) > 0
}

/**
 * Days in a row with at least one challenge done. If today isn't done yet,
 * the streak from yesterday is still alive and is what we show.
 */
export function currentStreak(state: AppState, today: string): number {
  let date = hasCompletion(state, today) ? today : addDays(today, -1)
  let n = 0
  while (hasCompletion(state, date)) {
    n++
    date = addDays(date, -1)
  }
  return n
}

export function bestStreak(state: AppState): number {
  const dates = Object.keys(state.days)
    .filter((d) => hasCompletion(state, d))
    .sort()
  let best = 0
  let run = 0
  let prev: string | null = null
  for (const d of dates) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return best
}

export function completedByCategory(state: AppState, all: Challenge[]): Record<string, number> {
  const catOf = new Map(all.map((c) => [c.id, c.category]))
  const counts: Record<string, number> = {}
  for (const day of Object.values(state.days)) {
    for (const id of day.completed) {
      const cat = catOf.get(id)
      if (cat) counts[cat] = (counts[cat] ?? 0) + 1
    }
  }
  return counts
}
