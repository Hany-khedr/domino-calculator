import { formatScore } from '../../utils/scoreCalculator.js'
import ScoreProgress from './ScoreProgress.jsx'

export default function ScoreCard({ teamName, score, teamKey }) {
  return (
    <article className={`score-card team-${teamKey.toLowerCase()}`}>
      <div className="score-card-top">
        <div>
          <p>Team {teamKey}</p>
          <h2>{teamName}</h2>
        </div>
        <span className="team-dot" aria-hidden="true" />
      </div>
      <div className="score-value">{formatScore(score)}<small>pts</small></div>
      <ScoreProgress score={score} />
    </article>
  )
}
