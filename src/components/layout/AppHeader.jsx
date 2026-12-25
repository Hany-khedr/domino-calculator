export default function AppHeader({ onHome, compact = false }) {
  return (
    <header className="app-header">
      <button className="brand" type="button" onClick={onHome} aria-label="Go to home">
        <span className="brand-mark" aria-hidden="true">B</span>
        <span>Bessa Calculator</span>
      </button>
      {!compact && <span className="mode-pill">Bessa mode</span>}
    </header>
  )
}
