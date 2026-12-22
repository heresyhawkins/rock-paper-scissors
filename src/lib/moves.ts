import type { Move, Outcome } from '../types';
import { createId } from './id';

export const MIN_MOVES = 3;
export const DEFAULT_MOVE_NAMES: readonly string[] = ['Rock', 'Paper', 'Scissors'];

export function newMove(name: string): Move {
  return { id: createId(), name };
}

export function createDefaultMoves(): Move[] {
  return DEFAULT_MOVE_NAMES.map((name) => newMove(name));
}

export function normalizeMoveName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function isValidMoveCount(count: number): boolean {
  return Number.isInteger(count) && count >= MIN_MOVES && count % 2 === 1;
}

export function winSpan(count: number): number {
  if (!isValidMoveCount(count)) {
    throw new Error(`Move count must be an odd integer >= ${MIN_MOVES}, received ${count}`);
  }
  return (count - 1) / 2;
}

function mod(value: number, count: number): number {
  return ((value % count) + count) % count;
}

export function beats(winnerIndex: number, loserIndex: number, count: number): boolean {
  const distance = mod(winnerIndex - loserIndex, count);
  return distance >= 1 && distance <= winSpan(count);
}

export function movesBeatenBy(moves: readonly Move[], index: number): number[] {
  const count = moves.length;
  const span = winSpan(count);
  return moves.map((_, offset) => mod(index - 1 - offset, count)).slice(0, span);
}

export function movesBeating(moves: readonly Move[], index: number): number[] {
  const count = moves.length;
  const span = winSpan(count);
  return moves.map((_, offset) => mod(index + 1 + offset, count)).slice(0, span);
}

export function judge(userIndex: number, computerIndex: number, count: number): Outcome {
  const distance = mod(userIndex - computerIndex, count);
  if (distance === 0) {
    return 'draw';
  }
  return distance <= winSpan(count) ? 'win' : 'lose';
}

export interface RuleRow {
  index: number;
  name: string;
  beats: string[];
  losesTo: string[];
}

export function buildRuleTable(moves: readonly Move[]): RuleRow[] {
  return moves.map((move, index) => ({
    index,
    name: move.name,
    beats: movesBeatenBy(moves, index).map((i) => moves[i].name),
    losesTo: movesBeating(moves, index).map((i) => moves[i].name),
  }));
}

export interface MoveListValidation {
  valid: boolean;
  errors: string[];
  duplicateIds: string[];
  emptyIds: string[];
}

export function validateMoveList(moves: readonly Move[]): MoveListValidation {
  const errors: string[] = [];
  const duplicateIds: string[] = [];
  const emptyIds: string[] = [];

  if (!isValidMoveCount(moves.length)) {
    errors.push(
      `The game needs an odd number of moves, at least ${MIN_MOVES}. Current count: ${moves.length}.`,
    );
  }

  const byName = new Map<string, string[]>();
  for (const move of moves) {
    const normalized = normalizeMoveName(move.name);
    if (!normalized) {
      emptyIds.push(move.id);
      continue;
    }
    const key = normalized.toLowerCase();
    byName.set(key, [...(byName.get(key) ?? []), move.id]);
  }

  for (const ids of byName.values()) {
    if (ids.length > 1) {
      duplicateIds.push(...ids);
    }
  }

  if (emptyIds.length > 0) {
    errors.push('Every move needs a name.');
  }
  if (duplicateIds.length > 0) {
    errors.push('Move names must be unique — the HMAC commitment is calculated from the name.');
  }

  return { valid: errors.length === 0, errors, duplicateIds, emptyIds };
}
