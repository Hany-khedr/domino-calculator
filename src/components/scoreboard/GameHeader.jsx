export default function GameHeader({ teamAName, teamBName, targetScore, mode = 'bessa', players = [] }) {
  return (
    <div className="game-header">
      <div>
        <p className="eyebrow">Live match</p>
        <h1>{mode === 'regular'
          ? players.map((player) => player.name).join(' · ')
          : <>{teamAName} <span>vs</span> {teamBName}</>}</h1>
      </div>
      <div className="game-meta">
        <div><span>Mode</span><strong>{mode === 'regular' ? 'Regular' : 'Bessa'}</strong></div>
        <div><span>Target</span><strong>{targetScore}</strong></div>
      </div>
    </div>
  )
}
