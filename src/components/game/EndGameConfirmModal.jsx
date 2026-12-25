export default function EndGameConfirmModal({ open, onConfirm, onCancel }) {
  if (!open) return null

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <section className="result-modal end-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="end-confirm-title">
        <button className="modal-close" type="button" onClick={onCancel} aria-label="Cancel ending game">×</button>
        <p className="eyebrow">End current game</p>
        <div className="result-icon end-confirm-icon" aria-hidden="true">!</div>
        <h2 id="end-confirm-title">Finish this game?</h2>
        <p className="result-copy">No more rounds can be added after confirming.</p>
        <div className="end-confirm-actions">
          <button className="secondary-button" type="button" onClick={onCancel}>Keep playing</button>
          <button className="primary-button" type="button" onClick={onConfirm}>End game</button>
        </div>
      </section>
    </div>
  )
}
