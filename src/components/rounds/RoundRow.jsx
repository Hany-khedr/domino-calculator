export default function RoundRow({ round, index, teamAName, teamBName }) {
  return (
    <tr>
      <th scope="row">
        <span className="round-number">{String(round.roundNumber ?? index + 1).padStart(2, '0')}</span>
      </th>
      <td>
        <span className={round.winner === 'A' ? 'winning-score team-a-score' : 'round-score'}>
          {round.teamAScore}
        </span>
        <span className="mobile-team-name">{teamAName}</span>
      </td>
      <td>
        <span className={round.winner === 'B' ? 'winning-score team-b-score' : 'round-score'}>
          {round.teamBScore}
        </span>
        <span className="mobile-team-name">{teamBName}</span>
      </td>
    </tr>
  )
}
