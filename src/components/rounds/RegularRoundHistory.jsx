import { useState } from 'react'
import EditRoundModal from './EditRoundModal.jsx'

export default function RegularRoundHistory({ rounds, players, isActive, onEditLastRound }) {
  const [editing, setEditing] = useState(false)
  const lastRound = rounds.at(-1)
  return (
    <section className="panel history-panel regular-history-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Match log</p>
          <h2>Round history</h2>
        </div>
        <span className="round-count">{rounds.length} rounds</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Round</th>
              {players.map((player) => <th key={player.id}>{player.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {rounds.map((round, index) => (
              <tr key={round.roundNumber}>
                <th scope="row">
                  <span className="round-number">{String(round.roundNumber).padStart(2, '0')}</span>
                  {index === rounds.length - 1 && isActive && (
                    <button className="edit-round-button" type="button" onClick={() => setEditing(true)}>Edit</button>
                  )}
                </th>
                {players.map((player) => {
                  const score = round.playerScores[player.id]
                  const isWinner = round.winnerId === player.id
                  return (
                    <td key={player.id}>
                      {score > 0 ? (
                        <span className={isWinner ? 'winning-score regular-winning-score' : 'round-score'}>{score}</span>
                      ) : (
                        <span className="round-dash">—</span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
            <tr className="total-row" key="total">
              <th scope="row">Total</th>
              {players.map((player) => <td key={player.id}>{player.totalScore}</td>)}
            </tr>
          </tbody>
        </table>
      </div>

      <EditRoundModal
        key={`regular-${lastRound?.roundNumber ?? 'empty'}`}
        open={editing}
        mode="regular"
        round={lastRound}
        players={players}
        onSave={onEditLastRound}
        onClose={() => setEditing(false)}
      />
    </section>
  )
}
