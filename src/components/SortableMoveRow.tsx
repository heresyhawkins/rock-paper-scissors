import type { CSSProperties } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Move } from '../types';
import { emojiFor } from '../lib/icon';

interface SortableMoveRowProps {
  move: Move;
  index: number;
  total: number;
  hasError: boolean;
  canRemove: boolean;
  onRename: (id: string, name: string) => void;
  onRegenerate: (id: string) => void;
  onRemove: (id: string) => void;
  onShift: (id: string, direction: -1 | 1) => void;
}

export default function SortableMoveRow({
  move,
  index,
  total,
  hasError,
  canRemove,
  onRename,
  onRegenerate,
  onRemove,
  onShift,
}: SortableMoveRowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: move.id });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : undefined,
    opacity: isDragging ? 0.9 : 1,
  };

  return (
    <li ref={setNodeRef} style={style} className={`move-row ${hasError ? 'has-error' : ''}`}>
      <button
        ref={setActivatorNodeRef}
        type="button"
        className="drag-handle"
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${move.name || `move ${index + 1}`}`}
        title="Drag to reorder"
      >
        ⠿
      </button>

      <span className="move-index" aria-hidden="true">
        {index + 1}
      </span>
      <span className="row-emoji" aria-hidden="true">
        {emojiFor(move.name)}
      </span>

      <input
        type="text"
        className={`input input-sm input-bordered min-w-0 flex-1 ${hasError ? 'input-error' : ''}`}
        value={move.name}
        onChange={(event) => onRename(move.id, event.target.value)}
        maxLength={40}
        placeholder="Move name"
        aria-label={`Name of move ${index + 1}`}
        aria-invalid={hasError}
      />

      <div className="flex shrink-0 items-center">
        <button
          type="button"
          className="btn btn-ghost btn-xs"
          onClick={() => onRegenerate(move.id)}
          title="Random nice name"
          aria-label={`Generate a random name for move ${index + 1}`}
        >
          🎲
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-xs"
          onClick={() => onShift(move.id, -1)}
          disabled={index === 0}
          title="Move up"
          aria-label={`Move ${move.name || `move ${index + 1}`} up`}
        >
          ▲
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-xs"
          onClick={() => onShift(move.id, 1)}
          disabled={index === total - 1}
          title="Move down"
          aria-label={`Move ${move.name || `move ${index + 1}`} down`}
        >
          ▼
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-xs text-error"
          onClick={() => onRemove(move.id)}
          disabled={!canRemove}
          title={canRemove ? 'Remove this move' : 'The game needs at least 3 moves'}
          aria-label={`Remove move ${index + 1}`}
        >
          ✕
        </button>
      </div>
    </li>
  );
}
