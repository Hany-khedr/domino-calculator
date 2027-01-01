export const TARGET_SCORE = 151
export const LOSING_WARNING_MARGIN = 20

export function createTeamScore() {
  return {
    scoreBeforeDeductions: 0,
    pendingDeductions: 0,
  }
}

export function createInitialGame(teamAName = 'Team A', teamBName = 'Team B') {
  return {
    mode: 'bessa',
    createdAt: Date.now(),
    teamAName,
    teamBName,
    teamAScore: createTeamScore(),
    teamBScore: createTeamScore(),
    rounds: [],
    roundNumber: 1,
    status: 'active',
  }
}

export function applyTeamRound(teamScore, rawScore, wonRound) {
  if (!Number.isFinite(rawScore) || rawScore < 0) {
    throw new Error('Raw round score must be a non-negative number.')
  }

  const next = {
    scoreBeforeDeductions: teamScore.scoreBeforeDeductions + rawScore,
    pendingDeductions: teamScore.pendingDeductions,
  }

  if (wonRound) {
    next.pendingDeductions += 1
  }

  while (next.scoreBeforeDeductions >= 25 && next.pendingDeductions > 0) {
    next.scoreBeforeDeductions -= 25
    next.pendingDeductions -= 1
  }

  next.scoreBeforeDeductions = Math.max(0, next.scoreBeforeDeductions)
  return next
}

export function updateLastBessaRound(game, teamAScore, teamBScore, winner) {
  if (!game || game.mode !== 'bessa' || game.status !== 'active') {
    throw new Error('The game is not active.')
  }
  if (!game.rounds?.length) {
    throw new Error('There is no round to edit.')
  }

  const teamANumeric = Number(teamAScore)
  const teamBNumeric = Number(teamBScore)
  if (!Number.isFinite(teamANumeric) || !Number.isFinite(teamBNumeric)
    || teamANumeric < 0 || teamBNumeric < 0
    || (winner !== 'A' && winner !== 'B')) {
    throw new Error('A valid round score and winner are required.')
  }

  const baseGame = createInitialGame(game.teamAName, game.teamBName)
  baseGame.createdAt = game.createdAt
  let replayed = baseGame

  for (let index = 0; index < game.rounds.length; index += 1) {
    const round = game.rounds[index]
    const isLastRound = index === game.rounds.length - 1
    replayed = calculateNextRoundResult(
      replayed,
      isLastRound ? teamANumeric : round.teamAScore,
      isLastRound ? teamBNumeric : round.teamBScore,
      isLastRound ? winner : round.winner,
    ).game
  }

  if (replayed.status === 'active') {
    delete replayed.endedAt
    delete replayed.manualEnd
  }

  return replayed
}

export function calculateNextRoundResult(game, teamAScore, teamBScore, winner) {
  if (!game || game.status !== 'active') {
    throw new Error('The game is not active.')
  }

  if (winner !== 'A' && winner !== 'B') {
    throw new Error('A round winner must be selected.')
  }

  const teamANext = applyTeamRound(game.teamAScore, teamAScore, winner === 'A')
  const teamBNext = applyTeamRound(game.teamBScore, teamBScore, winner === 'B')
  const loser = teamANext.scoreBeforeDeductions >= TARGET_SCORE
    ? 'A'
    : teamBNext.scoreBeforeDeductions >= TARGET_SCORE
      ? 'B'
      : null

  const round = {
    roundNumber: game.roundNumber,
    teamAScore: teamAScore,
    teamBScore: teamBScore,
    winner,
    teamAAppliedScoreAdjustment: winner === 'A' ? teamAScore - 25 : teamAScore,
    teamBAppliedScoreAdjustment: winner === 'B' ? teamBScore - 25 : teamBScore,
    teamACumulativeScoreAfterRound: { ...teamANext },
    teamBCumulativeScoreAfterRound: { ...teamBNext },
  }

  return {
    game: {
      ...game,
      teamAScore: teamANext,
      teamBScore: teamBNext,
      rounds: [...game.rounds, round],
      roundNumber: game.roundNumber + 1,
      status: loser ? 'finished' : 'active',
      endedAt: loser ? Date.now() : undefined,
    },
    round,
    loser,
    winner: loser === 'A' ? 'B' : loser === 'B' ? 'A' : null,
  }
}

export function formatScore(teamScore) {
  return `${teamScore.scoreBeforeDeductions}${'X'.repeat(teamScore.pendingDeductions)}`
}

export function calculateProgress(teamScore) {
  return Math.min(100, Math.round((teamScore.scoreBeforeDeductions / TARGET_SCORE) * 100))
}

