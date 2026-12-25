import AppHeader from '../components/layout/AppHeader.jsx'
import dominoHero from '../assets/domino-hero.svg'
import { formatGameDuration, formatGameTime } from '../utils/gameHistory.js'

export default function HomePage({ onStart, onSelectMode, onResume, hasActiveGame = false, activeGameLabel = '', gameHistory = [] }) {
  return (
    <main className="home-page">
      <AppHeader compact onHome={() => {}} />
      <section className="hero-section" id="game-modes">
        <div className="hero-copy">
          <p className="eyebrow"><span /> Domino score companion</p>
          <h1>Keep every round.<br /><em>Know the score.</em></h1>
          <p className="hero-description">Track your Domino games, record every round, and keep the competition moving with a clear, elegant scoreboard.</p>
          <button className="primary-button hero-button" type="button" onClick={onStart}>Start new game <span aria-hidden="true">→</span></button>
        </div>
        {hasActiveGame && (
          <aside className="active-game-card" aria-label="Active game">
            <p className="eyebrow">Game in progress</p>
            <h2>{activeGameLabel}</h2>
            <p>Your current score and rounds are saved for this session.</p>
            <button className="primary-button" type="button" onClick={onResume}>Resume active game</button>
          </aside>
        )}
        {!hasActiveGame && (
        <aside className="hero-domino-art" aria-label="Premium 3D domino tiles">
          <img src={dominoHero} className="hero-domino-image" alt="Ivory domino tiles with gold edges" draggable="false" />
        </aside>
        )}
      </section>

      <section className="mode-selection-section" aria-labelledby="mode-selection-title">
        <div className="section-heading">
          <p className="eyebrow">Find your format</p>
          <h2 id="mode-selection-title">Choose Game Mode</h2>
        </div>
        <div className="mode-card-grid">
          <article className="game-mode-card mode-bessa">
            <div className="mode-card-icon" aria-hidden="true">♠</div>
            <span className="mode-card-kicker">Classic</span>
            <h3>Bessa</h3>
            <p>Two teams. Fixed target score. Classic Bessa scoring rules.</p>
            <div className="mode-card-meta"><strong>2 Teams</strong><span>Target: 151</span></div>
            <button type="button" className="mode-card-button" onClick={() => onSelectMode('bessa')}>Select Bessa <span>→</span></button>
          </article>
          <article className="game-mode-card mode-regular">
            <div className="mode-card-icon" aria-hidden="true">●</div>
            <span className="mode-card-kicker">Multiplayer</span>
            <h3>Regular</h3>
            <p>Two to four individual players with a custom target score.</p>
            <div className="mode-card-meta"><strong>2–4 Players</strong><span>Custom target</span></div>
            <button type="button" className="mode-card-button" onClick={() => onSelectMode('regular')}>Select Regular <span>→</span></button>
          </article>
          <article className="game-mode-card mode-american">
            <div className="mode-card-icon" aria-hidden="true">◆</div>
            <span className="mode-card-kicker">Coming soon</span>
            <h3>American</h3>
            <p>Individual Domino play for two to four players.</p>
            <div className="mode-card-meta"><strong>2–4 Players</strong><span>Custom target</span></div>
            <button type="button" className="mode-card-button" disabled>Available soon</button>
          </article>
        </div>
      </section>

      <section className="features-section" aria-label="Application features">
        <article><span className="feature-icon" aria-hidden="true">↗</span><strong>Track Scores Easily</strong></article>
        <article><span className="feature-icon" aria-hidden="true">◷</span><strong>View Game History</strong></article>
        <article><span className="feature-icon" aria-hidden="true">♛</span><strong>Find the Winner Instantly</strong></article>
        <article><span className="feature-icon" aria-hidden="true">▣</span><strong>Play on Any Device</strong></article>
      </section>

      <section className="closing-banner">
        <div>
          <p>Premium scorekeeping</p>
          <h2>Your Domino Game,<br /><em>Our Calculator</em></h2>
        </div>
        <button type="button" className="closing-button" onClick={() => onSelectMode('bessa')}>Let’s play <span>→</span></button>
      </section>

      <section className="game-history-section" aria-labelledby="game-history-title">
        <div className="game-history-heading">
          <div>
            <p className="eyebrow">Session record</p>
            <h2 id="game-history-title">Match history</h2>
          </div>
          <span>{gameHistory.length} {gameHistory.length === 1 ? 'game' : 'games'}</span>
        </div>

        {gameHistory.length === 0 ? (
          <div className="empty-history">Completed games will appear here in this browser session.</div>
        ) : (
          <div className="table-wrap game-history-table-wrap">
            <table className="game-history-table">
              <thead>
                <tr>
                  <th>Game type</th>
                  <th>Players</th>
                  <th>Final scores</th>
                  <th>Winner</th>
                  <th>Rounds</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {gameHistory.map((game) => (
                  <tr key={game.id}>
                    <td><span className="history-mode">{game.mode}</span></td>
                    <td>{game.players.join(' · ')}</td>
                    <td>{game.players.map((player, index) => `${player}: ${game.finalScores[index]}`).join(' · ')}</td>
                    <td><strong className="history-winner">{game.winner}</strong></td>
                    <td>{game.roundCount}</td>
                    <td>
                      <strong>{formatGameDuration(game.createdAt, game.endedAt)}</strong>
                      <small>{formatGameTime(game.createdAt)} → {formatGameTime(game.endedAt)}</small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}
