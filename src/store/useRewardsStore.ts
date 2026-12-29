import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface RewardsState {
  points: number;
  completedDrawings: number;
  badges: string[];
  addReward: () => void;
}

export const useRewardsStore = create<RewardsState>()(
  persist(
    (set) => ({
      points: 0,
      completedDrawings: 0,
      badges: [],
      addReward: () => set((state) => {
        const newCompleted = state.completedDrawings + 1;
        const newPoints = state.points + 10;
        const newBadges = [...state.badges];
        
        if (newCompleted === 1 && !newBadges.includes('First Drawing')) {
          newBadges.push('First Drawing');
        }
        if (newCompleted === 10 && !newBadges.includes('10 Drawings')) {
          newBadges.push('10 Drawings');
        }
        if (newCompleted === 50 && !newBadges.includes('50 Drawings')) {
          newBadges.push('50 Drawings');
        }
        
        return {
          points: newPoints,
          completedDrawings: newCompleted,
          badges: newBadges,
        };
      }),
    }),
    { name: 'kids-rewards' }
  )
);
