import ScoreCard from './ScoreCard.jsx'

export default function Scoreboard({ teamAName, teamBName, totals }) {
  return (
    <section className="scoreboard" aria-label="Cumulative scores">
      <ScoreCard teamName={teamAName} score={totals.teamA} teamKey="A" />
      <ScoreCard teamName={teamBName} score={totals.teamB} teamKey="B" />
    </section>
  )
}
