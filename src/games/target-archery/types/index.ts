export type GameState = 'LOADING' | 'READY' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';

export type BowType = 'OVERTHINKER' | 'DOER';

export interface StuckArrow {
  id: string;
  angle: number; // Angle relative to target zero (radians)
  radius: number; // Distance from target center
  isBullseye: boolean;
}

export interface ActiveArrow {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number; // Flight angle in radians
  isFlying: boolean;
  isShattered?: boolean; // True when arrow hits a line segment and shatters
  shatterX?: number;
  shatterY?: number;
  color: string; // Neon red or green glow
}

export interface ParticleItem {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number; // 1 to 0
  decay: number;
}

export interface FloatingIndicatorItem {
  id: string;
  x: number;
  y: number;
  text: string;
  isBullseye: boolean;
  opacity: number;
  scale: number;
  offsetY: number;
  life: number; // 0 to 1
}

export interface GapRange {
  startRatio: number; // 0 to 1
  widthRatio: number; // e.g. 0.22 (22% of screen)
}

export interface ObstacleLineRow {
  id: string;
  yRatio: number; // Y position ratio of container height
  speed: number; // Movement speed px/s
  direction: 1 | -1;
  offset: number; // Current horizontal offset px
  minOffset: number;
  maxOffset: number;
  gaps: GapRange[]; // Gaps on this row
}

export interface GameStats {
  score: number;
  highScore: number;
  combo: number;
  maxCombo: number;
  bullseyes: number;
  shots: number;
  hits: number;
  accuracy: number;
  difficulty: number;
  rotationSpeed: number;
  rotationDirection: 1 | -1;
  isMuted: boolean;
  maxShots: number; // Total shots per round (5)
  shotsRemaining: number; // Remaining shots out of 5
}
