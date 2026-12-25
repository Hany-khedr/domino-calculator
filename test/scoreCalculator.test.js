import test from 'node:test'
import assert from 'node:assert/strict'
import {
  TARGET_SCORE,
  applyTeamRound,
  calculateNextRoundResult,
  createInitialGame,
  createTeamScore,
  formatScore,
  isGameFinished,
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

test('game ending check uses current numeric score', () => {
  assert.equal(isGameFinished(
    { scoreBeforeDeductions: TARGET_SCORE, pendingDeductions: 0 },
    createTeamScore(),
  ), true)
})
