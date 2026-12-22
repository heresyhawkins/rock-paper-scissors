import type { MatchResult, Outcome, Score } from '../types';

interface ResultBannerProps {
  outcome: Outcome | null;
  matchResult: MatchResult | null;
  score: Score;
  target: number;
  userMoveName: string | null;
  computerMoveName: string | null;
  onNextRound: () => void;
  onNewGame: () => void;
}

const CLASS_BY_OUTCOME: Record<Outcome, string> = {
  win: 'result-win',
  lose: 'result-lose',
  draw: 'result-draw',
};

const WORD_BY_OUTCOME: Record<Outcome, string> = {
  win: 'You win',
  lose: 'You lose',
  draw: 'Draw',
};

export default function ResultBanner({
  outcome,
  matchResult,
  score,
  target,
  userMoveName,
  computerMoveName,
  onNextRound,
  onNewGame,
}: ResultBannerProps) {
  const roundDetail =
    outcome && userMoveName && computerMoveName
      ? outcome === 'win'
        ? `${userMoveName} beat ${computerMoveName} in the final round`
        : outcome === 'lose'
          ? `${computerMoveName} beat ${userMoveName} in the final round`
          : `the final round was a draw (${userMoveName})`
      : null;

  if (matchResult) {
    return (
      <section
        className={`result-banner ${matchResult === 'win' ? 'result-win' : 'result-lose'}`}
        aria-live="polite"
      >
        <p className="result-word">{matchResult === 'win' ? 'Match won' : 'Match lost'}</p>
        <p className="text-sm text-base-content/80">
          You {score.wins} : {score.losses} computer · first to {target} wins · draws {score.draws}
        </p>
        {roundDetail ? <p className="text-xs text-base-content/60">Final round: {roundDetail}</p> : null}
        <button type="button" className="btn btn-primary btn-sm mt-1" onClick={onNewGame}>
          ↻ New game
        </button>
      </section>
    );
  }

  if (!outcome || !userMoveName || !computerMoveName) {
    return (
      <section className="result-banner result-idle" aria-live="polite">
        <p className="font-display text-xs uppercase tracking-[0.3em]">Your move, challenger</p>
        <p className="text-sm text-base-content/60">
          Pick any move above — the computer has already committed to its own.
        </p>
      </section>
    );
  }

  const detail =
    outcome === 'win'
      ? `${userMoveName} beats ${computerMoveName}`
      : outcome === 'lose'
        ? `${computerMoveName} beats ${userMoveName}`
        : `Both sides picked ${userMoveName}`;

  return (
    <section className={`result-banner ${CLASS_BY_OUTCOME[outcome]}`} aria-live="polite">
      <p className="result-word">{WORD_BY_OUTCOME[outcome]}</p>
      <p className="text-sm text-base-content/80">{detail}</p>
      <button type="button" className="btn btn-primary btn-sm mt-1" onClick={onNextRound}>
        ▶ Next round
      </button>
    </section>
  );
}
