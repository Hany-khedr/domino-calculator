import { useRef, useState } from 'react'
import { isValidRoundScore, MAX_ROUND_SCORE } from '../../utils/scoreCalculator.js'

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

    if (!isValidRoundScore(teamAValue) || !isValidRoundScore(teamBValue)) {
      setError(`Round scores must be whole numbers from 0 to ${MAX_ROUND_SCORE}.`)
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

      <form onSubmit={submit} className="round-form" noValidate>
        <div className="score-inputs">
          <label>
            <span>{teamAName}</span>
            <input type="number" min="0" max={MAX_ROUND_SCORE} step="1" inputMode="numeric" value={teamAScore} onChange={(event) => setTeamAScore(event.target.value)} disabled={disabled} placeholder="0" />
          </label>
          <span className="score-divider">:</span>
          <label>
            <span>{teamBName}</span>
            <input type="number" min="0" max={MAX_ROUND_SCORE} step="1" inputMode="numeric" value={teamBScore} onChange={(event) => setTeamBScore(event.target.value)} disabled={disabled} placeholder="0" />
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
