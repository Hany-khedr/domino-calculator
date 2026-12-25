export default function GameHeader({ teamAName, teamBName, targetScore }) {
  return (
    <div className="game-header">
      <div>
        <p className="eyebrow">Live match</p>
        <h1>{teamAName} <span>vs</span> {teamBName}</h1>
      </div>
      <div className="game-meta">
        <div><span>Mode</span><strong>Bessa</strong></div>
        <div><span>Target</span><strong>{targetScore}</strong></div>
      </div>
    </div>
  )
}
