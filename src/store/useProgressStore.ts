import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface ProgressState {
  completedImages: string[];
  unlockedImages: string[];
  markCompleted: (id: string) => void;
  unlockImage: (id: string) => void;
  isUnlocked: (index: number, id: string, itemsList: string[]) => boolean;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      completedImages: [],
      unlockedImages: [],
      markCompleted: (id: string) =>
        set((state) => ({
          completedImages: state.completedImages.includes(id)
            ? state.completedImages
            : [...state.completedImages, id],
        })),
      unlockImage: (id: string) =>
        set((state) => ({
          unlockedImages: state.unlockedImages.includes(id)
            ? state.unlockedImages
            : [...state.unlockedImages, id],
        })),
      isUnlocked: (index: number, id: string, itemsList: string[]) => {
        // First item is always unlocked
        if (index === 0) return true;
        
        // If explicitly unlocked
        const state = get();
        if (state.unlockedImages.includes(id)) return true;
        
        // If the previous image in the list is completed
        const prevId = itemsList[index - 1];
        if (prevId && state.completedImages.includes(prevId)) return true;
        
        return false;
      },
    }),
    {
      name: 'progress-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
