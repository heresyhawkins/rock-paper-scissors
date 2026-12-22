import type { CSSProperties } from 'react';
import type { Move } from '../types';
import { emojiFor, hueFor } from '../lib/icon';

interface ComputerCardProps {
  move: Move | null;
  revealed: boolean;
}

export default function ComputerCard({ move, revealed }: ComputerCardProps) {
  if (!revealed || !move) {
    return (
      <div className="card-back" role="img" aria-label="Computer move is hidden until you pick">
        <span className="card-back-symbol" aria-hidden="true">
          ?
        </span>
      </div>
    );
  }

  return (
    <div
      className="move-card is-computer flip-in"
      style={{ '--hue': hueFor(move.name) } as CSSProperties}
    >
      <span className="move-emoji" aria-hidden="true">
        {emojiFor(move.name)}
      </span>
      <span className="move-name">{move.name}</span>
    </div>
  );
}
