import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AIDifficulty } from '../types';

interface PlayerConfig {
  name: string;
  isAI: boolean;
  difficulty?: AIDifficulty;
  emoji?: string;
}

interface LudoState {
  playersConfig: PlayerConfig[];
  gameState: 'idle' | 'playing' | 'gameover';
  activeThemeId: string;
  startGame: (configs: PlayerConfig[]) => void;
  resetGame: () => void;
  setGameOver: () => void;
  setTheme: (id: string) => void;
}

export const useLudoStore = create<LudoState>()(
  persist(
    (set) => ({
      playersConfig: [
        { name: 'Player', isAI: false },
        { name: 'Bot', isAI: true, difficulty: 'medium' }
      ],
      gameState: 'idle',
      activeThemeId: 'classic',
      
      startGame: (configs) => set({
        playersConfig: configs,
        gameState: 'playing'
      }),
      
      resetGame: () => set({
        gameState: 'idle'
      }),
      
      setGameOver: () => set({
        gameState: 'gameover'
      }),

      setTheme: (id) => set({
        activeThemeId: id
      })
    }),
    {
      name: 'ludo-storage',
      partialize: (state) => ({ activeThemeId: state.activeThemeId }) // Persist theme selection
    }
  )
);
