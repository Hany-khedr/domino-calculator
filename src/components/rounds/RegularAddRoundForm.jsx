import { useRef, useState } from 'react'
import { isValidRoundScore, MAX_ROUND_SCORE } from '../../utils/scoreCalculator.js'

export default function RegularAddRoundForm({ players, onAdd, disabled }) {
  const [winnerId, setWinnerId] = useState('')
  const [roundScore, setRoundScore] = useState('')
  const [error, setError] = useState('')
  const submittingRef = useRef(false)

  const submit = (event) => {
    event.preventDefault()
    if (submittingRef.current || disabled) return

    if (!winnerId) {
      setError('Select the round winner.')
      return
    }

    if (roundScore === '') {
      setError('Enter the winner\'s round score.')
      return
    }

    const numericScore = Number(roundScore)
    if (!isValidRoundScore(numericScore)) {
      setError(`Round score must be a whole number from 0 to ${MAX_ROUND_SCORE}.`)
      return
    }

    submittingRef.current = true
    if (onAdd(winnerId, numericScore)) {
      setWinnerId('')
      setRoundScore('')
      setError('')
    } else {
      setError('This round could not be confirmed.')
    }
    submittingRef.current = false
  }

  return (
    <section className="panel regular-add-round-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Current round</p>
          <h2>Add new round</h2>
        </div>
      </div>

      <form onSubmit={submit} className="round-form regular-round-form" noValidate>
        <fieldset disabled={disabled}>
          <legend>Round winner</legend>
          <div className="winner-options regular-winner-options">
            {players.map((player, index) => (
              <label className={winnerId === player.id ? 'selected' : ''} key={player.id}>
                <input
                  type="radio"
                  name="regular-winner"
                  value={player.id}
                  checked={winnerId === player.id}
                  onChange={(event) => setWinnerId(event.target.value)}
                />
                <span className={`team-dot team-dot-${index + 1}`} /> {player.name}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="regular-round-score">
          <span>Winner score</span>
          <input
            type="number"
            min="0"
            max={MAX_ROUND_SCORE}
            step="1"
            inputMode="numeric"
            value={roundScore}
            onChange={(event) => setRoundScore(event.target.value)}
            disabled={disabled}
            placeholder="0"
          />
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button confirm-button" type="submit" disabled={disabled}>Confirm round</button>
      </form>
    </section>
  )
}
