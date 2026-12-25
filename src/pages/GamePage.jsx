import { useState } from 'react'
import AppHeader from '../components/layout/AppHeader.jsx'
import GameHeader from '../components/scoreboard/GameHeader.jsx'
import Scoreboard from '../components/scoreboard/Scoreboard.jsx'
import AddRoundForm from '../components/rounds/AddRoundForm.jsx'
import RoundHistory from '../components/rounds/RoundHistory.jsx'
import GameResultModal from '../components/game/GameResultModal.jsx'

export default function GamePage({ game, onHome, onNewGame }) {
  const [showResult, setShowResult] = useState(true)

  return (
    <main className="game-page">
      <AppHeader onHome={onHome} />
      <div className="game-shell">
        <GameHeader teamAName={game.teamAName} teamBName={game.teamBName} targetScore={151} />
        <Scoreboard teamAName={game.teamAName} teamBName={game.teamBName} totals={game.totals} />
        <div className="dashboard-grid">
          <AddRoundForm teamAName={game.teamAName} teamBName={game.teamBName} onAdd={game.addRound} disabled={game.gameOver} />
          <RoundHistory rounds={game.rounds} totals={game.totals} teamAName={game.teamAName} teamBName={game.teamBName} />
        </div>

        {game.gameOver && (
          <div className="finished-game-actions" aria-label="Finished game actions">
            <button className="secondary-button" type="button" onClick={onHome}>← Back to home</button>
            <button className="primary-button" type="button" onClick={onNewGame}>Start new game</button>
          </div>
        )}
      </div>

      {game.gameOver && (
        <>
          <div className="game-over-banner">Game over. The result is confirmed.</div>
          <GameResultModal
            open={showResult}
            teamAName={game.teamAName}
            teamBName={game.teamBName}
            winner={game.winner}
            loser={game.loser}
            totals={game.totals}
            onClose={() => setShowResult(false)}
            onNewGame={onNewGame}
          />
        </>
      )}
    </main>
  )
}
