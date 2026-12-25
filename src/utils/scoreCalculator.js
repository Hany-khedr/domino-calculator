export const TARGET_SCORE = 151

export function createTeamScore() {
  return {
    scoreBeforeDeductions: 0,
    pendingDeductions: 0,
  }
}

export function createInitialGame(teamAName = 'Team A', teamBName = 'Team B') {
  return {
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

export function isGameFinished(teamAScore, teamBScore) {
  return teamAScore.scoreBeforeDeductions >= TARGET_SCORE
    || teamBScore.scoreBeforeDeductions >= TARGET_SCORE
}
