import { create } from 'zustand';
import * as idb from 'idb-keyval';

interface MagicMaskState {
  unlockedMasks: string[];
  unlockMask: (maskId: string) => void;
  loadState: () => Promise<void>;
}

export const useMagicMaskProgress = create<MagicMaskState>((set, get) => ({
  unlockedMasks: [],
  
  unlockMask: (maskId: string) => {
    const { unlockedMasks } = get();
    if (!unlockedMasks.includes(maskId)) {
      const newUnlocked = [...unlockedMasks, maskId];
      set({ unlockedMasks: newUnlocked });
      idb.set('kids-art-magic-masks-unlocked', newUnlocked).catch(console.error);
    }
  },

  loadState: async () => {
    try {
      const savedUnlocked = await idb.get<string[]>('kids-art-magic-masks-unlocked');
      if (savedUnlocked) {
        set({ unlockedMasks: savedUnlocked });
      }
    } catch (err) {
      console.error('Failed to load magic mask progress', err);
    }
  }
}));
