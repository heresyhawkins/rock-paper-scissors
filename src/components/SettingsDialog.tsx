import { useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { Move } from '../types';
import {
  MIN_MOVES,
  buildRuleTable,
  createDefaultMoves,
  newMove,
  normalizeMoveName,
  validateMoveList,
  winSpan,
} from '../lib/moves';
import { generateNiceName, generateReplacementName } from '../lib/names';
import Modal from './Modal';
import SortableMoveRow from './SortableMoveRow';

interface SettingsDialogProps {
  open: boolean;
  moves: readonly Move[];
  onClose: () => void;
  onSave: (moves: Move[]) => void;
}

export default function SettingsDialog({ open, moves, onClose, onSave }: SettingsDialogProps) {
  const [draft, setDraft] = useState<Move[]>(() => moves.map((move) => ({ ...move })));

  useEffect(() => {
    if (open) {
      setDraft(moves.map((move) => ({ ...move })));
    }
  }, [open, moves]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const validation = useMemo(() => validateMoveList(draft), [draft]);
  const errorIds = useMemo(
    () => new Set([...validation.duplicateIds, ...validation.emptyIds]),
    [validation],
  );
  const rulePreview = useMemo(
    () => (validation.valid ? buildRuleTable(draft) : []),
    [draft, validation.valid],
  );

  const updateName = (id: string, name: string) => {
    setDraft((items) => items.map((item) => (item.id === id ? { ...item, name } : item)));
  };

  const regenerate = (id: string) => {
    setDraft((items) =>
      items.map((item) =>
        item.id === id
          ? { ...item, name: generateReplacementName(items.map((entry) => entry.name), item.name) }
          : item,
      ),
    );
  };

  const remove = (id: string) => {
    setDraft((items) => (items.length > MIN_MOVES ? items.filter((item) => item.id !== id) : items));
  };

  const add = () => {
    setDraft((items) => [...items, newMove(generateNiceName(items.map((item) => item.name)))]);
  };

  const shift = (id: string, direction: -1 | 1) => {
    setDraft((items) => {
      const from = items.findIndex((item) => item.id === id);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= items.length) {
        return items;
      }
      return arrayMove(items, from, to);
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }
    setDraft((items) => {
      const from = items.findIndex((item) => item.id === active.id);
      const to = items.findIndex((item) => item.id === over.id);
      if (from < 0 || to < 0) {
        return items;
      }
      return arrayMove(items, from, to);
    });
  };

  const handleSave = () => {
    if (!validation.valid) {
      return;
    }
    onSave(
      draft.map((item) => ({
        ...item,
        name: normalizeMoveName(item.name),
      })),
    );
  };

  const resetToDefault = () => setDraft(createDefaultMoves());

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Game settings"
      subtitle="Pick any odd number of moves (3 or more). The list order defines who beats whom."
      size="lg"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs uppercase tracking-[0.2em] text-base-content/60">
          {draft.length} moves · each beats {validation.valid ? winSpan(draft.length) : '…'}
        </p>
        <button type="button" className="btn btn-sm btn-outline btn-primary" onClick={add}>
          + Add move
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis]}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={draft.map((item) => item.id)} strategy={verticalListSortingStrategy}>
          <ul className="mt-3 flex flex-col gap-2">
            {draft.map((move, index) => (
              <SortableMoveRow
                key={move.id}
                move={move}
                index={index}
                total={draft.length}
                hasError={errorIds.has(move.id)}
                canRemove={draft.length > MIN_MOVES}
                onRename={updateName}
                onRegenerate={regenerate}
                onRemove={remove}
                onShift={shift}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>

      <p className="mt-2 text-[0.7rem] leading-relaxed text-base-content/55">
        Drag the ⠿ handle (or use ▲▼, keyboard friendly) to reorder. Each move beats the{' '}
        {validation.valid ? winSpan(draft.length) : '(n−1)/2'} moves directly above it in the circle, so
        the relation is non-transitive and no move is strictly the strongest.
      </p>

      {validation.errors.length > 0 ? (
        <div className="alert alert-warning mt-3 py-2 text-xs" role="alert">
          <span className="flex-1">{validation.errors.join(' ')}</span>
          {draft.length % 2 === 0 ? (
            <button type="button" className="btn btn-xs btn-warning" onClick={add}>
              Add one more move
            </button>
          ) : null}
        </div>
      ) : null}

      {rulePreview.length > 0 ? (
        <details className="collapse collapse-arrow mt-3 border border-base-content/10 bg-base-200/40">
          <summary className="collapse-title font-display text-[0.68rem] uppercase tracking-[0.25em]">
            Rule preview
          </summary>
          <div className="collapse-content">
            <ul className="flex flex-col gap-1 text-xs">
              {rulePreview.map((row) => (
                <li key={`${row.index}-${row.name}`} className="flex flex-wrap items-center gap-1">
                  <span className="badge badge-sm badge-neutral">{row.name}</span>
                  <span className="text-base-content/50">beats</span>
                  {row.beats.map((name) => (
                    <span key={name} className="badge badge-sm badge-success badge-outline">
                      {name}
                    </span>
                  ))}
                  <span className="text-base-content/50">loses to</span>
                  {row.losesTo.map((name) => (
                    <span key={name} className="badge badge-sm badge-error badge-outline">
                      {name}
                    </span>
                  ))}
                </li>
              ))}
            </ul>
          </div>
        </details>
      ) : null}

      <div className="modal-action flex-wrap">
        <button type="button" className="btn btn-sm btn-ghost" onClick={resetToDefault}>
          Reset to Rock/Paper/Scissors
        </button>
        <button type="button" className="btn btn-sm btn-ghost" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-sm btn-primary"
          onClick={handleSave}
          disabled={!validation.valid}
        >
          Save &amp; start new round
        </button>
      </div>
    </Modal>
  );
}
