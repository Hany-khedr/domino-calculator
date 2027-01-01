import test from 'node:test'
import assert from 'node:assert/strict'
import {
  TARGET_SCORE,
  applyTeamRound,
  calculateNextRoundResult,
  createInitialGame,
  createTeamScore,
  formatScore,
  getBessaLosingWarningPoints,
  MAX_ROUND_SCORE,
  isGameFinished,
  parseRoundScore,
  updateLastBessaRound,
} from '../src/utils/scoreCalculator.js'

test('starting a new game initializes zero scores and no rounds', () => {
  const game = createInitialGame('Falcons', 'Eagles')

  assert.deepEqual(game.teamAScore, createTeamScore())
  assert.deepEqual(game.teamBScore, createTeamScore())
  assert.deepEqual(game.rounds, [])
  assert.equal(game.roundNumber, 1)
  assert.equal(game.status, 'active')
})

test('losing team receives the full round score', () => {
  const result = applyTeamRound(createTeamScore(), 37, false)

  assert.equal(result.scoreBeforeDeductions, 37)
  assert.equal(result.pendingDeductions, 0)
})

test('Bessa round scores accept zero and the maximum whole number', () => {
  assert.equal(applyTeamRound(createTeamScore(), 0, false).scoreBeforeDeductions, 0)
  assert.equal(applyTeamRound(createTeamScore(), MAX_ROUND_SCORE, false).scoreBeforeDeductions, MAX_ROUND_SCORE)
})

test('Bessa round scores reject negatives, decimals, and values above the maximum', () => {
  const game = createInitialGame()

  for (const invalidScore of [-1, 1.5, MAX_ROUND_SCORE + 1]) {
    assert.throws(() => applyTeamRound(createTeamScore(), invalidScore, false), /whole number from 0 to 168/)
    assert.throws(() => calculateNextRoundResult(game, invalidScore, 0, 'A'), /whole numbers from 0 to 168/)
  }
})

test('round score parsing rejects blank and non-numeric inputs', () => {
  assert.equal(parseRoundScore(''), null)
  assert.equal(parseRoundScore('   '), null)
  assert.equal(parseRoundScore(null), null)
  assert.equal(parseRoundScore('not a score'), null)
  assert.equal(parseRoundScore('0'), 0)
  assert.equal(parseRoundScore('168'), 168)
})

test('winning team adds the round score before the 25-point deduction', () => {
  const previous = { scoreBeforeDeductions: 20, pendingDeductions: 0 }
  const result = applyTeamRound(previous, 15, true)

  assert.equal(result.scoreBeforeDeductions, 10)
  assert.equal(result.pendingDeductions, 0)
})

test('negative winner result displays 19X instead of -6', () => {
  const previous = { scoreBeforeDeductions: 10, pendingDeductions: 0 }
  const result = applyTeamRound(previous, 9, true)

  assert.equal(formatScore(result), '19X')
  assert.equal(result.scoreBeforeDeductions, 19)
  assert.equal(result.pendingDeductions, 1)
})

test('pending deductions are preserved between rounds', () => {
  let result = applyTeamRound(createTeamScore(), 9, true)
  result = applyTeamRound(result, 2, true)

  assert.equal(formatScore(result), '11XX')
  assert.equal(result.pendingDeductions, 2)
})

test('losing team applies existing pending deductions after adding full score', () => {
  let teamScore = applyTeamRound(createTeamScore(), 9, true)
  teamScore = applyTeamRound(teamScore, 20, false)

  assert.equal(formatScore(teamScore), '4')
  assert.equal(teamScore.pendingDeductions, 0)
})

test('team reaching 151 becomes the loser and game becomes finished', () => {
  const game = createInitialGame('Falcons', 'Eagles')
  game.teamAScore = { scoreBeforeDeductions: 140, pendingDeductions: 0 }

  const result = calculateNextRoundResult(game, 36, 20, 'A')

  assert.equal(result.loser, 'A')
  assert.equal(result.winner, 'B')
  assert.equal(result.game.status, 'finished')
  assert.equal(result.game.teamAScore.scoreBeforeDeductions, 151)
})

