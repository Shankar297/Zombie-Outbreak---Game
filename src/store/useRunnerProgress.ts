import { create } from 'zustand';
import { get, set } from 'idb-keyval';

export type CharacterId = string;
export type ThemeId = string;

export type PlayMode = 'horizontal' | 'vertical';

interface RunnerState {
  coins: number;
  bestScore: number;
  unlockedCharacters: CharacterId[];
  unlockedThemes: ThemeId[];
  playMode: PlayMode;
  setPlayMode: (mode: PlayMode) => void;
  addCoins: (amount: number) => void;
  updateBestScore: (score: number) => void;
  unlockCharacter: (charId: CharacterId, cost: number) => boolean;
  unlockTheme: (themeId: ThemeId, cost: number) => boolean;
  unlockCharacterWithAd: (charId: CharacterId) => void;
  unlockThemeWithAd: (themeId: ThemeId) => void;
  loadState: () => Promise<void>;
}

export const useRunnerProgress = create<RunnerState>((setStore, getStore) => ({
  coins: 0,
  bestScore: 0,
  unlockedCharacters: ['boy'],
  unlockedThemes: ['jungle'],
  playMode: 'horizontal',

  setPlayMode: async (mode: PlayMode) => {
    setStore({ playMode: mode });
    await set('runner_playMode', mode);
  },

  addCoins: async (amount: number) => {
    const newCoins = getStore().coins + amount;
    setStore({ coins: newCoins });
    await set('runner_coins', newCoins);
  },

  updateBestScore: async (score: number) => {
    const currentBest = getStore().bestScore;
    if (score > currentBest) {
      setStore({ bestScore: score });
      await set('runner_best', score);
    }
  },

  unlockCharacter: (charId: CharacterId, cost: number) => {
    const state = getStore();
    if (state.coins >= cost && !state.unlockedCharacters.includes(charId)) {
      const newCoins = state.coins - cost;
      const newUnlocked = [...state.unlockedCharacters, charId];
      setStore({ coins: newCoins, unlockedCharacters: newUnlocked });
      set('runner_coins', newCoins);
      set('runner_chars', newUnlocked);
      return true;
    }
    return false;
  },

  unlockTheme: (themeId: ThemeId, cost: number) => {
    const state = getStore();
    if (state.coins >= cost && !state.unlockedThemes.includes(themeId)) {
      const newCoins = state.coins - cost;
      const newUnlocked = [...state.unlockedThemes, themeId];
      setStore({ coins: newCoins, unlockedThemes: newUnlocked });
      set('runner_coins', newCoins);
      set('runner_themes', newUnlocked);
      return true;
    }
    return false;
  },

  unlockCharacterWithAd: async (charId: CharacterId) => {
    const state = getStore();
    if (!state.unlockedCharacters.includes(charId)) {
      const newUnlocked = [...state.unlockedCharacters, charId];
      setStore({ unlockedCharacters: newUnlocked });
      await set('runner_chars', newUnlocked);
    }
  },

  unlockThemeWithAd: async (themeId: ThemeId) => {
    const state = getStore();
    if (!state.unlockedThemes.includes(themeId)) {
      const newUnlocked = [...state.unlockedThemes, themeId];
      setStore({ unlockedThemes: newUnlocked });
      await set('runner_themes', newUnlocked);
    }
  },

  loadState: async () => {
    try {
      const coins = await get<number>('runner_coins');
      const best = await get<number>('runner_best');
      const chars = await get<CharacterId[]>('runner_chars');
      const themes = await get<ThemeId[]>('runner_themes');
      const playMode = await get<PlayMode>('runner_playMode');
      
      if (coins !== undefined) setStore({ coins });
      if (best !== undefined) setStore({ bestScore: best });
      if (chars) setStore({ unlockedCharacters: chars });
      if (themes) setStore({ unlockedThemes: themes });
      if (playMode) setStore({ playMode });
    } catch (e) {
      console.error('Failed to load runner progress:', e);
    }
  }
}));
