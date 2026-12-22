import type { Score } from '../types';

interface ScoreBarProps {
  score: Score;
  target: number;
}

export default function ScoreBar({ score, target }: ScoreBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs uppercase tracking-[0.2em] text-base-content/60">
      <span>First to {target} wins</span>
      <div className="flex items-center gap-2">
        <span className="badge badge-success badge-outline badge-sm">You {score.wins}</span>
        <span className="badge badge-error badge-outline badge-sm">CPU {score.losses}</span>
        <span className="badge badge-warning badge-outline badge-sm">D {score.draws}</span>
      </div>
    </div>
  );
}
