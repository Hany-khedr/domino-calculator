import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculateRegularRound,
  createRegularInitialGame,
  isRegularGameFinished,
  endGameManually,
  MAX_ROUND_SCORE,
  updateLastRegularRound,
} from '../src/utils/scoreCalculator.js'

test('Regular game starts 2 players at zero', () => {
  const game = createRegularInitialGame(['Ahmed', 'Mohamed'], 151)

  assert.equal(game.players.length, 2)
  assert.deepEqual(game.players.map((player) => player.totalScore), [0, 0])
  assert.equal(game.roundNumber, 1)
  assert.deepEqual(game.rounds, [])
  assert.equal(game.status, 'active')
})

test('Regular game supports 3 and 4 players', () => {
  assert.equal(createRegularInitialGame(['A', 'B', 'C'], 100).players.length, 3)
  assert.equal(createRegularInitialGame(['A', 'B', 'C', 'D'], 100).players.length, 4)
})

test('Regular setup rejects missing names and invalid player counts', () => {
  assert.throws(() => createRegularInitialGame(['Ahmed', '   '], 151), /Every player name/)
  assert.throws(() => createRegularInitialGame(['Ahmed'], 151), /2 to 4 players/)
  assert.throws(() => createRegularInitialGame(['A', 'B', 'C', 'D', 'E'], 151), /2 to 4 players/)
})

test('Regular setup rejects invalid target scores', () => {
  assert.throws(() => createRegularInitialGame(['A', 'B'], 0), /positive number/)
  assert.throws(() => createRegularInitialGame(['A', 'B'], -10), /positive number/)
})

test('only the selected winner receives points', () => {
  const game = createRegularInitialGame(['Ahmed', 'Mohamed', 'Ali'], 151)
  const result = calculateRegularRound(game, 'player-1', 40)

  assert.deepEqual(result.game.players.map((player) => player.totalScore), [40, 0, 0])
  assert.deepEqual(result.round.playerScores, {
    'player-1': 40,
    'player-2': 0,
    'player-3': 0,
  })

  test('Regular round scores accept zero and the maximum whole number', () => {
    const game = createRegularInitialGame(['A', 'B'], 500)

    assert.equal(calculateRegularRound(game, 'player-1', 0).game.players[0].totalScore, 0)
    assert.equal(
      calculateRegularRound(game, 'player-1', MAX_ROUND_SCORE).game.players[0].totalScore,
      MAX_ROUND_SCORE,
    )
  })

  test('Regular round scores reject negatives, decimals, and values above the maximum', () => {
    const game = createRegularInitialGame(['A', 'B'], 500)

    for (const invalidScore of [-1, 1.5, MAX_ROUND_SCORE + 1]) {
      assert.throws(() => calculateRegularRound(game, 'player-1', invalidScore), /whole number from 0 to 168/)
    }
    assert.throws(() => calculateRegularRound(game, 'player-1', ''), /whole number from 0 to 168/)
  })
})

test('multiple Regular rounds accumulate independently', () => {
  let game = createRegularInitialGame(['Ahmed', 'Mohamed', 'Ali'], 151)
  game = calculateRegularRound(game, 'player-1', 40).game
  game = calculateRegularRound(game, 'player-2', 55).game
  const result = calculateRegularRound(game, 'player-1', 120)

  assert.deepEqual(result.game.players.map((player) => player.totalScore), [160, 55, 0])
  assert.equal(result.game.status, 'finished')
  assert.equal(result.winnerId, 'player-1')
})

test('Regular game ends at and above the target', () => {
  const game = createRegularInitialGame(['A', 'B'], 151)
  const exact = calculateRegularRound(game, 'player-1', 151)
  const exceed = calculateRegularRound(game, 'player-1', 160)

  assert.equal(exact.game.status, 'finished')
  assert.equal(exceed.game.status, 'finished')
  assert.equal(isRegularGameFinished(exact.game), true)
  assert.equal(isRegularGameFinished(exceed.game), true)
})

test('finished Regular game rejects more rounds', () => {
  let game = createRegularInitialGame(['A', 'B'], 10)
  game = calculateRegularRound(game, 'player-1', 10).game

  assert.throws(() => calculateRegularRound(game, 'player-2', 5), /not active/)
})

test('Regular game can be manually ended', () => {
  const game = createRegularInitialGame(['A', 'B'], 151)
  const ended = endGameManually(game)

  assert.equal(ended.status, 'finished')
  assert.equal(ended.manualEnd, true)
  assert.throws(() => calculateRegularRound(ended, 'player-1', 10), /not active/)
})

test('finished game cannot be manually ended again', () => {
  const game = createRegularInitialGame(['A', 'B'], 10)
  const ended = endGameManually(game)

  assert.throws(() => endGameManually(ended), /not active/)
})

test('editing the last Regular round replays totals and winner', () => {
  let game = createRegularInitialGame(['Ahmed', 'Mohamed', 'Ali'], 151)
  game = calculateRegularRound(game, 'player-1', 40).game
  game = calculateRegularRound(game, 'player-2', 55).game

  const edited = updateLastRegularRound(game, 'player-3', 25)

  assert.deepEqual(edited.players.map((player) => player.totalScore), [40, 0, 25])
  assert.equal(edited.rounds.at(-1).winnerId, 'player-3')
  assert.equal(edited.roundNumber, 3)
  assert.equal(edited.status, 'active')
})

test('editing the last Regular round can finish or remain active', () => {
  let game = createRegularInitialGame(['A', 'B'], 100)
  game = calculateRegularRound(game, 'player-1', 40).game

  const activeEdit = updateLastRegularRound(game, 'player-2', 60)
  assert.equal(activeEdit.status, 'active')
  assert.deepEqual(activeEdit.players.map((player) => player.totalScore), [0, 60])

  const finishedEdit = updateLastRegularRound(game, 'player-1', 100)
  assert.equal(finishedEdit.status, 'finished')
  assert.equal(finishedEdit.players[0].totalScore, 100)
})

test('editing Regular rounds rejects empty, invalid, and inactive games', () => {
  const game = createRegularInitialGame(['A', 'B'], 151)

  assert.throws(() => updateLastRegularRound(game, 'player-1', 10), /no round to edit/)
  assert.throws(() => updateLastRegularRound({ ...game, status: 'finished', rounds: [{}] }, 'player-1', 10), /not active/)

  const withRound = calculateRegularRound(game, 'player-1', 10).game
  assert.throws(() => updateLastRegularRound(withRound, 'missing', 10), /registered player/)
  for (const invalidScore of [-1, 1.5, MAX_ROUND_SCORE + 1]) {
    assert.throws(() => updateLastRegularRound(withRound, 'player-1', invalidScore), /whole number from 0 to 168/)
  }
})

test('Regular round requires valid winner and score', () => {
  const game = createRegularInitialGame(['A', 'B'], 151)

  assert.throws(() => calculateRegularRound(game, 'missing', 10), /registered player/)
  for (const invalidScore of [-1, 1.5, MAX_ROUND_SCORE + 1]) {
    assert.throws(() => calculateRegularRound(game, 'player-1', invalidScore), /whole number from 0 to 168/)
  }
})
