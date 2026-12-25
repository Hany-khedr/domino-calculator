import test from 'node:test'
import assert from 'node:assert/strict'
import {
  GAME_STORAGE_KEY,
  clearStoredGame,
  loadStoredGame,
  saveStoredGame,
  validateStoredGame,
} from '../src/utils/gameStorage.js'

function createMemoryStorage() {
  const values = new Map()
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null
    },
    setItem(key, value) {
      values.set(key, String(value))
    },
    removeItem(key) {
      values.delete(key)
    },
  }
}

function createGame() {
  return {
    teamAName: 'Falcons',
    teamBName: 'Eagles',
    teamAScore: { scoreBeforeDeductions: 19, pendingDeductions: 1 },
    teamBScore: { scoreBeforeDeductions: 9, pendingDeductions: 0 },
    rounds: [{
      roundNumber: 1,
      teamAScore: 10,
      teamBScore: 9,
      winner: 'A',
    }],
    roundNumber: 2,
    status: 'active',
  }
}

test('valid game state can be saved and restored', () => {
  const storage = createMemoryStorage()
  const game = createGame()

  assert.equal(saveStoredGame(game, storage), true)
  assert.deepEqual(loadStoredGame(storage), game)
})

test('corrupted stored JSON falls back to null', () => {
  const storage = createMemoryStorage()
  storage.setItem(GAME_STORAGE_KEY, '{invalid')

  assert.equal(loadStoredGame(storage), null)
})

test('invalid game shape is rejected', () => {
  assert.equal(validateStoredGame({ teamAName: 'A' }), false)
  assert.equal(validateStoredGame(createGame()), true)
})

test('clearing storage removes the saved game', () => {
  const storage = createMemoryStorage()
  saveStoredGame(createGame(), storage)

  assert.equal(clearStoredGame(storage), true)
  assert.equal(loadStoredGame(storage), null)
})
