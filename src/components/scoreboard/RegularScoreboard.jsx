export default function RegularScoreboard({ players, targetScore }) {
  return (
    <section
      className={`regular-scoreboard player-count-${players.length}`}
      aria-label="Regular player scores"
    >
      {players.map((player, index) => {
        const progress = Math.min(100, Math.round((player.totalScore / targetScore) * 100))

        return (
          <article className={`regular-score-card player-accent-${(index % 4) + 1}`} key={player.id}>
            <div className="regular-score-card-top">
              <div>
                <p>Player {index + 1}</p>
                <h2>{player.name}</h2>
              </div>
              <span className="regular-player-dot" aria-hidden="true" />
            </div>
            <div className="regular-score-value">
              {player.totalScore}<small>pts</small>
            </div>
            <div className="progress-wrap">
              <div className="progress-label"><span>Progress</span><strong>{progress}%</strong></div>
              <div className="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax={targetScore} aria-valuenow={Math.min(player.totalScore, targetScore)}>
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
}
