import { categories, challenges, getCategory, getChallenge } from '../lib/data'
import { prettyDate } from '../lib/dates'
import {
  bestStreak,
  completedByCategory,
  currentStreak,
  ratingCounts,
  totalCompleted,
} from '../lib/game'
import type { AppState, Rating } from '../lib/types'
import { RateButtons } from './RateButtons'

interface Props {
  state: AppState
  today: string
  onRate: (id: string, rating: Rating) => void
}

export function HistoryView({ state, today, onRate }: Props) {
  const days = Object.values(state.days)
    .filter((d) => d.completed.length > 0 || d.skipped.length > 0)
    .sort((a, b) => b.date.localeCompare(a.date))
  const byCat = completedByCategory(state, challenges)
  const total = totalCompleted(state)
  const rated = ratingCounts(state)
  const ratings = state.ratings ?? {}

  return (
    <section className="history">
      <div className="panel">
        <h2>Your progress</h2>
        <div className="summary">
          <div>
            <strong>{total}</strong> done
          </div>
          <div>
            <strong>{currentStreak(state, today)}</strong> current streak
          </div>
          <div>
            <strong>{bestStreak(state)}</strong> best streak
          </div>
        </div>
        <ul className="cat-bars">
          {categories.map((c) => {
            const n = byCat[c.id] ?? 0
            const pct = total ? Math.round((n / total) * 100) : 0
            return (
              <li key={c.id}>
                <span className="cat-name">
                  {c.emoji} {c.name}
                </span>
                <span className="bar">
                  <span className={`fill cat-${c.id}`} style={{ width: `${pct}%` }} />
                </span>
                <span className="count">{n}</span>
              </li>
            )
          })}
        </ul>
        {rated.up + rated.down > 0 && (
          <p className="rate-summary">
            👍 {rated.up} liked · 👎 {rated.down} you won't see again
          </p>
        )}
      </div>

      {days.length === 0 ? (
        <p className="empty">Nothing here yet. Finish today's challenge and it'll show up here.</p>
      ) : (
        <ol className="day-list">
          {days.map((d) => (
            <li key={d.date} className="day">
              <h3>{d.date === today ? 'Today' : prettyDate(d.date)}</h3>
              <ul>
                {d.completed.map((id) => {
                  const ch = getChallenge(id)
                  return (
                    <li key={id} className="entry done">
                      <span className="entry-title">
                        <span aria-hidden>{getCategory(ch?.category ?? '')?.emoji ?? '✅'}</span>{' '}
                        {ch?.title ?? 'Removed challenge'}
                      </span>
                      {ch && <RateButtons rating={ratings[id]} onRate={(r) => onRate(id, r)} />}
                    </li>
                  )
                })}
                {d.skipped.map((id) => (
                  <li key={id} className="entry skipped">
                    <span className="entry-title">
                      <span aria-hidden>⏭</span> {getChallenge(id)?.title ?? 'Removed challenge'}
                    </span>
                    {getChallenge(id) && (
                      <RateButtons rating={ratings[id]} onRate={(r) => onRate(id, r)} />
                    )}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
