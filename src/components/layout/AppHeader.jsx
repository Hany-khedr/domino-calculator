import { useState } from 'react'
import AuthorProfile from './AuthorProfile.jsx'

export default function AppHeader({ onHome, compact = false, mode = 'bessa' }) {
  const [showAuthor, setShowAuthor] = useState(false)
  return (
    <header className="app-header">
      <button className="brand" type="button" onClick={onHome} aria-label="Go to home">
        <span className="brand-mark" aria-hidden="true">D</span>
        <span className="brand-text"><strong>Domino Score Calculator</strong><small>Bessa · Regular · American</small></span>
      </button>
      <div className="header-actions">
        {!compact && <span className="mode-pill">{mode === 'regular' ? 'Regular mode' : 'Bessa mode'}</span>}
        <button
          className="author-profile-button"
          type="button"
          onClick={() => setShowAuthor(true)}
          aria-label="About the author"
          aria-haspopup="dialog"
          aria-expanded={showAuthor}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="3.5" />
            <path d="M4.5 20c.7-4 3.2-6 7.5-6s6.8 2 7.5 6" />
          </svg>
        </button>
      </div>
      <AuthorProfile open={showAuthor} onClose={() => setShowAuthor(false)} />
    </header>
  )
}
