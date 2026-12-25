import { useRef, useState } from 'react'

export default function AddRoundForm({ teamAName, teamBName, onAdd, disabled }) {
  const [teamAScore, setTeamAScore] = useState('')
  const [teamBScore, setTeamBScore] = useState('')
  const [winner, setWinner] = useState('')
  const [error, setError] = useState('')
  const submittingRef = useRef(false)

  const submit = (event) => {
    event.preventDefault()
    if (submittingRef.current || disabled) return

    const teamAValue = Number(teamAScore)
    const teamBValue = Number(teamBScore)

    if (teamAScore === '' || teamBScore === '' || !winner) {
      setError('Enter both scores and select the round winner.')
      return
    }

    if (!Number.isFinite(teamAValue) || !Number.isFinite(teamBValue)
      || teamAValue < 0 || teamBValue < 0) {
      setError('Round scores must be valid non-negative numbers.')
      return
    }

    submittingRef.current = true
    if (onAdd(teamAValue, teamBValue, winner)) {
      setTeamAScore('')
      setTeamBScore('')
      setWinner('')
      setError('')
    } else {
      setError('This round could not be confirmed.')
    }
    submittingRef.current = false
  }

  return (
    <section className="panel add-round-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Current round</p>
          <h2>Add new round</h2>
        </div>
      </div>

      <form onSubmit={submit} className="round-form">
        <div className="score-inputs">
          <label>
            <span>{teamAName}</span>
            <input type="number" min="0" inputMode="numeric" value={teamAScore} onChange={(event) => setTeamAScore(event.target.value)} disabled={disabled} placeholder="0" />
          </label>
          <span className="score-divider">:</span>
          <label>
            <span>{teamBName}</span>
            <input type="number" min="0" inputMode="numeric" value={teamBScore} onChange={(event) => setTeamBScore(event.target.value)} disabled={disabled} placeholder="0" />
          </label>
        </div>

        <fieldset disabled={disabled}>
          <legend>Round winner</legend>
          <div className="winner-options">
            <label className={winner === 'A' ? 'selected' : ''}>
              <input type="radio" name="winner" value="A" checked={winner === 'A'} onChange={(event) => setWinner(event.target.value)} />
              <span className="team-dot team-dot-a" /> {teamAName}
            </label>
            <label className={winner === 'B' ? 'selected' : ''}>
              <input type="radio" name="winner" value="B" checked={winner === 'B'} onChange={(event) => setWinner(event.target.value)} />
              <span className="team-dot team-dot-b" /> {teamBName}
            </label>
          </div>
        </fieldset>

        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button confirm-button" type="submit" disabled={disabled}>Confirm round</button>
      </form>
    </section>
  )
}
