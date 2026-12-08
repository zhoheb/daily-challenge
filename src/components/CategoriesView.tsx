import { categories, challenges } from '../lib/data'

interface Props {
  enabled: string[]
  onChange: (ids: string[]) => void
}

export function CategoriesView({ enabled, onChange }: Props) {
  const toggle = (id: string) => {
    const on = enabled.includes(id)
    // Keep at least one category on.
    if (on && enabled.length === 1) return
    onChange(on ? enabled.filter((c) => c !== id) : [...enabled, id])
  }

  return (
    <section className="categories">
      <p className="intro">Pick what kinds of challenges you want. Keep at least one on.</p>
      <ul className="cat-grid">
        {categories.map((c) => {
          const on = enabled.includes(c.id)
          const count = challenges.filter((ch) => ch.category === c.id).length
          return (
            <li key={c.id}>
              <button
                className={`cat-toggle cat-${c.id} ${on ? 'on' : ''}`}
                aria-pressed={on}
                onClick={() => toggle(c.id)}
              >
                <span className="cat-emoji" aria-hidden>
                  {c.emoji}
                </span>
                <span className="cat-title">{c.name}</span>
                <span className="cat-blurb">{c.blurb}</span>
                <span className="cat-count">{count} challenges</span>
                <span className="check" aria-hidden>
                  {on ? '✓' : ''}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
