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

function validateRegularRound(value, playerIds) {
  return value
    && Number.isInteger(value.roundNumber)
    && value.roundNumber > 0
    && typeof value.winnerId === 'string'
    && playerIds.includes(value.winnerId)
    && Number.isFinite(value.roundScore)
    && value.roundScore >= 0
    && value.playerScores
    && value.cumulativeScores
}

export function validateStoredGame(value) {
  if (value?.mode === 'regular') {
    const playerIds = Array.isArray(value.players)
      ? value.players.map((player) => player.id)
      : []

    return value
      && Array.isArray(value.players)
      && value.players.length >= 2
      && value.players.length <= 4
      && value.players.every((player) => typeof player.id === 'string'
        && typeof player.name === 'string'
        && player.name.trim().length > 0
        && Number.isFinite(player.totalScore)
        && player.totalScore >= 0)
      && Number.isFinite(value.targetScore)
      && value.targetScore > 0
      && Array.isArray(value.rounds)
      && value.rounds.every((round) => validateRegularRound(round, playerIds))
      && Number.isInteger(value.roundNumber)
      && value.roundNumber > 0
      && (value.status === 'active' || value.status === 'finished')
  }

  return value
    && (value.mode === undefined || value.mode === 'bessa')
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
