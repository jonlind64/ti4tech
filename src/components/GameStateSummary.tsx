interface Props { faction: string; researched: number; planned: number; researchable: number; goal: string | null; }

export function GameStateSummary({ faction, researched, planned, researchable, goal }: Props) {
  return <section className="game-summary" aria-label="Current game state"><strong>{faction}</strong><span>{researched} researched</span><span>{planned} planned</span><span>{researchable} researchable</span>{goal && <span>Goal: {goal}</span>}</section>;
}
