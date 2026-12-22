import type { CSSProperties } from 'react';
import type { Move } from '../types';
import { emojiFor, hueFor } from '../lib/icon';
import { movesBeatenBy } from '../lib/moves';

interface MoveGridProps {
  moves: readonly Move[];
  locked: boolean;
  chosenIndex: number | null;
  onPick: (index: number) => void;
}

export default function MoveGrid({ moves, locked, chosenIndex, onPick }: MoveGridProps) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {moves.map((move, index) => {
        const beaten = movesBeatenBy(moves, index).map((i) => moves[i].name);
        const chosen = chosenIndex === index;
        const dimmed = locked && chosenIndex !== null && !chosen;

        return (
          <button
            key={move.id}
            type="button"
            className={`move-card ${chosen ? 'is-chosen' : ''} ${dimmed ? 'is-dimmed' : ''}`}
            style={{ '--hue': hueFor(move.name) } as CSSProperties}
            onClick={() => onPick(index)}
            disabled={locked}
            aria-pressed={chosen}
            aria-label={`Play ${move.name}`}
            title={`${move.name} beats ${beaten.join(', ')}`}
          >
            <span className="move-emoji" aria-hidden="true">
              {emojiFor(move.name)}
            </span>
            <span className="move-name">{move.name}</span>
            <span className="move-hint">beats {beaten.length}</span>
          </button>
        );
      })}
    </div>
  );
}
