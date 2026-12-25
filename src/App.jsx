import { useState } from 'react'
import './App.css'
import HomePage from './pages/HomePage.jsx'
import GameSetupPage from './pages/GameSetupPage.jsx'
import GamePage from './pages/GamePage.jsx'
import { useGame } from './hooks/useGame.js'
import AppFooter from './components/layout/AppFooter.jsx'

function App() {
  const game = useGame()
  const [page, setPage] = useState(() => game.isRestored ? 'game' : 'home')
  const [setupTeamNames, setSetupTeamNames] = useState({ teamAName: '', teamBName: '' })

  const startGame = (teamAName, teamBName) => {
    game.startGame(teamAName, teamBName)
    setPage('game')
  }

  const openSetup = () => {
    setSetupTeamNames({ teamAName: '', teamBName: '' })
    setPage('setup')
  }

  const startNewGame = () => {
    game.resetGame()
    setSetupTeamNames({
      teamAName: game.teamAName,
      teamBName: game.teamBName,
    })
    setPage('setup')
  }

  if (page === 'setup') {
    return (
      <>
        <GameSetupPage
          onHome={() => setPage('home')}
          onStart={startGame}
          initialTeamAName={setupTeamNames.teamAName}
          initialTeamBName={setupTeamNames.teamBName}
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

  return (
    <>
      <HomePage onStart={openSetup} />
      <AppFooter />
    </>
  )
}

export default App
