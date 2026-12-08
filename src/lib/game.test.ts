import { describe, expect, it } from 'vitest'
import { addDays } from './dates'
import {
  bestStreak,
  completeCurrent,
  currentStreak,
  emptyState,
  ensureToday,
  MAX_SKIPS_PER_DAY,
  pickChallenge,
  rateChallenge,
  ratingCounts,
  reveal,
  setCategories,
  skipCurrent,
  skipsLeft,
  startBonus,
  streakMilestone,
  totalCompleted,
  undoComplete,
} from './game'
import type { AppState, Challenge } from './types'

const mk = (id: string, category: string): Challenge => ({
  id, category, title: id, how: '', why: '', minutes: 5, difficulty: 1,
})
const all = [mk('a1', 'a'), mk('a2', 'a'), mk('a3', 'a'), mk('b1', 'b'), mk('b2', 'b'), mk('b3', 'b'), mk('b4', 'b')]
const T = '2026-12-08'
const fresh = () => emptyState(['a', 'b'])

function doneOn(state: AppState, date: string): AppState {
  return completeCurrent(ensureToday(state, date, all), date)
}

describe('dates', () => {
  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })
})

describe('daily challenge', () => {
  it('picks one challenge for today and keeps it', () => {
    const s = ensureToday(fresh(), T, all)
    const id = s.days[T].currentId
    expect(id).toBeTruthy()
    expect(ensureToday(s, T, all).days[T].currentId).toBe(id)
  })

  it('only picks from enabled categories', () => {
    const s = ensureToday(emptyState(['b']), T, all)
    expect(s.days[T].currentId!.startsWith('b')).toBe(true)
  })

  it('done adds to total and clears current', () => {
    const s = doneOn(fresh(), T)
    expect(totalCompleted(s)).toBe(1)
    expect(s.days[T].currentId).toBeNull()
  })

  it('undo puts the challenge back', () => {
    const s0 = ensureToday(fresh(), T, all)
    const id = s0.days[T].currentId
    const s = undoComplete(completeCurrent(s0, T), T)
    expect(s.days[T].currentId).toBe(id)
    expect(totalCompleted(s)).toBe(0)
  })

  it('bonus picks a different challenge', () => {
    const s = startBonus(doneOn(fresh(), T), T, all)
    expect(s.days[T].currentId).not.toBe(s.days[T].completed[0])
  })

  it('skip swaps the challenge and is limited per day', () => {
    let s = ensureToday(fresh(), T, all)
    const seen = new Set([s.days[T].currentId])
    for (let i = 0; i < MAX_SKIPS_PER_DAY; i++) {
      s = skipCurrent(s, T, all)
      expect(seen.has(s.days[T].currentId)).toBe(false)
      seen.add(s.days[T].currentId)
    }
    expect(skipsLeft(s, T)).toBe(0)
    expect(skipCurrent(s, T, all)).toBe(s)
  })

  it('avoids repeating completed challenges', () => {
    let s = fresh()
    for (let i = 0; i < all.length; i++) s = doneOn(s, addDays(T, i))
    const ids = Object.values(s.days).flatMap((d) => d.completed)
    expect(new Set(ids).size).toBe(all.length)
  })

  it('still finds something when everything has been done', () => {
    let s = fresh()
    for (let i = 0; i < all.length + 3; i++) s = doneOn(s, addDays(T, i))
    expect(totalCompleted(s)).toBe(all.length + 3)
  })

  it('swaps the challenge when its category is turned off', () => {
    let s = ensureToday(emptyState(['a']), T, all)
    s = setCategories(s, T, ['b'], all)
    expect(s.days[T].currentId!.startsWith('b')).toBe(true)
    expect(s.days[T].skipped).toEqual([])
  })

  it('returns null only when nothing is left today', () => {
    const s: AppState = { ...fresh(), days: { [T]: { date: T, currentId: null, completed: all.map((c) => c.id), skipped: [] } } }
    expect(pickChallenge(s, T, all)).toBeNull()
  })
})

describe('streaks', () => {
  it('counts consecutive days and survives until today is done', () => {
    let s = fresh()
    s = doneOn(s, addDays(T, -2))
    s = doneOn(s, addDays(T, -1))
    s = ensureToday(s, T, all)
    expect(currentStreak(s, T)).toBe(2)
    s = completeCurrent(s, T)
    expect(currentStreak(s, T)).toBe(3)
  })

  it('a skip-only day does not count but skipping does not reset a done day', () => {
    let s = doneOn(fresh(), addDays(T, -1))
    s = skipCurrent(ensureToday(s, T, all), T, all)
    expect(currentStreak(s, T)).toBe(1)
    expect(currentStreak(s, addDays(T, 1))).toBe(0)
  })

  it('a missed day breaks the streak; best streak remembers', () => {
    let s = fresh()
    for (const d of [-5, -4, -3, -1]) s = doneOn(s, addDays(T, d))
    expect(currentStreak(s, T)).toBe(1)
    expect(bestStreak(s)).toBe(3)
  })
})

describe('reveal and milestones', () => {
  it('reveals once', () => {
    const s = reveal(ensureToday(fresh(), T, all), T)
    expect(s.days[T].revealed).toBe(true)
    expect(reveal(s, T)).toBe(s)
  })
  it('has milestones at 3 and 7 but not 4', () => {
    expect(streakMilestone(3)).toBeTruthy()
    expect(streakMilestone(7)).toBeTruthy()
    expect(streakMilestone(4)).toBeNull()
  })
})

describe('ratings', () => {
  it('toggles a rating and counts them', () => {
    let s = rateChallenge(fresh(), 'a1', 'up')
    s = rateChallenge(s, 'a2', 'down')
    expect(ratingCounts(s)).toEqual({ up: 1, down: 1 })
    s = rateChallenge(s, 'a1', 'up')
    expect(s.ratings?.a1).toBeUndefined()
    s = rateChallenge(s, 'a2', 'up')
    expect(s.ratings?.a2).toBe('up')
  })

  it('never picks a thumbs-down challenge while others are left', () => {
    let s: AppState = { ...fresh(), enabledCategories: ['a'] }
    s = rateChallenge(rateChallenge(s, 'a1', 'down'), 'a2', 'down')
    for (let i = 0; i < 20; i++) expect(pickChallenge(s, T, all, () => i / 20)).toBe('a3')
  })

  it('falls back to a thumbs-down challenge when nothing else is left', () => {
    let s: AppState = { ...fresh(), enabledCategories: ['a'] }
    for (const id of ['a1', 'a2', 'a3', 'b1', 'b2', 'b3', 'b4']) s = rateChallenge(s, id, 'down')
    expect(pickChallenge(s, T, all, () => 0)).not.toBeNull()
  })
})
