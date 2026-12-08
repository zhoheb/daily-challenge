import type { Rating } from '../lib/types'

interface Props {
  rating?: Rating
  onRate: (rating: Rating) => void
  /** Show the "Good challenge?" prompt and thank-you line (the big version). */
  prompt?: boolean
}

/** Thumbs up / thumbs down for one challenge. Tap again to clear. */
export function RateButtons({ rating, onRate, prompt }: Props) {
  return (
    <div className={`rate ${prompt ? 'rate-big' : ''}`}>
      {prompt && (
        <span className="rate-q">
          {rating === 'up'
            ? 'Glad you liked it!'
            : rating === 'down'
              ? "Got it, you won't see that one again."
              : 'Was this a good challenge?'}
        </span>
      )}
      <span className="rate-btns">
        <button
          className={`rate-btn ${rating === 'up' ? 'on up' : ''}`}
          aria-pressed={rating === 'up'}
          aria-label="Good challenge"
          title="Good challenge"
          onClick={() => onRate('up')}
        >
          👍
        </button>
        <button
          className={`rate-btn ${rating === 'down' ? 'on down' : ''}`}
          aria-pressed={rating === 'down'}
          aria-label="Not a good challenge"
          title="Not for me"
          onClick={() => onRate('down')}
        >
          👎
        </button>
      </span>
    </div>
  )
}
