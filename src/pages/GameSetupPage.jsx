import { useState } from 'react'
import AppHeader from '../components/layout/AppHeader.jsx'

export default function GameSetupPage({
  onHome,
  onStartBessa,
  onStartRegular,
  initialMode = 'bessa',
  initialTeamAName = '',
  initialTeamBName = '',
  initialRegularNames = [],
  initialTargetScore = '151',
}) {
  const [mode, setMode] = useState(initialMode)
  const [teamAName, setTeamAName] = useState(initialTeamAName)
  const [teamBName, setTeamBName] = useState(initialTeamBName)
  const [playerCount, setPlayerCount] = useState(Math.min(4, Math.max(2, initialRegularNames.length || 2)))
  const [playerNames, setPlayerNames] = useState(() =>
    Array.from({ length: 4 }, (_, index) => initialRegularNames[index] ?? ''),
  )
  const [targetScore, setTargetScore] = useState(initialTargetScore)
  const [error, setError] = useState('')

  const updatePlayerName = (index, name) => {
    setPlayerNames((current) => current.map((value, playerIndex) => playerIndex === index ? name : value))
  }

  const submit = (event) => {
    event.preventDefault()

    if (mode === 'bessa') {
      if (!teamAName.trim() || !teamBName.trim()) {
        setError('Both team names are required.')
        return
      }
      onStartBessa(teamAName.trim(), teamBName.trim())
      return
    }

    const names = playerNames.slice(0, playerCount).map((name) => name.trim())
    if (names.some((name) => !name)) {
      setError('Every player name is required.')
      return
    }

    const numericTarget = Number(targetScore)
    if (!Number.isFinite(numericTarget) || numericTarget <= 0) {
      setError('Target score must be a valid positive number.')
      return
    }

    onStartRegular(names, numericTarget)
  }

  return (
    <main className="setup-page">
      <AppHeader onHome={onHome} mode={mode} />
      <section className="setup-shell">
        <button className="back-button" type="button" onClick={onHome}>← Back</button>
        <div className="setup-heading">
          <p className="eyebrow">New match</p>
          <h1>Set up the game</h1>
          <p>Choose a mode and prepare your players.</p>
        </div>

        <form className="setup-form" onSubmit={submit} noValidate>
          <fieldset className="mode-selector">
            <legend>Game mode</legend>
            <div className="mode-options">
              <label className={mode === 'bessa' ? 'selected' : ''}>
                <input type="radio" name="mode" value="bessa" checked={mode === 'bessa'} onChange={() => { setMode('bessa'); setError('') }} />
                Bessa
              </label>
              <label className={mode === 'regular' ? 'selected' : ''}>
                <input type="radio" name="mode" value="regular" checked={mode === 'regular'} onChange={() => { setMode('regular'); setError('') }} />
                Regular
              </label>
              <label className="disabled">
                <input type="radio" name="mode" value="american" disabled />
                American
              </label>
            </div>
          </fieldset>

          {mode === 'bessa' ? (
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
          ) : (
            <>
              <fieldset className="player-count-selector">
                <legend>Number of players</legend>
                <div className="player-count-options">
                  {[2, 3, 4].map((count) => (
                    <button key={count} type="button" className={playerCount === count ? 'selected' : ''} onClick={() => { setPlayerCount(count); setError('') }}>
                      {count}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="regular-player-fields">
                {Array.from({ length: playerCount }, (_, index) => (
                  <label key={index}>
                    <span>Player {index + 1}</span>
                    <input value={playerNames[index]} onChange={(event) => updatePlayerName(index, event.target.value)} placeholder={`Enter player ${index + 1} name`} />
                  </label>
                ))}
              </div>

              <label className="target-score-field">
                <span>Target score</span>
                <input type="number" min="1" step="1" inputMode="numeric" value={targetScore} onChange={(event) => setTargetScore(event.target.value)} />
              </label>
            </>
          )}

          <div className="setup-details">
            <div><span>Game mode</span><strong>{mode === 'bessa' ? 'Bessa' : 'Regular'}</strong></div>
            <div><span>Target score</span><strong>{mode === 'bessa' ? '151' : targetScore || '—'}</strong></div>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button setup-button" type="submit">Start game <span aria-hidden="true">→</span></button>
        </form>
      </section>
    </main>
  )
}
