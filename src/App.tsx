import { useCallback, useEffect, useState } from 'react'
import { categories, challenges } from './lib/data'
import { dateKey, prettyDate } from './lib/dates'
import {
  completeCurrent,
  ensureToday,
  rateChallenge,
  reveal,
  setCategories,
  skipCurrent,
  startBonus,
  undoComplete,
} from './lib/game'
import { loadState, saveState } from './lib/storage'
import type { AppState, Rating } from './lib/types'
import { TodayView } from './components/TodayView'
import { HistoryView } from './components/HistoryView'
import { CategoriesView } from './components/CategoriesView'

type Tab = 'today' | 'history' | 'categories'

const allCategoryIds = categories.map((c) => c.id)

export default function App() {
  const [today, setToday] = useState(dateKey)
  const [tab, setTab] = useState<Tab>('today')
  const [state, setState] = useState<AppState>(() =>
    ensureToday(loadState(allCategoryIds), dateKey(), challenges),
  )

  // Notice a new day (app left open overnight) and set up its challenge.
  useEffect(() => {
    const check = () => {
      const now = dateKey()
      setToday(now)
      setState((s) => ensureToday(s, now, challenges))
    }
    const timer = setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [])

  useEffect(() => saveState(state), [state])

  const update = useCallback((fn: (s: AppState) => AppState) => setState(fn), [])
  const rate = (id: string, rating: Rating) => update((s) => rateChallenge(s, id, rating))

  return (
    <div className="app">
      <header className="app-header">
        <h1>
          <span className="logo" aria-hidden>
            ⚡
          </span>{' '}
          Daily Challenge
        </h1>
        <p className="greeting">
          {greeting()} · {prettyDate(today)}
        </p>
      </header>

      <main>
        {tab === 'today' && (
          <TodayView
            state={state}
            today={today}
            onDone={() => update((s) => completeCurrent(s, today))}
            onSkip={() => update((s) => skipCurrent(s, today, challenges))}
            onBonus={() => update((s) => startBonus(s, today, challenges))}
            onUndo={() => update((s) => undoComplete(s, today))}
            onReveal={() => update((s) => reveal(s, today))}
            onRate={rate}
          />
        )}
        {tab === 'history' && <HistoryView state={state} today={today} onRate={rate} />}
        {tab === 'categories' && (
          <CategoriesView
            enabled={state.enabledCategories}
            onChange={(ids) => update((s) => setCategories(s, today, ids, challenges))}
          />
        )}
      </main>

      <nav className="tabs" aria-label="Sections">
        <TabButton id="today" label="Today" icon="⚡" tab={tab} setTab={setTab} />
        <TabButton id="history" label="History" icon="📅" tab={tab} setTab={setTab} />
        <TabButton id="categories" label="Categories" icon="🎯" tab={tab} setTab={setTab} />
      </nav>
    </div>
  )
}

function greeting(): string {
  const h = new Date().getHours()
  if (h < 5) return 'Up late'
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

function TabButton(props: {
  id: Tab
  label: string
  icon: string
  tab: Tab
  setTab: (t: Tab) => void
}) {
  const active = props.tab === props.id
  return (
    <button
      className={`tab ${active ? 'active' : ''}`}
      aria-current={active ? 'page' : undefined}
      onClick={() => props.setTab(props.id)}
    >
      <span aria-hidden>{props.icon}</span>
      {props.label}
    </button>
  )
}
