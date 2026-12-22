import { useEffect, useState } from 'react';

interface HeaderProps {
  target: number;
  onTargetChange: (value: number) => void;
  onOpenSettings: () => void;
}

export default function Header({ target, onTargetChange, onOpenSettings }: HeaderProps) {
  const [draft, setDraft] = useState(String(target));

  useEffect(() => {
    setDraft(String(target));
  }, [target]);

  const commitTarget = () => {
    const parsed = Number.parseInt(draft, 10);
    const next = Number.isNaN(parsed) ? target : Math.min(Math.max(parsed, 1), 25);
    setDraft(String(next));
    if (next !== target) {
      onTargetChange(next);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-base-content/10 bg-base-100/70 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="logo-badge shrink-0" aria-hidden="true">
            <span>✊</span>
            <span>✋</span>
            <span>✌️</span>
          </span>
          <h1 className="font-display neon-title min-w-0 truncate text-[0.8rem] uppercase leading-tight tracking-[0.14em] sm:text-base sm:tracking-[0.22em]">
            Rock Paper Scissors
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="target-control" htmlFor="target-wins">
            <span>First to</span>
            <input
              id="target-wins"
              type="number"
              min={1}
              max={25}
              inputMode="numeric"
              className="target-input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={commitTarget}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.currentTarget.blur();
                }
              }}
              aria-label="Wins needed to win the match"
            />
            <span>wins</span>
          </label>

          <button type="button" className="btn btn-sm btn-primary" onClick={onOpenSettings}>
            ⚙ Settings
          </button>
        </div>
      </div>
    </header>
  );
}
