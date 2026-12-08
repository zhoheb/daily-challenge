import { useState } from 'react'
import { getCategory, getChallenge } from '../lib/data'
import {
  currentStreak,
  MAX_SKIPS_PER_DAY,
  skipsLeft,
  streakMilestone,
  totalCompleted,
} from '../lib/game'
import type { AppState, Challenge, Rating } from '../lib/types'
import { Confetti } from './Confetti'
import { RateButtons } from './RateButtons'

interface Props {
  state: AppState
  today: string
  onDone: () => void
  onSkip: () => void
  onBonus: () => void
  onUndo: () => void
  onReveal: () => void
  onRate: (id: string, rating: Rating) => void
}

export function TodayView({
  state,
  today,
  onDone,
  onSkip,
  onBonus,
  onUndo,
  onReveal,
  onRate,
}: Props) {
  const day = state.days[today]
  const current = day?.currentId ? getChallenge(day.currentId) : undefined
  const doneToday = day?.completed.length ?? 0
  const streak = currentStreak(state, today)
  const total = totalCompleted(state)
  const left = skipsLeft(state, today)
  const [celebrate, setCelebrate] = useState(0)

  const handleDone = () => {
    setCelebrate((n) => n + 1)
    onDone()
  }

  return (
    <section className="today">
      <div className="stats">
        <Stat
          value={streak}
          label="day streak"
          icon="🔥"
          hot={doneToday > 0 && streak > 0}
        />
        <Stat value={total} label="total done" icon="🏆" />
        <Stat value={doneToday} label="today" icon="✅" />
      </div>

      {current && !day?.revealed && doneToday === 0 ? (
        <MysteryCard challenge={current} onReveal={onReveal} />
      ) : current ? (
        <>
          {doneToday > 0 && <p className="bonus-tag">Bonus round! #{doneToday + 1} today</p>}
          <ChallengeCard challenge={current} key={current.id} />
          <div className="actions">
            <button className="btn primary" onClick={handleDone}>
              I did it!
            </button>
            <button
              className="btn ghost"
              onClick={onSkip}
              disabled={left === 0}
              title={left === 0 ? 'No skips left today' : undefined}
            >
              Skip ({left}/{MAX_SKIPS_PER_DAY} left)
            </button>
          </div>
          {doneToday === 0 && streak > 0 && (
            <p className="hint">Finish one today to keep your {streak}-day streak going.</p>
          )}
        </>
      ) : (
        <DoneCard
          lastId={day?.completed.at(-1)}
          doneToday={doneToday}
          streak={streak}
          onBonus={onBonus}
          onUndo={onUndo}
          rating={day?.completed.length ? state.ratings?.[day.completed.at(-1)!] : undefined}
          onRate={onRate}
        />
      )}

      {celebrate > 0 && <Confetti key={celebrate} />}
    </section>
  )
}

function MysteryCard({ challenge, onReveal }: { challenge: Challenge; onReveal: () => void }) {
  const cat = getCategory(challenge.category)
  return (
    <button className={`card mystery cat-${challenge.category}`} onClick={onReveal}>
      <span className="mystery-emoji" aria-hidden>
        🎁
      </span>
      <span className="mystery-title">Today's challenge is ready</span>
      <span className="mystery-hint">
        Hint: it's a {cat?.emoji} {cat?.name} one, about {challenge.minutes} minutes.
      </span>
      <span className="btn primary as-span">Tap to reveal</span>
    </button>
  )
}

function Stat(props: { value: number; label: string; icon: string; hot?: boolean }) {
  return (
    <div className={`stat ${props.hot ? 'hot' : ''}`}>
      <span className="stat-icon" aria-hidden>
        {props.icon}
      </span>
      <span className="stat-value">{props.value}</span>
      <span className="stat-label">{props.label}</span>
    </div>
  )
}

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const cat = getCategory(challenge.category)
  return (
    <article className={`card cat-${challenge.category}`}>
      <div className="card-top">
        <span className="chip">
          {cat?.emoji} {cat?.name}
        </span>
        <span className="minutes">⏱ {challenge.minutes} min</span>
      </div>
      <h2>{challenge.title}</h2>
      <p className="how">{challenge.how}</p>
      <div className="why">
        <strong>Why it's cool</strong>
        <p>{challenge.why}</p>
      </div>
    </article>
  )
}

function DoneCard(props: {
  lastId?: string
  doneToday: number
  streak: number
  onBonus: () => void
  onUndo: () => void
  rating?: Rating
  onRate: (id: string, rating: Rating) => void
}) {
  const last = props.lastId ? getChallenge(props.lastId) : undefined
  const milestone = props.doneToday === 1 ? streakMilestone(props.streak) : null
  return (
    <article className="card done-card">
      <div className="big-emoji" aria-hidden>
        🎉
      </div>
      <h2>{props.doneToday > 1 ? `${props.doneToday} done today!` : 'Done for today!'}</h2>
      {milestone && <p className="milestone">🔥 {milestone}</p>}
      {last && <p className="how">You finished “{last.title}”.</p>}
      {last && <RateButtons prompt rating={props.rating} onRate={(r) => props.onRate(last.id, r)} />}
      <p className="how">
        {props.streak > 1
          ? `That's ${props.streak} days in a row. Come back tomorrow for a new one.`
          : 'Come back tomorrow to start a streak.'}
      </p>
      <div className="actions">
        <button className="btn primary" onClick={props.onBonus}>
          Give me a bonus challenge
        </button>
        <button className="btn link" onClick={props.onUndo}>
          Oops, undo
        </button>
      </div>
    </article>
  )
}
