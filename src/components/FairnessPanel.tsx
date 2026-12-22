import type { Round, VerifyState } from '../types';
import CopyButton from './CopyButton';

interface FairnessPanelProps {
  round: Round | null;
  computerMoveName: string | null;
  verifyState: VerifyState;
  onVerify: () => void;
}

const VERIFY_BADGE: Record<VerifyState, { className: string; label: string }> = {
  idle: { className: 'badge-ghost', label: 'not verified yet' },
  checking: { className: 'badge-info', label: 'recomputing HMAC…' },
  verified: { className: 'badge-success', label: 'HMAC matches ✓' },
  failed: { className: 'badge-error', label: 'mismatch ✗' },
};

export default function FairnessPanel({
  round,
  computerMoveName,
  verifyState,
  onVerify,
}: FairnessPanelProps) {
  const revealed = round !== null && round.userIndex !== null;
  const badge = VERIFY_BADGE[verifyState];

  return (
    <section className="panel-glass p-4" aria-label="Fairness proof">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-[0.7rem] uppercase tracking-[0.28em] text-primary">
          🛡 Provably fair round
        </h2>
        <span className={`badge badge-sm badge-outline ${badge.className}`}>{badge.label}</span>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="proof-field">
          <span className="proof-label">Commitment · published before your pick</span>
          <div className="flex items-start gap-1">
            <code className="mono break-all text-[0.68rem] leading-relaxed text-base-content/80">
              {round?.commitment ?? '—'}
            </code>
            {round?.commitment ? <CopyButton value={round.commitment} /> : null}
          </div>
        </div>

        <div className="proof-field">
          <span className="proof-label">Secret key · HMAC-SHA256 key</span>
          {revealed && round ? (
            <div className="flex items-start gap-1">
              <code className="mono break-all text-[0.68rem] leading-relaxed text-base-content/80">
                {round.keyHex}
              </code>
              <CopyButton value={round.keyHex} />
            </div>
          ) : (
            <code className="mono text-[0.68rem] text-base-content/50">
              hidden until you pick a move
            </code>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn btn-sm btn-outline btn-primary"
          onClick={onVerify}
          disabled={!revealed || verifyState === 'checking' || !computerMoveName}
        >
          {verifyState === 'checking' ? 'Recomputing…' : 'Recompute HMAC & verify'}
        </button>
        <p className="text-[0.7rem] text-base-content/60">
          {revealed && computerMoveName ? (
            <>
              HMAC-SHA256(key, <span className="text-base-content/85">“{computerMoveName}”</span>) must
              equal the commitment above. A mismatch would mean the computer changed its move.
            </>
          ) : (
            <>The key is revealed together with the computer move, so the commitment is binding.</>
          )}
        </p>
      </div>
    </section>
  );
}
