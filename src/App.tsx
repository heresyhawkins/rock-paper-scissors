import { useCallback, useEffect, useRef, useState } from 'react';
import CommitmentCard from './components/CommitmentCard';
import ComputerCard from './components/ComputerCard';
import FairnessPanel from './components/FairnessPanel';
import Header from './components/Header';
import MoveGrid from './components/MoveGrid';
import ResultBanner from './components/ResultBanner';
import ScoreBar from './components/ScoreBar';
import SettingsDialog from './components/SettingsDialog';
import { commitMove, randomIndex, randomKeyHex, verifyCommitment } from './lib/fair';
import { createDefaultMoves, judge } from './lib/moves';
import type { MatchResult, Move, Outcome, Phase, Round, Score, VerifyState } from './types';

function makeRound(moveCount: number, seq: number): Round {
  return {
    seq,
    computerIndex: randomIndex(moveCount),
    keyHex: randomKeyHex(),
    commitment: null,
    userIndex: null,
  };
}

const INITIAL_SCORE: Score = { wins: 0, losses: 0, draws: 0 };

export default function App() {
  const seqRef = useRef(0);
  const [moves, setMoves] = useState<Move[]>(createDefaultMoves);
  const [round, setRound] = useState<Round>(() => makeRound(moves.length, ++seqRef.current));
  const [phase, setPhase] = useState<Phase>('awaiting');
  const [score, setScore] = useState<Score>(INITIAL_SCORE);
  const [verifyState, setVerifyState] = useState<VerifyState>('idle');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [target, setTarget] = useState(3);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [fairnessError, setFairnessError] = useState<string | null>(null);

  const startRound = useCallback((list: readonly Move[]) => {
    seqRef.current += 1;
    setRound(makeRound(list.length, seqRef.current));
    setPhase('awaiting');
    setVerifyState('idle');
  }, []);

  useEffect(() => {
    if (round.commitment !== null) {
      return;
    }
    const moveName = moves[round.computerIndex]?.name;
    if (!moveName) {
      return;
    }
    let cancelled = false;
    commitMove(round.keyHex, moveName)
      .then((commitment) => {
        if (cancelled) {
          return;
        }
        setRound((current) => (current.seq === round.seq ? { ...current, commitment } : current));
        setFairnessError(null);
      })
      .catch(() => {
        if (!cancelled) {
          setFairnessError(
            'Web Crypto is unavailable in this context. Open the app over https:// or http://localhost to get provably fair rounds.',
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [moves, round]);

  const playMove = useCallback(
    (index: number) => {
      if (phase !== 'awaiting' || round.commitment === null || matchResult !== null) {
        return;
      }
      const outcome = judge(index, round.computerIndex, moves.length);
      const nextScore: Score =
        outcome === 'win'
          ? { ...score, wins: score.wins + 1 }
          : outcome === 'lose'
            ? { ...score, losses: score.losses + 1 }
            : { ...score, draws: score.draws + 1 };

      setRound((current) => ({ ...current, userIndex: index }));
      setPhase('revealed');
      setVerifyState('idle');
      setScore(nextScore);

      if (nextScore.wins >= target) {
        setMatchResult('win');
      } else if (nextScore.losses >= target) {
        setMatchResult('lose');
      }
    },
    [matchResult, moves.length, phase, round.commitment, round.computerIndex, score, target],
  );

  const handleVerify = useCallback(async () => {
    const computerName = moves[round.computerIndex]?.name;
    if (round.commitment === null || round.userIndex === null || !computerName) {
      return;
    }
    setVerifyState('checking');
    try {
      const ok = await verifyCommitment({
        keyHex: round.keyHex,
        moveName: computerName,
        commitment: round.commitment,
      });
      setVerifyState(ok ? 'verified' : 'failed');
    } catch {
      setVerifyState('failed');
    }
  }, [moves, round]);

  const handleSaveSettings = useCallback(
    (nextMoves: Move[]) => {
      setMoves(nextMoves);
      setSettingsOpen(false);
      startRound(nextMoves);
    },
    [startRound],
  );

  const handleTargetChange = useCallback(
    (next: number) => {
      setTarget(next);
      setScore(INITIAL_SCORE);
      setMatchResult(null);
      startRound(moves);
    },
    [moves, startRound],
  );

  const startNewGame = useCallback(() => {
    setScore(INITIAL_SCORE);
    setMatchResult(null);
    startRound(moves);
  }, [moves, startRound]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (settingsOpen || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (event.key === 'n' || event.key === 'N') {
        if (matchResult !== null) {
          event.preventDefault();
          startNewGame();
        } else if (phase === 'revealed') {
          event.preventDefault();
          startRound(moves);
        }
        return;
      }
      const digit = Number.parseInt(event.key, 10);
      if (Number.isNaN(digit) || digit < 1 || digit > moves.length) {
        return;
      }
      event.preventDefault();
      playMove(digit - 1);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [matchResult, moves, phase, playMove, settingsOpen, startNewGame, startRound]);

  const revealed = phase === 'revealed' && round.userIndex !== null;
  const userMove = round.userIndex !== null ? moves[round.userIndex] ?? null : null;
  const computerMove = revealed ? moves[round.computerIndex] ?? null : null;
  const outcome: Outcome | null =
    round.userIndex !== null ? judge(round.userIndex, round.computerIndex, moves.length) : null;

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        target={target}
        onTargetChange={handleTargetChange}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-5 sm:px-6">
        <ScoreBar score={score} target={target} />

        <CommitmentCard
          commitment={round.commitment}
          revealed={revealed}
          moveCount={moves.length}
        />

        {fairnessError ? (
          <div className="alert alert-error py-2 text-xs" role="alert">
            <span>{fairnessError}</span>
          </div>
        ) : null}

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-start">
          <section className="panel-glass p-4 sm:p-5" aria-label="Your moves">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-[0.7rem] uppercase tracking-[0.28em] text-base-content/80">
                Your move
              </h2>
              <span className="text-[0.66rem] uppercase tracking-[0.18em] text-base-content/45">
                keys 1–{Math.min(moves.length, 9)} · N = next round
              </span>
            </div>
            <MoveGrid
              moves={moves}
              locked={revealed || round.commitment === null || matchResult !== null}
              chosenIndex={round.userIndex}
              onPick={playMove}
            />
          </section>

          <section className="panel-glass flex flex-col items-center gap-3 p-4" aria-label="Computer">
            <h2 className="font-display text-[0.7rem] uppercase tracking-[0.28em] text-base-content/80">
              Computer
            </h2>
            <ComputerCard move={computerMove} revealed={revealed} />
            <p className="text-center text-[0.66rem] leading-relaxed text-base-content/55">
              {revealed ? 'Locked by HMAC before your pick' : 'Move locked & committed'}
            </p>
          </section>
        </div>

        <ResultBanner
          outcome={outcome}
          matchResult={matchResult}
          score={score}
          target={target}
          userMoveName={userMove?.name ?? null}
          computerMoveName={computerMove?.name ?? null}
          onNextRound={() => startRound(moves)}
          onNewGame={startNewGame}
        />

        <FairnessPanel
          round={round}
          computerMoveName={computerMove?.name ?? null}
          verifyState={verifyState}
          onVerify={handleVerify}
        />

        <footer className="mt-auto pt-2 text-center text-[0.66rem] uppercase tracking-[0.2em] text-base-content/40">
          Rock Paper Scissors · {moves.length} moves · everything runs in your browser · nothing is
          stored
        </footer>
      </main>

      <SettingsDialog
        open={settingsOpen}
        moves={moves}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
      />
    </div>
  );
}
