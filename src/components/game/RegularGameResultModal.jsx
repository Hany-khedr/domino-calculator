import { playWinnerSound } from '../../utils/winnerSound.js'

export default function RegularGameResultModal({ open, players, winnerId, targetScore, onNewGame, onClose, manualEnd = false }) {
  if (!open) return null

  const winner = players.find((player) => player.id === winnerId)

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`result-modal regular-result-modal${winner ? ' winner-result-modal' : ''}`} role="dialog" aria-modal="true" aria-labelledby="regular-result-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close result">×</button>
        <p className="eyebrow">Game complete</p>
        <div className="result-icon" aria-hidden="true">✓</div>
        <h2 id="regular-result-title">{winner ? `${winner.name} wins` : 'Game ended in a tie'}</h2>
        <p className="result-copy">{manualEnd ? 'Game ended manually.' : `Reached or exceeded the ${targetScore}-point target.`}</p>
        <div className="regular-result-scores">
          {players.map((player) => (
            <div className={player.id === winnerId ? 'winner-result' : ''} key={player.id}>
              <span>{player.name}</span>
              <strong>{player.totalScore}</strong>
            </div>
          ))}
        </div>
        {winner && (
          <button className="sound-replay-button" type="button" onClick={() => { void playWinnerSound() }}>
            Play winner sound
          </button>
        )}
        <button className="primary-button" type="button" onClick={onNewGame}>Start new game</button>
      </section>
    </div>
  )
}
