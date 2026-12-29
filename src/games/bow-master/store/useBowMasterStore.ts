import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface BowMasterState {
  score: number;
  lives: number;
  gameState: 'idle' | 'playing' | 'gameover' | 'levelComplete';
  
  // Progression
  coins: number;
  currentLevel: number;
  levelHits: number;
  unlockedBows: string[];
  equippedBow: string;
  playTime: number;

  incrementScore: (points: number) => void;
  incrementHit: () => void;
  decrementLives: () => void;
  startGame: () => void;
  resetGame: () => void;
  nextLevel: () => void;
  addPlayTime: (dt: number) => void;
  
  // Shop
  addCoins: (amount: number) => void;
  buyBow: (bowId: string, cost: number) => boolean;
  equipBow: (bowId: string) => void;
}

export const useBowMasterStore = create<BowMasterState>()(
  persist(
    (set, get) => ({
      score: 0,
      lives: 3,
      gameState: 'idle',
      
      coins: 0,
      currentLevel: 1,
      levelHits: 0,
      unlockedBows: ['wood'],
      equippedBow: 'wood',
      playTime: 0,

      incrementScore: (points) => set((state) => ({ score: state.score + points })),
      
      incrementHit: () => set((state) => {
        const nextHits = state.levelHits + 1;
        // Require 3 hits to pass a level
        if (nextHits >= 3) {
          return { levelHits: nextHits, gameState: 'levelComplete' };
        }
        return { levelHits: nextHits };
      }),

      decrementLives: () =>
        set((state) => {
          const nextLives = state.lives - 1;
          return {
            lives: nextLives,
            gameState: nextLives <= 0 ? 'gameover' : state.gameState,
          };
        }),

      startGame: () => set({ score: 0, lives: 3, levelHits: 0, gameState: 'playing' }),
      
      resetGame: () => set({ score: 0, lives: 3, levelHits: 0, currentLevel: 1, gameState: 'idle' }),
      
      nextLevel: () => set((state) => ({ 
        currentLevel: state.currentLevel + 1,
        levelHits: 0,
        gameState: 'playing' 
      })),
      
      addPlayTime: (dt) => set((state) => ({ playTime: state.playTime + dt })),

      addCoins: (amount) => set((state) => ({ coins: state.coins + amount })),
      
      buyBow: (bowId, cost) => {
        const { coins, unlockedBows } = get();
        if (coins >= cost && !unlockedBows.includes(bowId)) {
          set({ 
            coins: coins - cost, 
            unlockedBows: [...unlockedBows, bowId],
            equippedBow: bowId
          });
          return true;
        }
        return false;
      },
      
      equipBow: (bowId) => {
        if (get().unlockedBows.includes(bowId)) {
          set({ equippedBow: bowId });
        }
      }
    }),
    {
      name: 'bow-master-storage',
      // Only persist progression data
      partialize: (state) => ({ 
        coins: state.coins,
        currentLevel: state.currentLevel,
        unlockedBows: state.unlockedBows,
        equippedBow: state.equippedBow,
        playTime: state.playTime
      })
    }
  )
);
