import { useRef, useState } from 'react'
import {
  TARGET_SCORE,
  calculateNextRoundResult,
  createInitialGame,
} from '../utils/scoreCalculator.js'
import { clearStoredGame, loadStoredGame, saveStoredGame } from '../utils/gameStorage.js'

export { TARGET_SCORE }

export function useGame() {
  const [initialState] = useState(() => {
    const restoredGame = loadStoredGame()
    return {
      game: restoredGame ?? createInitialGame(),
      isRestored: Boolean(restoredGame),
    }
  })

  const [game, setGame] = useState(initialState.game)
  const [isRestored] = useState(initialState.isRestored)
  const gameRef = useRef(game)

  const startGame = (teamAName, teamBName) => {
    const nextGame = createInitialGame(teamAName.trim(), teamBName.trim())
    gameRef.current = nextGame
    saveStoredGame(nextGame)
    setGame(nextGame)
  }

  const addRound = (teamAScoreInput, teamBScoreInput, winnerTeam) => {
    const currentGame = gameRef.current
    if (currentGame.status !== 'active') return false

    const teamAScore = Number(teamAScoreInput)
    const teamBScore = Number(teamBScoreInput)

    if (!Number.isFinite(teamAScore) || !Number.isFinite(teamBScore)
      || teamAScore < 0 || teamBScore < 0
      || (winnerTeam !== 'A' && winnerTeam !== 'B')) {
      return false
    }

    try {
      const result = calculateNextRoundResult(currentGame, teamAScore, teamBScore, winnerTeam)
      gameRef.current = result.game
      saveStoredGame(result.game)
      setGame(result.game)
      return true
    } catch {
      return false
    }
  }

  const resetGame = () => {
    const nextGame = createInitialGame()
    gameRef.current = nextGame
    clearStoredGame()
    setGame(nextGame)
  }

  const totals = {
    teamA: game.teamAScore,
    teamB: game.teamBScore,
  }

  const gameOver = game.status === 'finished'
  const loser = gameOver
    ? game.teamAScore.scoreBeforeDeductions >= TARGET_SCORE
      ? 'A'
      : 'B'
    : null
  const winner = loser === 'A' ? 'B' : loser === 'B' ? 'A' : null

  return {
    teamAName: game.teamAName,
    teamBName: game.teamBName,
    rounds: game.rounds,
    roundNumber: game.roundNumber,
    isRestored,
    totals,
    gameOver,
    winner,
    loser,
    startGame,
    addRound,
    resetGame,
  }
}
