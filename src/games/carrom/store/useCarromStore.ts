import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CarromState {
  playerCount: number;
  playerNames: string[];
  currentPlayerIndex: number;
  scores: number[];
  gameState: 'idle' | 'playing' | 'gameover';
  playTime: number; // For free users
  
  startGame: (names: string[]) => void;
  nextTurn: () => void;
  addScore: (playerIndex: number, points: number) => void;
  setGameOver: () => void;
  resetGame: () => void;
  addPlayTime: (dt: number) => void;
}

export const useCarromStore = create<CarromState>()(
  persist(
    (set, get) => ({
      playerCount: 2,
      playerNames: ['P1', 'P2'],
      currentPlayerIndex: 0,
      scores: [0, 0, 0, 0],
      gameState: 'idle',
      playTime: 0,

      startGame: (names: string[]) => set({
        playerCount: names.length,
        playerNames: names,
        currentPlayerIndex: 0,
        scores: Array(names.length).fill(0),
        gameState: 'playing'
      }),

      nextTurn: () => set(state => ({
        currentPlayerIndex: (state.currentPlayerIndex + 1) % state.playerCount
      })),

      addScore: (playerIndex: number, points: number) => set(state => {
        const newScores = [...state.scores];
        newScores[playerIndex] += points;
        return { scores: newScores };
      }),

      setGameOver: () => set({ gameState: 'gameover' }),

      resetGame: () => set({
        gameState: 'idle',
        currentPlayerIndex: 0,
        scores: Array(get().playerCount).fill(0)
      }),

      addPlayTime: (dt: number) => set(state => ({
        playTime: state.playTime + dt
      }))
    }),
    {
      name: 'carrom-storage',
      partialize: (state) => ({ playTime: state.playTime }) // only persist playtime
    }
  )
);
