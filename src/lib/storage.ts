import { emptyState } from './game'
import type { AppState } from './types'

const KEY = 'daily-challenge/state'

export function loadState(categoryIds: string[]): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyState(categoryIds)
    const parsed = JSON.parse(raw) as AppState
    if (parsed?.version !== 1 || typeof parsed.days !== 'object') return emptyState(categoryIds)
    // Keep only categories that still exist; fall back to all if none are left.
    const known = parsed.enabledCategories?.filter((c) => categoryIds.includes(c)) ?? []
    return { ...parsed, enabledCategories: known.length ? known : [...categoryIds] }
  } catch {
    return emptyState(categoryIds)
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage full or blocked (private mode): the app still works for this visit.
  }
}
