import { formatScore } from '../../utils/scoreCalculator.js'
import { playWinnerSound } from '../../utils/winnerSound.js'

export default function GameResultModal({ open, teamAName, teamBName, winner, loser, totals, onNewGame, onClose, manualEnd = false }) {
  if (!open) return null

  const winnerName = winner === 'A' ? teamAName : teamBName
  const loserName = loser === 'A' ? teamAName : teamBName

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`result-modal${winnerName ? ' winner-result-modal' : ''}`} role="dialog" aria-modal="true" aria-labelledby="result-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close result">×</button>
        <p className="eyebrow">Game complete</p>
        <div className="result-icon" aria-hidden="true">✓</div>
        <h2 id="result-title">{winnerName ? `${winnerName} wins` : 'Game ended in a tie'}</h2>
        <p className="result-copy">{manualEnd
          ? 'Game ended manually.'
          : <><strong>{loserName}</strong> reached the 151-point target and loses this game.</>}</p>
        <div className="result-scores">
          <div><span>{teamAName}</span><strong>{formatScore(totals.teamA)}</strong></div>
          <div><span>{teamBName}</span><strong>{formatScore(totals.teamB)}</strong></div>
        </div>
        {winnerName && (
          <button className="sound-replay-button" type="button" onClick={() => { void playWinnerSound() }}>
            Play winner sound
          </button>
        )}
        <button className="primary-button" type="button" onClick={onNewGame}>Start new game</button>
      </section>
    </div>
  )
}
