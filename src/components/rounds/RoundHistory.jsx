import { useState } from 'react'
import { formatScore } from '../../utils/scoreCalculator.js'
import RoundRow from './RoundRow.jsx'
import EditRoundModal from './EditRoundModal.jsx'

export default function RoundHistory({ rounds, totals, teamAName, teamBName, isActive, onEditLastRound }) {
  const [editing, setEditing] = useState(false)
  const lastRound = rounds.at(-1)
  return (
    <section className="panel history-panel">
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
            <tr><th>Round</th><th>{teamAName}</th><th>{teamBName}</th></tr>
          </thead>
          <tbody>
            {rounds.map((round, index) => (
              <RoundRow
                key={round.roundNumber}
                round={round}
                index={index}
                teamAName={teamAName}
                teamBName={teamBName}
                isLast={index === rounds.length - 1}
                isActive={isActive}
                onEdit={() => setEditing(true)}
              />
            ))}
            <tr className="total-row" key="total">
              <th scope="row">Total</th>
              <td>{formatScore(totals.teamA)}</td>
              <td>{formatScore(totals.teamB)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <EditRoundModal
        key={`bessa-${lastRound?.roundNumber ?? 'empty'}`}
        open={editing}
        mode="bessa"
        round={lastRound}
        teamAName={teamAName}
        teamBName={teamBName}
        onSave={onEditLastRound}
        onClose={() => setEditing(false)}
      />
    </section>
  )
}
