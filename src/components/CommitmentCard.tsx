import CopyButton from './CopyButton';

interface CommitmentCardProps {
  commitment: string | null;
  revealed: boolean;
  moveCount: number;
}

export default function CommitmentCard({
  commitment,
  revealed,
  moveCount,
}: CommitmentCardProps) {
  return (
    <section
      className="panel-glass flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
      aria-label="Computer commitment"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="lock-badge" aria-hidden="true">
          {revealed ? '🔓' : '🔒'}
        </span>
        <div className="min-w-0">
          <div className="font-display text-[0.68rem] uppercase tracking-[0.28em] text-primary">
            {revealed ? 'Revealed — check it yourself' : 'Computer already locked its move'}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <code className="mono break-all text-[0.7rem] leading-relaxed text-base-content/80">
              {commitment ?? 'generating HMAC…'}
            </code>
            {commitment ? <CopyButton value={commitment} className="btn btn-ghost btn-xs" /> : null}
          </div>
          <p className="mt-1 text-[0.7rem] leading-relaxed text-base-content/60">
            HMAC-SHA256(secret key, computer move) out of {moveCount} possible moves. The key stays
            hidden until you pick.
          </p>
        </div>
      </div>
      <span
        className={`badge badge-outline whitespace-nowrap ${revealed ? 'badge-success' : 'badge-primary'}`}
      >
        {revealed ? 'committed ✔ revealed' : 'commitment published'}
      </span>
    </section>
  );
}
