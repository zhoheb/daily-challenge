import { useEffect, useState, type CSSProperties } from 'react'

const COLORS = ['#ff7a59', '#ffc93c', '#4ecdc4', '#6c5ce7', '#ff6b9d', '#2ecc71']

function makePieces() {
  return Array.from({ length: 60 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    color: COLORS[i % COLORS.length],
    delay: Math.random() * 0.3,
    drift: (Math.random() - 0.5) * 200,
    rotate: Math.random() * 720,
  }))
}

/** A short burst of CSS confetti. Remount (change its key) to fire again. */
export function Confetti() {
  const [pieces] = useState(makePieces)
  const [visible, setVisible] = useState(
    () => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 2200)
    return () => clearTimeout(t)
  }, [])

  if (!visible) return null
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p) => (
        <span
          key={p.id}
          style={
            {
              left: `${p.left}%`,
              background: p.color,
              animationDelay: `${p.delay}s`,
              '--drift': `${p.drift}px`,
              '--rotate': `${p.rotate}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