export function getBessaLosingWarningPoints(teamScore) {
  const pointsRemaining = TARGET_SCORE - teamScore.scoreBeforeDeductions
  return pointsRemaining > 0 && pointsRemaining <= LOSING_WARNING_MARGIN
    ? pointsRemaining
    : null
}

export function isGameFinished(teamAScore, teamBScore) {
  return teamAScore.scoreBeforeDeductions >= TARGET_SCORE
    || teamBScore.scoreBeforeDeductions >= TARGET_SCORE
}

export function createRegularPlayer(id, name) {
  return {
    id,
    name,
    totalScore: 0,
  }
}

export function createRegularInitialGame(playerNames, targetScore) {
  if (!Array.isArray(playerNames) || playerNames.length < 2 || playerNames.length > 4) {
    throw new Error('Regular mode requires 2 to 4 players.')
  }

  const trimmedNames = playerNames.map((name) => String(name).trim())
  if (trimmedNames.some((name) => !name)) {
    throw new Error('Every player name is required.')
  }

  if (!Number.isFinite(Number(targetScore)) || Number(targetScore) <= 0) {
    throw new Error('Target score must be a positive number.')
  }

  return {
    mode: 'regular',
    createdAt: Date.now(),
    players: trimmedNames.map((name, index) => createRegularPlayer(`player-${index + 1}`, name)),
    targetScore: Number(targetScore),
    rounds: [],
    roundNumber: 1,
    status: 'active',
  }
}

export function updateLastRegularRound(game, winnerId, roundScore) {
  if (!game || game.mode !== 'regular' || game.status !== 'active') {
    throw new Error('The Regular game is not active.')
  }
  if (!game.rounds?.length) {
    throw new Error('There is no round to edit.')
  }

  const numericScore = Number(roundScore)
  if (!Number.isFinite(numericScore) || numericScore < 0) {
    throw new Error('Round score must be a valid non-negative number.')
  }

  const baseGame = createRegularInitialGame(
    game.players.map((player) => player.name),
    game.targetScore,
  )
  baseGame.createdAt = game.createdAt
  let replayed = baseGame

  for (let index = 0; index < game.rounds.length; index += 1) {
    const round = game.rounds[index]
    const isLastRound = index === game.rounds.length - 1
    replayed = calculateRegularRound(
      replayed,
      isLastRound ? winnerId : round.winnerId,
      isLastRound ? numericScore : round.roundScore,
    ).game
  }

  if (replayed.status === 'active') {
    delete replayed.endedAt
    delete replayed.manualEnd
  }

  return replayed
}

export function calculateRegularRound(game, winnerId, roundScore) {
  if (!game || game.mode !== 'regular' || game.status !== 'active') {
    throw new Error('The Regular game is not active.')
  }

  const numericScore = Number(roundScore)
  if (!Number.isFinite(numericScore) || numericScore < 0) {
    throw new Error('Round score must be a valid non-negative number.')
  }

  const winner = game.players.find((player) => player.id === winnerId)
  if (!winner) {
    throw new Error('A registered player must be selected as the winner.')
  }

  const players = game.players.map((player) =>
    player.id === winnerId
      ? { ...player, totalScore: player.totalScore + numericScore }
      : { ...player },
  )

  const winnerAfterRound = players.find((player) => player.id === winnerId)
  const wonGame = winnerAfterRound.totalScore >= game.targetScore

  const round = {
    roundNumber: game.roundNumber,
    winnerId,
    roundScore: numericScore,
    playerScores: Object.fromEntries(
      players.map((player) => [
        player.id,
        player.id === winnerId ? numericScore : 0,
      ]),
    ),
    cumulativeScores: Object.fromEntries(
      players.map((player) => [player.id, player.totalScore]),
    ),
  }

  return {
    game: {
      ...game,
      players,
      rounds: [...game.rounds, round],
      roundNumber: game.roundNumber + 1,
      status: wonGame ? 'finished' : 'active',
      endedAt: wonGame ? Date.now() : undefined,
    },
    round,
    winnerId: wonGame ? winnerId : null,
  }
}

export function endGameManually(game) {
  if (!game || game.status !== 'active') {
    throw new Error('The game is not active.')
  }

  return {
    ...game,
    status: 'finished',
    manualEnd: true,
    endedAt: Date.now(),
  }
}

export function isRegularGameFinished(game) {
  return Boolean(game
    && game.mode === 'regular'
    && game.players.some((player) => player.totalScore >= game.targetScore))
}