test('finished game rejects additional rounds', () => {
  const game = createInitialGame('Falcons', 'Eagles')
  game.status = 'finished'

  assert.throws(
    () => calculateNextRoundResult(game, 10, 10, 'A'),
    /not active/,
  )
})

test('starting a new game resets previous rounds and scores', () => {
  const oldGame = createInitialGame('Falcons', 'Eagles')
  const oldWithRound = calculateNextRoundResult(oldGame, 12, 8, 'A').game
  const reset = createInitialGame('New A', 'New B')

  assert.deepEqual(reset.teamAScore, createTeamScore())
  assert.deepEqual(reset.teamBScore, createTeamScore())
  assert.deepEqual(reset.rounds, [])
  assert.equal(reset.roundNumber, 1)
  assert.equal(oldWithRound.rounds.length, 1)
})

test('editing the last Bessa round replays totals and winner deductions', () => {
  let game = createInitialGame('Falcons', 'Eagles')
  game = calculateNextRoundResult(game, 9, 20, 'A').game
  game = calculateNextRoundResult(game, 12, 8, 'B').game

  const edited = updateLastBessaRound(game, 30, 5, 'A')

  assert.equal(edited.teamAScore.scoreBeforeDeductions, 14)
  assert.equal(edited.teamAScore.pendingDeductions, 1)
  assert.equal(edited.teamBScore.scoreBeforeDeductions, 25)
  assert.equal(edited.teamBScore.pendingDeductions, 0)
  assert.equal(edited.rounds.length, 2)
  assert.equal(edited.rounds.at(-1).winner, 'A')
  assert.equal(edited.roundNumber, 3)
  assert.equal(edited.status, 'active')
})

test('editing the last Bessa round validates and rejects inactive or empty games', () => {
  const game = createInitialGame('Falcons', 'Eagles')

  assert.throws(() => updateLastBessaRound(game, 10, 10, 'A'), /no round to edit/)
  assert.throws(() => updateLastBessaRound({ ...game, status: 'finished', rounds: [{}] }, 10, 10, 'A'), /not active/)
  const withRound = calculateNextRoundResult(game, 10, 10, 'A').game
  for (const invalidScore of [-1, 1.5, MAX_ROUND_SCORE + 1]) {
    assert.throws(() => updateLastBessaRound(withRound, invalidScore, 10, 'A'), /whole numbers from 0 to 168/)
  }
})

test('editing the last Bessa round can finish the game', () => {
  let game = createInitialGame('Falcons', 'Eagles')
  game.teamAScore = { scoreBeforeDeductions: 140, pendingDeductions: 0 }
  game.teamBScore = { scoreBeforeDeductions: 20, pendingDeductions: 0 }
  game.roundNumber = 2
  game.rounds = [{ roundNumber: 1, teamAScore: 140, teamBScore: 20, winner: 'A' }]

  const edited = updateLastBessaRound(game, 10, 151, 'A')

  assert.equal(edited.status, 'finished')
  assert.equal(edited.teamBScore.scoreBeforeDeductions, 151)
})

test('game ending check uses current numeric score', () => {
  assert.equal(isGameFinished(
    { scoreBeforeDeductions: TARGET_SCORE, pendingDeductions: 0 },
    createTeamScore(),
  ), true)
})

test('Bessa losing warning appears at 20 points remaining and gets closer to losing', () => {
  assert.equal(getBessaLosingWarningPoints({ scoreBeforeDeductions: 130 }), null)
  assert.equal(getBessaLosingWarningPoints({ scoreBeforeDeductions: 131 }), 20)
  assert.equal(getBessaLosingWarningPoints({ scoreBeforeDeductions: 140 }), 11)
  assert.equal(getBessaLosingWarningPoints({ scoreBeforeDeductions: 141 }), 10)
  assert.equal(getBessaLosingWarningPoints({ scoreBeforeDeductions: 150 }), 1)
  assert.equal(getBessaLosingWarningPoints({ scoreBeforeDeductions: 151 }), null)
})
