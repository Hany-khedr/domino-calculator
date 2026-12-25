import { useState } from 'react'
import './App.css'
import HomePage from './pages/HomePage.jsx'
import GameSetupPage from './pages/GameSetupPage.jsx'
import GamePage from './pages/GamePage.jsx'
import { useGame } from './hooks/useGame.js'
import AppFooter from './components/layout/AppFooter.jsx'

function App() {
  const game = useGame()
  const [page, setPage] = useState('home')
  const [setupConfig, setSetupConfig] = useState({
    mode: 'bessa',
    teamAName: '',
    teamBName: '',
    regularNames: [],
    targetScore: '151',
  })

  const startBessaGame = (teamAName, teamBName) => {
    game.startGame(teamAName, teamBName)
    setPage('game')
  }

  const startRegularGame = (playerNames, targetScore) => {
    game.startRegularGame(playerNames, targetScore)
    setPage('game')
  }

  const openSetup = (mode = 'bessa') => {
    setSetupConfig({
      mode,
      teamAName: '',
      teamBName: '',
      regularNames: [],
      targetScore: '151',
    })
    setPage('setup')
  }

  const startNewGame = () => {
    game.resetGame()
    setSetupConfig(game.mode === 'regular'
      ? {
          mode: 'regular',
          teamAName: '',
          teamBName: '',
          regularNames: game.regularPlayers.map((player) => player.name),
          targetScore: String(game.regularTargetScore),
        }
      : {
          mode: 'bessa',
          teamAName: game.teamAName,
          teamBName: game.teamBName,
          regularNames: [],
          targetScore: '151',
        })
    setPage('setup')
  }

  if (page === 'setup') {
    return (
      <>
        <GameSetupPage
          onHome={() => setPage('home')}
          onStartBessa={startBessaGame}
          onStartRegular={startRegularGame}
          initialMode={setupConfig.mode}
          initialTeamAName={setupConfig.teamAName}
          initialTeamBName={setupConfig.teamBName}
          initialRegularNames={setupConfig.regularNames}
          initialTargetScore={setupConfig.targetScore}
        />
        <AppFooter />
      </>
    )
  }

  if (page === 'game') {
    return (
      <>
        <GamePage game={game} onHome={() => setPage('home')} onNewGame={startNewGame} />
        <AppFooter />
      </>
    )
  }

  const activeGameLabel = game.mode === 'regular'
    ? game.regularPlayers.map((player) => player.name).join(' · ') || 'Regular match'
    : `${game.teamAName || 'Team A'} vs ${game.teamBName || 'Team B'}`

  return (
    <>
      <HomePage
        onStart={() => openSetup('bessa')}
        onSelectMode={openSetup}
        onResume={() => setPage('game')}
        hasActiveGame={game.isRestored && !game.gameOver}
        activeGameLabel={activeGameLabel}
        gameHistory={game.gameHistory}
      />
      <AppFooter />
    </>
  )
}

export default App
