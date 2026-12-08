export interface Category {
  id: string
  name: string
  emoji: string
  blurb: string
}

export interface Challenge {
  id: string
  category: string
  title: string
  how: string
  why: string
  minutes: number
  difficulty: number
}

/** What happened on one calendar day (local time). */
export interface DayRecord {
  date: string
  /** The challenge currently offered for this day, or null once all are done for the day. */
  currentId: string | null
  /** Challenges finished this day, in order. */
  completed: string[]
  /** Challenges skipped this day, in order. */
  skipped: string[]
  /** Whether the first challenge of the day has been revealed (tap-to-reveal). */
  revealed?: boolean
}

/** How you rated a challenge: a good one, or one you'd rather not see again. */
export type Rating = 'up' | 'down'

export interface AppState {
  version: 1
  days: Record<string, DayRecord>
  enabledCategories: string[]
  /** Your rating per challenge id. Optional so older saved data still loads. */
  ratings?: Record<string, Rating>
}
