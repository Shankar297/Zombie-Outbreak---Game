import { create } from 'zustand';

export type GameState = 'MENU' | 'PLAYING' | 'AIMING' | 'FLYING' | 'HIT' | 'LEVEL_COMPLETE' | 'GAME_OVER';

export interface LevelConfig {
  id: number;
  name: string;
  targetDistance: number; // meters
  arrows: number;
  targetScore: number;
  windMin: number; // m/s
  windMax: number; // m/s
  isMovingTarget: boolean;
  targetSpeed?: number;
}

export interface HitRecord {
  score: number;
  x: number;
  y: number;
  isBullseye: boolean;
  distanceFromCenter: number;
}

interface ArcheryState {
  status: GameState;
  currentLevel: number;
  score: number;
  levelScore: number;
  arrowsRemaining: number;
  totalArrows: number;
  windSpeed: number; // m/s
  windAngle: number; // degrees (0 = from right to left, 90 = top to bottom, etc)
  lastHit: HitRecord | null;
  hitHistory: HitRecord[];
  
  // Controls & Aiming state
  aimOffset: { x: number; y: number }; // normalized -1 to 1
  pullAmount: number; // 0 to 1
  
  // Actions
  setStatus: (status: GameState) => void;
  startLevel: (levelIndex: number) => void;
  setAimOffset: (offset: { x: number; y: number }) => void;
  setPullAmount: (amount: number) => void;
  recordHit: (hit: HitRecord) => void;
  nextLevel: () => void;
  retryLevel: () => void;
  randomizeWind: (min: number, max: number) => void;
}

export const useArcheryStore = create<ArcheryState>((set, get) => ({
  status: 'MENU',
  currentLevel: 1,
  score: 0,
  levelScore: 0,
  arrowsRemaining: 5,
  totalArrows: 5,
  windSpeed: 1.2,
  windAngle: 45,
  lastHit: null,
  hitHistory: [],
  aimOffset: { x: 0, y: 0 },
  pullAmount: 0,

  setStatus: (status) => set({ status }),

  startLevel: (levelIndex) => {
    set({
      status: 'PLAYING',
      currentLevel: levelIndex,
      levelScore: 0,
      arrowsRemaining: 5,
      totalArrows: 5,
      lastHit: null,
      hitHistory: [],
      aimOffset: { x: 0, y: 0 },
      pullAmount: 0,
    });
    get().randomizeWind(0.5, levelIndex * 1.5);
  },

  setAimOffset: (offset) => set({ aimOffset: offset }),

  setPullAmount: (amount) => set({ pullAmount: amount }),

  recordHit: (hit) => {
    const { levelScore, score, arrowsRemaining, hitHistory } = get();
    const newLevelScore = levelScore + hit.score;
    const newTotalScore = score + hit.score;
    const newArrows = arrowsRemaining - 1;
    const newHistory = [...hitHistory, hit];

    set({
      lastHit: hit,
      hitHistory: newHistory,
      levelScore: newLevelScore,
      score: newTotalScore,
      arrowsRemaining: newArrows,
      status: 'HIT',
    });
  },

  nextLevel: () => {
    const { currentLevel } = get();
    get().startLevel(currentLevel + 1);
  },

  retryLevel: () => {
    const { currentLevel } = get();
    get().startLevel(currentLevel);
  },

  randomizeWind: (min, max) => {
    const speed = parseFloat((min + Math.random() * (max - min)).toFixed(1));
    const angle = Math.floor(Math.random() * 360);
    set({ windSpeed: speed, windAngle: angle });
  },
}));
