import { useEffect, useRef, useState } from 'react'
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
import EndGameConfirmModal from '../components/game/EndGameConfirmModal.jsx'
import { playWinnerSound } from '../utils/winnerSound.js'

export default function GamePage({ game, onHome, onNewGame }) {
  const [showResult, setShowResult] = useState(true)
  const [showEndConfirm, setShowEndConfirm] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const roundEntryRef = useRef(null)
  const scoreboardRef = useRef(null)
  const wasGameOver = useRef(game.gameOver)

  const isMobileView = () => window.matchMedia('(max-width: 720px)').matches

  useEffect(() => {
    if (!game.gameOver) {
      wasGameOver.current = false
      return
    }

    if (wasGameOver.current) return
    wasGameOver.current = true
    if (game.winner && soundEnabled) void playWinnerSound()
  }, [game.gameOver, game.winner, soundEnabled])

  useEffect(() => {
    if (game.gameOver || !isMobileView()) return

    const timer = window.setTimeout(() => {
      roundEntryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 180)

    return () => window.clearTimeout(timer)
  }, [game.gameOver, game.mode])

  const submitAndMoveToScoreboard = (submitRound) => {
    const accepted = submitRound()
    if (accepted && isMobileView()) {
      window.requestAnimationFrame(() => {
        scoreboardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
    return accepted
  }

  const soundToggle = (
    <button
      className="secondary-button sound-toggle"
      type="button"
      aria-pressed={soundEnabled}
      onClick={() => setSoundEnabled((enabled) => !enabled)}
    >
      Sound: {soundEnabled ? 'On' : 'Off'}
    </button>
  )

  const activeControls = !game.gameOver && (
    <div className="active-game-actions" aria-label="Active game actions">
      <button className="secondary-button" type="button" onClick={onHome}>← Back to home</button>
      {soundToggle}
      <button className="danger-button" type="button" onClick={() => setShowEndConfirm(true)}>End game</button>
    </div>
  )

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
          {activeControls}
          <div ref={scoreboardRef} className="mobile-scroll-target">
            <RegularScoreboard players={game.regularPlayers} targetScore={game.regularTargetScore} />
          </div>
          <div className="dashboard-grid regular-dashboard-grid">
            <div ref={roundEntryRef} className="mobile-round-entry">
              <RegularAddRoundForm
                players={game.regularPlayers}
                onAdd={(winnerId, roundScore) => submitAndMoveToScoreboard(
                  () => game.addRegularRound(winnerId, roundScore),
                )}
                disabled={game.gameOver}
              />
            </div>
            <RegularRoundHistory
              rounds={game.rounds}
              players={game.regularPlayers}
              isActive={!game.gameOver}
              onEditLastRound={game.updateLastRegularRound}
            />
          </div>

          {game.gameOver && (
            <div className="finished-game-actions" aria-label="Finished game actions">
              <button className="secondary-button" type="button" onClick={onHome}>← Back to home</button>
              {soundToggle}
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
            manualEnd={game.manualEnd}
            onClose={() => setShowResult(false)}
            onNewGame={onNewGame}
          />
        )}

        <EndGameConfirmModal
          open={showEndConfirm}
          onCancel={() => setShowEndConfirm(false)}
          onConfirm={() => { game.endGame(); setShowEndConfirm(false); setShowResult(true) }}
        />
      </main>
    )
  }

  return (
    <main className="game-page">
      <AppHeader onHome={onHome} mode="bessa" />
      <div className="game-shell">
        <GameHeader teamAName={game.teamAName} teamBName={game.teamBName} targetScore={151} />
        {activeControls}
        <div ref={scoreboardRef} className="mobile-scroll-target">
          <Scoreboard
            teamAName={game.teamAName}
            teamBName={game.teamBName}
            totals={game.totals}
            isActive={!game.gameOver}
          />
        </div>
        <div className="dashboard-grid">
          <div ref={roundEntryRef} className="mobile-round-entry">
            <AddRoundForm
              teamAName={game.teamAName}
              teamBName={game.teamBName}
              onAdd={(teamAScore, teamBScore, winner) => submitAndMoveToScoreboard(
                () => game.addRound(teamAScore, teamBScore, winner),
              )}
              disabled={game.gameOver}
            />
          </div>
          <RoundHistory
            rounds={game.rounds}
            totals={game.totals}
            teamAName={game.teamAName}
            teamBName={game.teamBName}
            isActive={!game.gameOver}
            onEditLastRound={game.updateLastRound}
          />
        </div>

        {game.gameOver && (
          <div className="finished-game-actions" aria-label="Finished game actions">
            <button className="secondary-button" type="button" onClick={onHome}>← Back to home</button>
            {soundToggle}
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
            manualEnd={game.manualEnd}
            onClose={() => setShowResult(false)}
            onNewGame={onNewGame}
          />
        </>
      )}

      <EndGameConfirmModal
        open={showEndConfirm}
        onCancel={() => setShowEndConfirm(false)}
        onConfirm={() => { game.endGame(); setShowEndConfirm(false); setShowResult(true) }}
      />
    </main>
  )
}
