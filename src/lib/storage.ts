import type { GameState } from '../types/game'

export const STORAGE_KEY = 'wh40k-11e-turn-companion-v1'

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as GameState
    if (parsed.version !== 1 || !parsed.stage) return null
    return {
      ...parsed,
      units: (parsed.units ?? []).map((unit) => ({
        ...unit,
        weaponsUsedThisPhase: unit.weaponsUsedThisPhase ?? [],
      })),
    }
  } catch {
    return null
  }
}

export function saveGame(state: GameState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function clearGame(): void {
  localStorage.removeItem(STORAGE_KEY)
}
