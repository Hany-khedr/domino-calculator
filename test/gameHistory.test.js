import test from 'node:test'
import assert from 'node:assert/strict'
import {
  GAME_HISTORY_KEY,
  archiveFinishedGame,
  formatGameDuration,
  loadGameHistory,
  saveGameHistory,
} from '../src/utils/gameHistory.js'

function createMemoryStorage() {
  const values = new Map()
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null
    },
    setItem(key, value) {
      values.set(key, String(value))
    },
  }
}

test('finished Regular game is archived with requested summary fields', () => {
  const storage = createMemoryStorage()
  const game = {
    mode: 'regular',
    status: 'finished',
    manualEnd: false,
    createdAt: 1_700_000_000_000,
    endedAt: 1_700_000_540_000,
    targetScore: 151,
    roundNumber: 4,
    rounds: [{}, {}, {}],
    players: [
      { id: 'player-1', name: 'Ahmed', totalScore: 160 },
      { id: 'player-2', name: 'Mohamed', totalScore: 55 },
      { id: 'player-3', name: 'Ali', totalScore: 0 },
    ],
  }

  const entry = archiveFinishedGame(game, storage)

  assert.equal(entry.mode, 'Regular')
  assert.deepEqual(entry.players, ['Ahmed', 'Mohamed', 'Ali'])
  assert.deepEqual(entry.finalScores, [160, 55, 0])
  assert.equal(entry.winner, 'Ahmed')
  assert.equal(entry.roundCount, 3)
  assert.equal(formatGameDuration(entry.createdAt, entry.endedAt), '9m 0s')
  assert.equal(loadGameHistory(storage)[0].id, entry.id)
})

test('finished Bessa game is archived in team format', () => {
  const storage = createMemoryStorage()
  const game = {
    mode: 'bessa',
    status: 'finished',
    manualEnd: false,
    createdAt: 1_700_000_000_000,
    endedAt: 1_700_003_600_000,
    teamAName: 'Falcons',
    teamBName: 'Eagles',
    teamAScore: { scoreBeforeDeductions: 104, pendingDeductions: 0 },
    teamBScore: { scoreBeforeDeductions: 155, pendingDeductions: 0 },
    rounds: [{}, {}, {}],
  }

  const entry = archiveFinishedGame(game, storage)

  assert.equal(entry.mode, 'Bessa')
  assert.deepEqual(entry.players, ['Falcons', 'Eagles'])
  assert.deepEqual(entry.finalScores, [104, 155])
  assert.equal(entry.winner, 'Falcons')
  assert.equal(formatGameDuration(entry.createdAt, entry.endedAt), '1h 0m')
})

test('history stays in session storage and newest entry comes first', () => {
  const storage = createMemoryStorage()
  saveGameHistory([{ id: 'old' }], storage)
  assert.equal(storage.getItem(GAME_HISTORY_KEY).includes('old'), true)

  assert.deepEqual(loadGameHistory(storage), [{ id: 'old' }])
})

test('active game is not archived', () => {
  const storage = createMemoryStorage()
  const result = archiveFinishedGame({ mode: 'regular', status: 'active' }, storage)

  assert.equal(result, null)
  assert.deepEqual(loadGameHistory(storage), [])
})
