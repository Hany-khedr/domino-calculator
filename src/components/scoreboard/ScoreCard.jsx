import { formatScore, getBessaLosingWarningPoints } from '../../utils/scoreCalculator.js'
import ScoreProgress from './ScoreProgress.jsx'

export default function ScoreCard({ teamName, score, teamKey, isActive }) {
  const pointsToLose = isActive ? getBessaLosingWarningPoints(score) : null
  const warningLevel = pointsToLose !== null
    ? pointsToLose <= 10 ? 'urgent' : 'approaching'
    : null

  return (
    <article className={`score-card team-${teamKey.toLowerCase()}${warningLevel ? ` losing-${warningLevel}` : ''}`}>
      <div className="score-card-top">
        <div>
          <p>Team {teamKey}</p>
          <h2>{teamName}</h2>
        </div>
        <span className="team-dot" aria-hidden="true" />
      </div>
      <div className="score-value" aria-label={formatScore(score)}>
        <span className="score-number">{score.scoreBeforeDeductions}</span>
        {score.pendingDeductions > 0 && (
          <span className="score-deductions" aria-hidden="true">{'X'.repeat(score.pendingDeductions)}</span>
        )}
        <small>pts</small>
      </div>
      {pointsToLose !== null && (
        <p className={`losing-warning losing-warning-${warningLevel}`} role="status">
          <span aria-hidden="true">!</span>
          {teamName} is {pointsToLose} {pointsToLose === 1 ? 'point' : 'points'} from losing
        </p>
      )}
      <ScoreProgress score={score} />
    </article>
  )
}
