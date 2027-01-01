import ScoreCard from './ScoreCard.jsx'

export default function Scoreboard({ teamAName, teamBName, totals, isActive }) {
  return (
    <section className="scoreboard" aria-label="Cumulative scores">
      <ScoreCard teamName={teamAName} score={totals.teamA} teamKey="A" isActive={isActive} />
      <ScoreCard teamName={teamBName} score={totals.teamB} teamKey="B" isActive={isActive} />
    </section>
  )
}
