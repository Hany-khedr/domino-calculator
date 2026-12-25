export default function AppHeader({ onHome, compact = false, mode = 'bessa' }) {
  return (
    <header className="app-header">
      <button className="brand" type="button" onClick={onHome} aria-label="Go to home">
        <span className="brand-mark" aria-hidden="true">B</span>
        <span>Bessa Calculator</span>
      </button>
      {!compact && <span className="mode-pill">{mode === 'regular' ? 'Regular mode' : 'Bessa mode'}</span>}
    </header>
  )
}
