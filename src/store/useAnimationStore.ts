import { create } from 'zustand';

interface AnimationState {
  isAnimatingMode: boolean;
  isPlaying: boolean;
  playbackSpeed: number; // 0.5, 1, 1.5, 2
  activeEffect: string | null;
  setIsAnimatingMode: (isAnimating: boolean) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setPlaybackSpeed: (speed: number) => void;
  setActiveEffect: (effect: string | null) => void;
  reset: () => void;
}

export const useAnimationStore = create<AnimationState>((set) => ({
  isAnimatingMode: false,
  isPlaying: false,
  playbackSpeed: 1,
  activeEffect: null,
  setIsAnimatingMode: (isAnimating) => set({ isAnimatingMode: isAnimating }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),
  setActiveEffect: (effect) => set({ activeEffect: effect }),
  reset: () => set({
    isAnimatingMode: false,
    isPlaying: false,
    playbackSpeed: 1,
    activeEffect: null,
  })
}));
