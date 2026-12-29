import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  soundEnabled: boolean;
  musicEnabled: boolean;
  theme: 'light' | 'dark';
  parentPin: string;
  disabledFeatures: string[];
  toggleSound: () => void;
  toggleMusic: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setParentPin: (pin: string) => void;
  toggleFeature: (featureId: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      soundEnabled: true,
      musicEnabled: true,
      theme: 'light',
      parentPin: '1234',
      disabledFeatures: [],
      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      toggleMusic: () => set((state) => ({ musicEnabled: !state.musicEnabled })),
      setTheme: (theme) => set({ theme }),
      setParentPin: (pin) => set({ parentPin: pin }),
      toggleFeature: (featureId) => set((state) => {
        if (state.disabledFeatures.includes(featureId)) {
          return { disabledFeatures: state.disabledFeatures.filter(id => id !== featureId) };
        } else {
          return { disabledFeatures: [...state.disabledFeatures, featureId] };
        }
      }),
    }),
    { name: 'kids-app-settings' }
  )
);
