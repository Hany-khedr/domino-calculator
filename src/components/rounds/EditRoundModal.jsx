import { useState } from 'react'
import { isValidRoundScore, MAX_ROUND_SCORE } from '../../utils/scoreCalculator.js'

export default function EditRoundModal({
  open,
  mode,
  round,
  teamAName,
  teamBName,
  players,
  onSave,
  onClose,
}) {
  const [teamAScore, setTeamAScore] = useState(() => String(round?.teamAScore ?? ''))
  const [teamBScore, setTeamBScore] = useState(() => String(round?.teamBScore ?? ''))
  const [winner, setWinner] = useState(() => round?.winner ?? '')
  const [winnerId, setWinnerId] = useState(() => round?.winnerId ?? '')
  const [roundScore, setRoundScore] = useState(() => String(round?.roundScore ?? ''))
  const [error, setError] = useState('')

  if (!open || !round) return null

  const submit = (event) => {
    event.preventDefault()

    if (mode === 'regular') {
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

      if (onSave(winnerId, numericScore)) onClose()
      else setError('This round could not be updated.')
      return
    }

    if (teamAScore === '' || teamBScore === '' || !winner) {
      setError('Enter both scores and select the round winner.')
      return
    }

    const teamANumeric = Number(teamAScore)
    const teamBNumeric = Number(teamBScore)
    if (!isValidRoundScore(teamANumeric) || !isValidRoundScore(teamBNumeric)) {
      setError(`Round scores must be whole numbers from 0 to ${MAX_ROUND_SCORE}.`)
      return
    }

    if (onSave(teamANumeric, teamBNumeric, winner)) onClose()
    else setError('This round could not be updated.')
  }

  return (
    <div className="modal-backdrop edit-round-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="edit-round-modal" role="dialog" aria-modal="true" aria-labelledby="edit-round-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close edit round">×</button>
        <p className="eyebrow">Round {round.roundNumber}</p>
        <h2 id="edit-round-title">Edit last round</h2>

        <form onSubmit={submit} className="edit-round-form" noValidate>
          {mode === 'regular' ? (
            <>
              <fieldset>
                <legend>Round winner</legend>
                <div className="winner-options regular-winner-options">
                  {players.map((player, index) => (
                    <label className={winnerId === player.id ? 'selected' : ''} key={player.id}>
                      <input
                        type="radio"
                        name="edit-regular-winner"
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
                <input type="number" min="0" max={MAX_ROUND_SCORE} step="1" inputMode="numeric" value={roundScore} onChange={(event) => setRoundScore(event.target.value)} />
              </label>
            </>
          ) : (
            <>
              <div className="score-inputs">
                <label>
                  <span>{teamAName}</span>
                  <input type="number" min="0" max={MAX_ROUND_SCORE} step="1" inputMode="numeric" value={teamAScore} onChange={(event) => setTeamAScore(event.target.value)} />
                </label>
                <span className="score-divider">:</span>
                <label>
                  <span>{teamBName}</span>
                  <input type="number" min="0" max={MAX_ROUND_SCORE} step="1" inputMode="numeric" value={teamBScore} onChange={(event) => setTeamBScore(event.target.value)} />
                </label>
              </div>

              <fieldset>
                <legend>Round winner</legend>
                <div className="winner-options">
                  <label className={winner === 'A' ? 'selected' : ''}>
                    <input type="radio" name="edit-winner" value="A" checked={winner === 'A'} onChange={(event) => setWinner(event.target.value)} />
                    <span className="team-dot team-dot-a" /> {teamAName}
                  </label>
                  <label className={winner === 'B' ? 'selected' : ''}>
                    <input type="radio" name="edit-winner" value="B" checked={winner === 'B'} onChange={(event) => setWinner(event.target.value)} />
                    <span className="team-dot team-dot-b" /> {teamBName}
                  </label>
                </div>
              </fieldset>
            </>
          )}

          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="edit-round-actions">
            <button className="secondary-button" type="button" onClick={onClose}>Cancel</button>
            <button className="primary-button" type="submit">Save changes</button>
          </div>
        </form>
      </section>
    </div>
  )
}
