import { useRef, useState } from 'react'
import {
  TARGET_SCORE,
  parseRoundScore,
  calculateNextRoundResult,
  calculateRegularRound,
  updateLastBessaRound,
  updateLastRegularRound as replayLastRegularRound,
  createInitialGame,
  createRegularInitialGame,
  endGameManually,
} from '../utils/scoreCalculator.js'
import { clearStoredGame, loadStoredGame, saveStoredGame } from '../utils/gameStorage.js'
import { archiveFinishedGame, loadGameHistory } from '../utils/gameHistory.js'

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
  const [isRestored, setIsRestored] = useState(initialState.isRestored)
  const [gameHistory, setGameHistory] = useState(() => loadGameHistory())
  const gameRef = useRef(game)

  const startGame = (teamAName, teamBName) => {
    const nextGame = createInitialGame(teamAName.trim(), teamBName.trim())
    gameRef.current = nextGame
    saveStoredGame(nextGame)
    setIsRestored(true)
    setGame(nextGame)
  }

  const startRegularGame = (playerNames, targetScore) => {
    const nextGame = createRegularInitialGame(playerNames, targetScore)
    gameRef.current = nextGame
    saveStoredGame(nextGame)
    setIsRestored(true)
    setGame(nextGame)
  }

  const addRound = (teamAScoreInput, teamBScoreInput, winnerTeam) => {
    const currentGame = gameRef.current
    if (currentGame.status !== 'active') return false

    const teamAScore = parseRoundScore(teamAScoreInput)
    const teamBScore = parseRoundScore(teamBScoreInput)

    if (teamAScore === null || teamBScore === null
      || (winnerTeam !== 'A' && winnerTeam !== 'B')) {
      return false
    }

    try {
      const result = calculateNextRoundResult(currentGame, teamAScore, teamBScore, winnerTeam)
      gameRef.current = result.game
      saveStoredGame(result.game)
      if (result.game.status === 'finished') {
        const entry = archiveFinishedGame(result.game)
        if (entry) setGameHistory((history) => [entry, ...history.filter((item) => item.id !== entry.id)])
        setIsRestored(false)
      }
      setGame(result.game)
      return true
    } catch {
      return false
    }
  }

  const addRegularRound = (winnerId, roundScore) => {
    const currentGame = gameRef.current
    const numericScore = parseRoundScore(roundScore)
    if (numericScore === null) return false

    try {
      const result = calculateRegularRound(currentGame, winnerId, numericScore)
      gameRef.current = result.game
      saveStoredGame(result.game)
      if (result.game.status === 'finished') {
        const entry = archiveFinishedGame(result.game)
        if (entry) setGameHistory((history) => [entry, ...history.filter((item) => item.id !== entry.id)])
        setIsRestored(false)
      }
      setGame(result.game)
      return true
    } catch {
      return false
    }
  }

  const updateLastRound = (teamAScoreInput, teamBScoreInput, winnerTeam) => {
    const currentGame = gameRef.current
    if (currentGame.status !== 'active' || currentGame.mode !== 'bessa') return false
    if (parseRoundScore(teamAScoreInput) === null || parseRoundScore(teamBScoreInput) === null) return false

    try {
      const nextGame = updateLastBessaRound(
        currentGame,
        teamAScoreInput,
        teamBScoreInput,
        winnerTeam,
      )
      gameRef.current = nextGame
      saveStoredGame(nextGame)
      if (nextGame.status === 'finished') {
        const entry = archiveFinishedGame(nextGame)
        if (entry) setGameHistory((history) => [entry, ...history.filter((item) => item.id !== entry.id)])
        setIsRestored(false)
      }
      setGame(nextGame)
      return true
    } catch {
      return false
    }
  }

  const updateLastRegularRound = (winnerId, roundScore) => {
    const currentGame = gameRef.current
    if (currentGame.status !== 'active' || currentGame.mode !== 'regular') return false
    const numericScore = parseRoundScore(roundScore)
    if (numericScore === null) return false

    try {
      const nextGame = replayLastRegularRound(currentGame, winnerId, numericScore)
      gameRef.current = nextGame
      saveStoredGame(nextGame)
      if (nextGame.status === 'finished') {
        const entry = archiveFinishedGame(nextGame)
        if (entry) setGameHistory((history) => [entry, ...history.filter((item) => item.id !== entry.id)])
        setIsRestored(false)
      }
      setGame(nextGame)
      return true
    } catch {
      return false
    }
  }

  const endGame = () => {
    const currentGame = gameRef.current
    if (currentGame.status !== 'active') return false

    const endedGame = endGameManually(currentGame)

    gameRef.current = endedGame
    saveStoredGame(endedGame)
    const entry = archiveFinishedGame(endedGame)
    if (entry) setGameHistory((history) => [entry, ...history.filter((item) => item.id !== entry.id)])
    setIsRestored(false)
    setGame(endedGame)
    return true
  }

  const resetGame = () => {
    const nextGame = createInitialGame()
    gameRef.current = nextGame
    clearStoredGame()
    setIsRestored(false)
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
    ? game.manualEnd
      ? (() => {
          const leaders = [...game.players].sort((a, b) => b.totalScore - a.totalScore)
          return leaders.length > 1
            && leaders[0].totalScore === leaders[1].totalScore
            ? null
            : leaders[0]?.id ?? null
        })()
      : game.players.find((player) => player.totalScore >= game.targetScore)?.id ?? null
    : null
  const loser = gameOver && game.mode !== 'regular'
    ? game.manualEnd
      ? game.teamAScore.scoreBeforeDeductions > game.teamBScore.scoreBeforeDeductions
        ? 'B'
        : game.teamBScore.scoreBeforeDeductions > game.teamAScore.scoreBeforeDeductions
          ? 'A'
          : null
      : game.teamAScore.scoreBeforeDeductions >= TARGET_SCORE
        ? 'A'
        : 'B'
    : null
  const winner = game.mode === 'regular'
    ? regularWinnerId
    : game.manualEnd
      ? loser === 'A'
        ? 'B'
        : loser === 'B'
          ? 'A'
          : null
      : loser === 'A' ? 'B' : loser === 'B' ? 'A' : null

  return {
    teamAName: game.teamAName,
    teamBName: game.teamBName,
    rounds: game.rounds,
    roundNumber: game.roundNumber,
    isRestored,
    gameHistory,
    mode: game.mode,
    regularPlayers: game.mode === 'regular' ? game.players : [],
    regularTargetScore: game.mode === 'regular' ? game.targetScore : null,
    totals,
    gameOver,
    manualEnd: Boolean(game.manualEnd),
    winner,
    loser,
    startGame,
    startRegularGame,
    addRound,
    addRegularRound,
    updateLastRound,
    updateLastRegularRound,
    endGame,
    resetGame,
  }
}
