import { create } from 'zustand';
import { get, set } from 'idb-keyval';
import { LEVELS } from '../components/match3/levels';

export type Match3ThemeId = string;
export type Match3CandySetId = string;

interface Match3State {
  unlockedLevelId: number;
  levelStars: Record<number, number>; // levelId -> stars
  coins: number;
  unlockedThemes: Match3ThemeId[];
  unlockedCandySets: Match3CandySetId[];

  completeLevel: (levelId: number, stars: number) => Promise<void>;
  addCoins: (amount: number) => Promise<void>;
  unlockTheme: (themeId: Match3ThemeId, cost: number) => boolean;
  unlockCandySet: (setId: Match3CandySetId, cost: number) => boolean;
  unlockThemeWithAd: (themeId: Match3ThemeId) => void;
  unlockCandySetWithAd: (setId: Match3CandySetId) => void;
  loadState: () => Promise<void>;
}

export const useMatch3Progress = create<Match3State>((setStore, getStore) => ({
  unlockedLevelId: 1,
  levelStars: {},
  coins: 0,
  unlockedThemes: ['candy'],
  unlockedCandySets: ['fruits'],

  completeLevel: async (levelId: number, stars: number) => {
    const state = getStore();
    
    // Update stars if higher
    const currentStars = state.levelStars[levelId] || 0;
    const newLevelStars = { ...state.levelStars };
    if (stars > currentStars) {
      newLevelStars[levelId] = stars;
    }

    // Unlock next level
    let nextUnlocked = state.unlockedLevelId;
    if (levelId === state.unlockedLevelId && levelId < LEVELS.length) {
      nextUnlocked = levelId + 1;
    }

    setStore({ levelStars: newLevelStars, unlockedLevelId: nextUnlocked });
    
    await set('match3_stars', newLevelStars);
    await set('match3_unlocked', nextUnlocked);
  },

  addCoins: async (amount: number) => {
    const state = getStore();
    const newCoins = state.coins + amount;
    setStore({ coins: newCoins });
    await set('match3_coins', newCoins);
  },

  unlockTheme: (themeId: Match3ThemeId, cost: number) => {
    const state = getStore();
    if (state.coins >= cost && !state.unlockedThemes.includes(themeId)) {
      const newCoins = state.coins - cost;
      const newUnlocked = [...state.unlockedThemes, themeId];
      setStore({ coins: newCoins, unlockedThemes: newUnlocked });
      set('match3_coins', newCoins);
      set('match3_themes', newUnlocked);
      return true;
    }
    return false;
  },

  unlockCandySet: (setId: Match3CandySetId, cost: number) => {
    const state = getStore();
    if (state.coins >= cost && !state.unlockedCandySets.includes(setId)) {
      const newCoins = state.coins - cost;
      const newUnlocked = [...state.unlockedCandySets, setId];
      setStore({ coins: newCoins, unlockedCandySets: newUnlocked });
      set('match3_coins', newCoins);
      set('match3_candysets', newUnlocked);
      return true;
    }
    return false;
  },

  unlockThemeWithAd: async (themeId: Match3ThemeId) => {
    const state = getStore();
    if (!state.unlockedThemes.includes(themeId)) {
      const newUnlocked = [...state.unlockedThemes, themeId];
      setStore({ unlockedThemes: newUnlocked });
      await set('match3_themes', newUnlocked);
    }
  },

  unlockCandySetWithAd: async (setId: Match3CandySetId) => {
    const state = getStore();
    if (!state.unlockedCandySets.includes(setId)) {
      const newUnlocked = [...state.unlockedCandySets, setId];
      setStore({ unlockedCandySets: newUnlocked });
      await set('match3_candysets', newUnlocked);
    }
  },

  loadState: async () => {
    try {
      const unlocked = await get<number>('match3_unlocked');
      const stars = await get<Record<number, number>>('match3_stars');
      const coins = await get<number>('match3_coins');
      const themes = await get<Match3ThemeId[]>('match3_themes');
      const sets = await get<Match3CandySetId[]>('match3_candysets');
      
      if (unlocked) setStore({ unlockedLevelId: unlocked });
      if (stars) setStore({ levelStars: stars });
      if (coins !== undefined) setStore({ coins });
      if (themes) setStore({ unlockedThemes: themes });
      if (sets) setStore({ unlockedCandySets: sets });
    } catch (e) {
      console.error('Failed to load match3 progress:', e);
    }
  }
}));
