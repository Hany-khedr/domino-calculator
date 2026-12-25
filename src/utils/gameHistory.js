export const GAME_HISTORY_KEY = 'bessa-calculator.game-history.v1'

export function loadGameHistory(storage = globalThis.sessionStorage) {
  try {
    const stored = storage?.getItem(GAME_HISTORY_KEY)
    const history = stored ? JSON.parse(stored) : []
    return Array.isArray(history) ? history : []
  } catch {
    return []
  }
}

export function saveGameHistory(history, storage = globalThis.sessionStorage) {
  try {
    storage?.setItem(GAME_HISTORY_KEY, JSON.stringify(history))
    return true
  } catch {
    return false
  }
}

export function archiveFinishedGame(game, storage = globalThis.sessionStorage) {
  if (!game || game.status !== 'finished') return null

  const endedAt = Number.isFinite(game.endedAt) ? game.endedAt : Date.now()
  const createdAt = Number.isFinite(game.createdAt) ? game.createdAt : endedAt

  let players
  let finalScores
  let winner

  if (game.mode === 'regular') {
    players = game.players.map((player) => player.name)
    finalScores = game.players.map((player) => player.totalScore)

    if (game.manualEnd) {
      const leaders = [...game.players].sort((a, b) => b.totalScore - a.totalScore)
      winner = leaders.length > 1 && leaders[0].totalScore === leaders[1].totalScore
        ? 'Tie'
        : leaders[0]?.name ?? '—'
    } else {
      winner = game.players.find((player) => player.totalScore >= game.targetScore)?.name ?? '—'
    }
  } else {
    players = [game.teamAName, game.teamBName]
    finalScores = [
      game.teamAScore.scoreBeforeDeductions,
      game.teamBScore.scoreBeforeDeductions,
    ]

    if (game.manualEnd) {
      winner = finalScores[0] === finalScores[1]
        ? 'Tie'
        : finalScores[0] > finalScores[1]
          ? game.teamBName
          : game.teamAName
    } else {
      winner = game.teamAScore.scoreBeforeDeductions >= 151
        ? game.teamBName
        : game.teamAName
    }
  }

  const entry = {
    id: `${game.mode}-${createdAt}`,
    mode: game.mode === 'regular' ? 'Regular' : 'Bessa',
    players,
    finalScores,
    winner,
    roundCount: game.rounds.length,
    createdAt,
    endedAt,
    manualEnd: Boolean(game.manualEnd),
  }

  const history = loadGameHistory(storage)
  const withoutDuplicate = history.filter((item) => item.id !== entry.id)
  saveGameHistory([entry, ...withoutDuplicate], storage)
  return entry
}

export function formatGameDuration(createdAt, endedAt) {
  if (!Number.isFinite(createdAt) || !Number.isFinite(endedAt) || endedAt < createdAt) return '—'

  const totalSeconds = Math.max(0, Math.floor((endedAt - createdAt) / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) return `${hours}h ${minutes}m`
  if (minutes > 0) return `${minutes}m ${seconds}s`
  return `${seconds}s`
}

export function formatGameTime(timestamp) {
  if (!Number.isFinite(timestamp)) return '—'
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(timestamp))
}
