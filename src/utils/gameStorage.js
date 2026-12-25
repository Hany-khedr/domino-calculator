export const GAME_STORAGE_KEY = 'bessa-calculator.active-game.v1'

function isTeamScore(value) {
  return value
    && Number.isInteger(value.scoreBeforeDeductions)
    && value.scoreBeforeDeductions >= 0
    && Number.isInteger(value.pendingDeductions)
    && value.pendingDeductions >= 0
}

function isRound(value) {
  return value
    && Number.isInteger(value.roundNumber)
    && value.roundNumber > 0
    && Number.isFinite(value.teamAScore)
    && value.teamAScore >= 0
    && Number.isFinite(value.teamBScore)
    && value.teamBScore >= 0
    && (value.winner === 'A' || value.winner === 'B')
}

export function validateStoredGame(value) {
  return value
    && typeof value.teamAName === 'string'
    && typeof value.teamBName === 'string'
    && isTeamScore(value.teamAScore)
    && isTeamScore(value.teamBScore)
    && Array.isArray(value.rounds)
    && value.rounds.every(isRound)
    && Number.isInteger(value.roundNumber)
    && value.roundNumber > 0
    && (value.status === 'active' || value.status === 'finished')
}

export function loadStoredGame(storage = globalThis.localStorage) {
  try {
    const stored = storage?.getItem(GAME_STORAGE_KEY)
    if (!stored) return null

    const game = JSON.parse(stored)
    return validateStoredGame(game) ? game : null
  } catch {
    return null
  }
}

export function saveStoredGame(game, storage = globalThis.localStorage) {
  try {
    storage?.setItem(GAME_STORAGE_KEY, JSON.stringify(game))
    return true
  } catch {
    return false
  }
}

export function clearStoredGame(storage = globalThis.localStorage) {
  try {
    storage?.removeItem(GAME_STORAGE_KEY)
    return true
  } catch {
    return false
  }
}
