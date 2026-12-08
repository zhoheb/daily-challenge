import raw from '../data/challenges.json'
import type { Category, Challenge } from './types'

export const categories: Category[] = raw.categories
export const challenges: Challenge[] = raw.challenges

const byId = new Map(challenges.map((c) => [c.id, c]))
const catById = new Map(categories.map((c) => [c.id, c]))

export function getChallenge(id: string): Challenge | undefined {
  return byId.get(id)
}

export function getCategory(id: string): Category | undefined {
  return catById.get(id)
}
