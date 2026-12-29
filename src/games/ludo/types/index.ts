export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

export interface Token {
  id: string;
  color: PlayerColor;
  position: number; // -1 means base, 0-51 path, 52-56 home path, 57 home
  isSafe: boolean;
  visualX: number; // For rendering animations
  visualY: number;
  emoji?: string;
}

export type AIDifficulty = 'easy' | 'medium' | 'hard';

export interface Player {
  id: string;
  name: string;
  color: PlayerColor;
  isAI: boolean;
  aiDifficulty?: AIDifficulty;
  emoji?: string;
  tokens: Token[];
  hasFinished: boolean;
}

export interface ActiveEmoji {
  id: string;
  emoji: string;
  playerColor: PlayerColor;
  timestamp: number;
}

export interface PlayerStats {
  captures: number;
  sixes: number;
  tokensHome: number;
}

export interface GameState {
  players: Player[];
  currentTurn: PlayerColor;
  hasRolled: boolean;
  diceValue: number;
  isRolling: boolean;
  status: 'idle' | 'playing' | 'gameover';
  winner: PlayerColor | null;
  hintsEnabled: boolean;
  emojis: ActiveEmoji[];
  stats: Record<string, PlayerStats>;
}

export interface Vector2 {
  x: number;
  y: number;
}
