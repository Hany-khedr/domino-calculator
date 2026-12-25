import { useRef, useState } from 'react'
import {
  TARGET_SCORE,
  calculateNextRoundResult,
  calculateRegularRound,
  createInitialGame,
  createRegularInitialGame,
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

  const startRegularGame = (playerNames, targetScore) => {
    const nextGame = createRegularInitialGame(playerNames, targetScore)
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

  const addRegularRound = (winnerId, roundScore) => {
    const currentGame = gameRef.current
    try {
      const result = calculateRegularRound(currentGame, winnerId, roundScore)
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

  const totals = game.mode === 'regular'
    ? null
    : {
        teamA: game.teamAScore,
        teamB: game.teamBScore,
      }

  const gameOver = game.status === 'finished'
  const regularWinnerId = game.mode === 'regular' && gameOver
    ? game.players.find((player) => player.totalScore >= game.targetScore)?.id ?? null
    : null
  const loser = gameOver && game.mode !== 'regular'
    ? game.teamAScore.scoreBeforeDeductions >= TARGET_SCORE
      ? 'A'
      : 'B'
    : null
  const winner = game.mode === 'regular'
    ? regularWinnerId
    : loser === 'A' ? 'B' : loser === 'B' ? 'A' : null

  return {
    teamAName: game.teamAName,
    teamBName: game.teamBName,
    rounds: game.rounds,
    roundNumber: game.roundNumber,
    isRestored,
    mode: game.mode,
    regularPlayers: game.mode === 'regular' ? game.players : [],
    regularTargetScore: game.mode === 'regular' ? game.targetScore : null,
    totals,
    gameOver,
    winner,
    loser,
    startGame,
    startRegularGame,
    addRound,
    addRegularRound,
    resetGame,
  }
}
