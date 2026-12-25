import { useState } from 'react'
import AppHeader from '../components/layout/AppHeader.jsx'
import GameHeader from '../components/scoreboard/GameHeader.jsx'
import Scoreboard from '../components/scoreboard/Scoreboard.jsx'
import AddRoundForm from '../components/rounds/AddRoundForm.jsx'
import RoundHistory from '../components/rounds/RoundHistory.jsx'
import GameResultModal from '../components/game/GameResultModal.jsx'
import RegularScoreboard from '../components/scoreboard/RegularScoreboard.jsx'
import RegularAddRoundForm from '../components/rounds/RegularAddRoundForm.jsx'
import RegularRoundHistory from '../components/rounds/RegularRoundHistory.jsx'
import RegularGameResultModal from '../components/game/RegularGameResultModal.jsx'

export default function GamePage({ game, onHome, onNewGame }) {
  const [showResult, setShowResult] = useState(true)

  if (game.mode === 'regular') {
    return (
      <main className="game-page">
        <AppHeader onHome={onHome} mode="regular" />
        <div className="game-shell">
          <GameHeader
            mode="regular"
            players={game.regularPlayers}
            teamAName=""
            teamBName=""
            targetScore={game.regularTargetScore}
          />
          <RegularScoreboard players={game.regularPlayers} targetScore={game.regularTargetScore} />
          <div className="dashboard-grid regular-dashboard-grid">
            <RegularAddRoundForm
              players={game.regularPlayers}
              onAdd={game.addRegularRound}
              disabled={game.gameOver}
            />
            <RegularRoundHistory rounds={game.rounds} players={game.regularPlayers} />
          </div>

          {game.gameOver && (
            <div className="finished-game-actions" aria-label="Finished game actions">
              <button className="secondary-button" type="button" onClick={onHome}>← Back to home</button>
              <button className="primary-button" type="button" onClick={onNewGame}>Start new game</button>
            </div>
          )}
        </div>

        {game.gameOver && (
          <RegularGameResultModal
            open={showResult}
            players={game.regularPlayers}
            winnerId={game.winner}
            targetScore={game.regularTargetScore}
            onClose={() => setShowResult(false)}
            onNewGame={onNewGame}
          />
        )}
      </main>
    )
  }

  return (
    <main className="game-page">
      <AppHeader onHome={onHome} mode="bessa" />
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
