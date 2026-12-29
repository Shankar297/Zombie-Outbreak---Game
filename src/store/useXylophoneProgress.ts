import { create } from 'zustand';
import { get, set } from 'idb-keyval';

interface XylophoneState {
  unlockedSongs: string[];
  highScores: Record<string, number>;
  stars: number;
  unlockSong: (songId: string) => void;
  updateScore: (key: string, score: number) => void;
  addStars: (amount: number) => void;
  loadState: () => Promise<void>;
}

export const useXylophoneProgress = create<XylophoneState>((setStore, getStore) => ({
  unlockedSongs: ['twinkle'], // Default unlocked song
  highScores: {},
  stars: 0,

  unlockSong: async (songId: string) => {
    const state = getStore();
    if (!state.unlockedSongs.includes(songId)) {
      const newUnlocked = [...state.unlockedSongs, songId];
      setStore({ unlockedSongs: newUnlocked });
      await set('xylo_unlocked', newUnlocked);
    }
  },

  updateScore: async (key: string, score: number) => {
    const state = getStore();
    const currentBest = state.highScores[key] || 0;
    if (score > currentBest) {
      const newScores = { ...state.highScores, [key]: score };
      setStore({ highScores: newScores });
      await set('xylo_scores', newScores);
    }
  },

  addStars: async (amount: number) => {
    const state = getStore();
    const newStars = state.stars + amount;
    setStore({ stars: newStars });
    await set('xylo_stars', newStars);
  },

  loadState: async () => {
    try {
      const unlocked = await get<string[]>('xylo_unlocked');
      const scores = await get<Record<string, number>>('xylo_scores');
      const stars = await get<number>('xylo_stars');
      
      if (unlocked) setStore({ unlockedSongs: unlocked });
      if (scores) setStore({ highScores: scores });
      if (stars !== undefined) setStore({ stars: stars });
    } catch (e) {
      console.error('Failed to load xylophone progress:', e);
    }
  }
}));
