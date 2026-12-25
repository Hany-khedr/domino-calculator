import { calculateProgress } from '../../utils/scoreCalculator.js'

export default function ScoreProgress({ score }) {
  const progress = calculateProgress(score)

  return (
    <div className="progress-wrap">
      <div className="progress-label"><span>Progress</span><strong>{progress}%</strong></div>
      <div className="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="151" aria-valuenow={Math.min(score.scoreBeforeDeductions, 151)}>
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
    </div>
  )
}
