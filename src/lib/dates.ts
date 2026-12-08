/** Local calendar date as YYYY-MM-DD. */
export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** The date key `n` days after `key` (use a negative n for days before). */
export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split('-').map(Number)
  // Noon avoids daylight-saving edge cases.
  return dateKey(new Date(y, m - 1, d + n, 12))
}

export function prettyDate(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d, 12).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}
