export type Outcome = 'win' | 'lose' | 'draw';

export type MatchResult = 'win' | 'lose';

export interface Move {
  id: string;
  name: string;
}

export type Phase = 'awaiting' | 'revealed';

export interface Round {
  seq: number;
  computerIndex: number;
  keyHex: string;
  commitment: string | null;
  userIndex: number | null;
}

export interface Score {
  wins: number;
  losses: number;
  draws: number;
}

export type VerifyState = 'idle' | 'checking' | 'verified' | 'failed';
