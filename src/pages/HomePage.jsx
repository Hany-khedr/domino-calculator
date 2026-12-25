import AppHeader from '../components/layout/AppHeader.jsx'

export default function HomePage({ onStart }) {
  return (
    <main className="home-page">
      <AppHeader compact onHome={() => {}} />
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow"><span /> Domino score companion</p>
          <h1>Keep every round.<br /><em>Know the score.</em></h1>
          <p className="hero-description">Track Bessa matches, record team scores, and keep the game moving with a clear round-by-round scoreboard.</p>
          <button className="primary-button hero-button" type="button" onClick={onStart}>Start new game <span aria-hidden="true">→</span></button>
        </div>
        <aside className="mode-card" aria-label="Supported game mode">
          <div className="mode-card-header"><span>Game mode</span><span className="status-dot">Active</span></div>
          <div className="domino-art" aria-hidden="true">
            <div className="domino domino-back"><i /><i /><i /></div>
            <div className="domino domino-front"><i /><i /><i /><i /></div>
          </div>
          <div className="mode-card-footer"><div><strong>Bessa</strong><span>Target score</span></div><strong className="target-number">151</strong></div>
        </aside>
      </section>
    </main>
  )
}
