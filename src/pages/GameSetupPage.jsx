import { useState } from 'react'
import AppHeader from '../components/layout/AppHeader.jsx'

export default function GameSetupPage({ onHome, onStart, initialTeamAName = '', initialTeamBName = '' }) {
  const [teamAName, setTeamAName] = useState(initialTeamAName)
  const [teamBName, setTeamBName] = useState(initialTeamBName)
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!teamAName.trim() || !teamBName.trim()) {
      setError('Both team names are required.')
      return
    }

    onStart(teamAName.trim(), teamBName.trim())
  }

  return (
    <main className="setup-page">
      <AppHeader onHome={onHome} />
      <section className="setup-shell">
        <button className="back-button" type="button" onClick={onHome}>← Back</button>
        <div className="setup-heading">
          <p className="eyebrow">New match</p>
          <h1>Set up the teams</h1>
          <p>Name both teams, then start a Bessa match.</p>
        </div>

        <form className="setup-form" onSubmit={submit} noValidate>
          <div className="team-fields">
            <label>
              <span><i className="team-dot team-dot-a" /> Team A name</span>
              <input value={teamAName} onChange={(event) => setTeamAName(event.target.value)} placeholder="Enter team name" />
            </label>
            <label>
              <span><i className="team-dot team-dot-b" /> Team B name</span>
              <input value={teamBName} onChange={(event) => setTeamBName(event.target.value)} placeholder="Enter team name" />
            </label>
          </div>

          <div className="setup-details">
            <div><span>Game mode</span><strong>Bessa</strong></div>
            <div><span>Target score</span><strong>151</strong></div>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button setup-button" type="submit">Start game <span aria-hidden="true">→</span></button>
        </form>
      </section>
    </main>
  )
}
