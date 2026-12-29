import { create } from 'zustand';
import { get, set } from 'idb-keyval';

export type Difficulty = string;
export type MazeCharacterId = string;
export type MazeThemeId = string;
export type MazeShapeId = 'square' | 'rectangle';

interface MazeState {
  unlockedDifficulties: Difficulty[];
  bestTimes: Record<Difficulty, number | null>;
  stars: number;
  coins: number;
  unlockedCharacters: MazeCharacterId[];
  unlockedThemes: MazeThemeId[];
  unlockedShapes: MazeShapeId[];
  
  unlockDifficulty: (level: Difficulty) => void;
  updateBestTime: (level: Difficulty, time: number) => void;
  addStars: (amount: number) => void;
  addCoins: (amount: number) => void;
  unlockCharacter: (charId: MazeCharacterId, cost: number) => boolean;
  unlockTheme: (themeId: MazeThemeId, cost: number) => boolean;
  unlockCharacterWithAd: (charId: MazeCharacterId) => void;
  unlockThemeWithAd: (themeId: MazeThemeId) => void;
  unlockShapeWithAd: (shapeId: MazeShapeId) => void;
  unlockDifficultyWithAd: (level: Difficulty) => void;
  loadState: () => Promise<void>;
}

export const useMazeProgress = create<MazeState>((setStore, getStore) => ({
  unlockedDifficulties: ['easy'],
  bestTimes: {
    easy: null,
    medium: null,
    hard: null,
    expert: null
  },
  stars: 0,
  coins: 0,
  unlockedCharacters: ['monkey'],
  unlockedThemes: ['jungle'],
  unlockedShapes: ['square'],

  unlockDifficulty: async (level: Difficulty) => {
    const state = getStore();
    if (!state.unlockedDifficulties.includes(level)) {
      const newUnlocked = [...state.unlockedDifficulties, level];
      setStore({ unlockedDifficulties: newUnlocked });
      await set('maze_unlocked', newUnlocked);
    }
  },

  updateBestTime: async (level: Difficulty, time: number) => {
    const state = getStore();
    const currentBest = state.bestTimes[level];
    if (currentBest === null || time < currentBest) {
      const newTimes = { ...state.bestTimes, [level]: time };
      setStore({ bestTimes: newTimes });
      await set('maze_best_times', newTimes);
    }
  },

  addStars: async (amount: number) => {
    const state = getStore();
    const newStars = state.stars + amount;
    setStore({ stars: newStars });
    await set('maze_stars', newStars);
  },

  addCoins: async (amount: number) => {
    const state = getStore();
    const newCoins = state.coins + amount;
    setStore({ coins: newCoins });
    await set('maze_coins', newCoins);
  },

  unlockCharacter: (charId: MazeCharacterId, cost: number) => {
    const state = getStore();
    if (state.coins >= cost && !state.unlockedCharacters.includes(charId)) {
      const newCoins = state.coins - cost;
      const newUnlocked = [...state.unlockedCharacters, charId];
      setStore({ coins: newCoins, unlockedCharacters: newUnlocked });
      set('maze_coins', newCoins);
      set('maze_chars', newUnlocked);
      return true;
    }
    return false;
  },

  unlockTheme: (themeId: MazeThemeId, cost: number) => {
    const state = getStore();
    if (state.coins >= cost && !state.unlockedThemes.includes(themeId)) {
      const newCoins = state.coins - cost;
      const newUnlocked = [...state.unlockedThemes, themeId];
      setStore({ coins: newCoins, unlockedThemes: newUnlocked });
      set('maze_coins', newCoins);
      set('maze_themes', newUnlocked);
      return true;
    }
    return false;
  },

  unlockCharacterWithAd: async (charId: MazeCharacterId) => {
    const state = getStore();
    if (!state.unlockedCharacters.includes(charId)) {
      const newUnlocked = [...state.unlockedCharacters, charId];
      setStore({ unlockedCharacters: newUnlocked });
      await set('maze_chars', newUnlocked);
    }
  },

  unlockThemeWithAd: async (themeId: MazeThemeId) => {
    const state = getStore();
    if (!state.unlockedThemes.includes(themeId)) {
      const newUnlocked = [...state.unlockedThemes, themeId];
      setStore({ unlockedThemes: newUnlocked });
      await set('maze_themes', newUnlocked);
    }
  },

  unlockShapeWithAd: async (shapeId: MazeShapeId) => {
    const state = getStore();
    if (!state.unlockedShapes.includes(shapeId)) {
      const newUnlocked = [...state.unlockedShapes, shapeId];
      setStore({ unlockedShapes: newUnlocked });
      await set('maze_shapes', newUnlocked);
    }
  },

  unlockDifficultyWithAd: async (level: Difficulty) => {
    const state = getStore();
    if (!state.unlockedDifficulties.includes(level)) {
      const newUnlocked = [...state.unlockedDifficulties, level];
      setStore({ unlockedDifficulties: newUnlocked });
      await set('maze_unlocked', newUnlocked);
    }
  },

  loadState: async () => {
    try {
      const unlocked = await get<Difficulty[]>('maze_unlocked');
      const times = await get<Record<Difficulty, number | null>>('maze_best_times');
      const stars = await get<number>('maze_stars');
      const coins = await get<number>('maze_coins');
      const chars = await get<MazeCharacterId[]>('maze_chars');
      const themes = await get<MazeThemeId[]>('maze_themes');
      const shapes = await get<MazeShapeId[]>('maze_shapes');
      
      if (unlocked) setStore({ unlockedDifficulties: unlocked });
      if (times) setStore({ bestTimes: times });
      if (stars !== undefined) setStore({ stars: stars });
      if (coins !== undefined) setStore({ coins: coins });
      if (chars) setStore({ unlockedCharacters: chars });
      if (themes) setStore({ unlockedThemes: themes });
      if (shapes) setStore({ unlockedShapes: shapes });
    } catch (e) {
      console.error('Failed to load maze progress:', e);
    }
  }
}));
