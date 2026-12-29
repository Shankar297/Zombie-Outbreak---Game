import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressionState {
  coins: number;
  gamesPlayed: number;
  gamesWon: number;
  captures: number;
  freeGamesPlayed: number;
  unlockedThemes: string[];
  unlockedDice: string[];
  
  addCoins: (amount: number) => void;
  recordWin: () => void;
  recordLoss: () => void;
  recordCapture: () => void;
  incrementFreeGamesPlayed: () => void;
  unlockItem: (type: 'theme' | 'dice', id: string) => void;
}

export const useProgressionStore = create<ProgressionState>()(
  persist(
    (set) => ({
      coins: 0,
      gamesPlayed: 0,
      gamesWon: 0,
      captures: 0,
      freeGamesPlayed: 0,
      unlockedThemes: ['classic'],
      unlockedDice: ['classic'],
      
      addCoins: (amount) => set((state) => ({ coins: state.coins + amount })),
      
      recordWin: () => set((state) => ({ 
        gamesPlayed: state.gamesPlayed + 1,
        gamesWon: state.gamesWon + 1,
        coins: state.coins + 50 // Reward for winning
      })),
      
      recordLoss: () => set((state) => ({
        gamesPlayed: state.gamesPlayed + 1,
        coins: state.coins + 10 // Participation reward
      })),
      
      recordCapture: () => set((state) => ({
        captures: state.captures + 1,
        coins: state.coins + 5 // Reward per capture
      })),
      
      incrementFreeGamesPlayed: () => set((state) => ({
        freeGamesPlayed: (state.freeGamesPlayed || 0) + 1
      })),

      unlockItem: (type, id) => set((state) => {
        if (type === 'theme') {
          return { unlockedThemes: [...new Set([...state.unlockedThemes, id])] };
        }
        return { unlockedDice: [...new Set([...state.unlockedDice, id])] };
      })
    }),
    {
      name: 'ludo-progression'
    }
  )
);
