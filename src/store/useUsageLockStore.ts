import { create } from 'zustand';
import * as idb from 'idb-keyval';

export interface UsageState {
  cinemaVideosWatched: string[];
  gameplaySeconds: number;
  lastActiveDate: string | null;
  hasSeenGameLimitNotice: boolean;
  
  addVideoWatched: (videoName: string) => void;
  incrementGameplaySeconds: () => void;
  setHasSeenGameLimitNotice: (hasSeen: boolean) => void;
  checkDailyReset: () => void;
  loadState: () => Promise<void>;
}

export const useUsageLockStore = create<UsageState>((set, get) => ({
  cinemaVideosWatched: [],
  gameplaySeconds: 0,
  lastActiveDate: null,
  hasSeenGameLimitNotice: false,

  addVideoWatched: (videoName: string) => {
    const state = get();
    if (state.cinemaVideosWatched.includes(videoName)) return;
    
    const newState = {
      ...state,
      cinemaVideosWatched: [...state.cinemaVideosWatched, videoName]
    };
    set(newState);
    idb.set('kids-art-usage-locks', {
      cinemaVideosWatched: newState.cinemaVideosWatched,
      gameplaySeconds: newState.gameplaySeconds,
      lastActiveDate: newState.lastActiveDate
    }).catch(console.error);
  },

  incrementGameplaySeconds: () => {
    const state = get();
    const newState = {
      ...state,
      gameplaySeconds: state.gameplaySeconds + 1
    };
    set(newState);
    // Don't save to IDB every second to avoid performance issues
    if (newState.gameplaySeconds % 5 === 0) {
      idb.set('kids-art-usage-locks', {
        cinemaVideosWatched: newState.cinemaVideosWatched,
        gameplaySeconds: newState.gameplaySeconds,
        lastActiveDate: newState.lastActiveDate,
        hasSeenGameLimitNotice: newState.hasSeenGameLimitNotice
      }).catch(console.error);
    }
  },

  setHasSeenGameLimitNotice: (hasSeen: boolean) => {
    const state = get();
    const newState = { ...state, hasSeenGameLimitNotice: hasSeen };
    set(newState);
    idb.set('kids-art-usage-locks', {
      cinemaVideosWatched: newState.cinemaVideosWatched,
      gameplaySeconds: newState.gameplaySeconds,
      lastActiveDate: newState.lastActiveDate,
      hasSeenGameLimitNotice: newState.hasSeenGameLimitNotice
    }).catch(console.error);
  },

  checkDailyReset: () => {
    const state = get();
    const today = new Date().toISOString().split('T')[0];
    if (state.lastActiveDate && state.lastActiveDate !== today) {
      // Reset
      const newState = {
        cinemaVideosWatched: [],
        gameplaySeconds: 0,
        lastActiveDate: today,
        hasSeenGameLimitNotice: false
      };
      set(newState);
      idb.set('kids-art-usage-locks', newState).catch(console.error);
    } else if (!state.lastActiveDate) {
      // Initialize
      const newState = {
        ...state,
        lastActiveDate: today
      };
      set(newState);
      idb.set('kids-art-usage-locks', {
        cinemaVideosWatched: newState.cinemaVideosWatched,
        gameplaySeconds: newState.gameplaySeconds,
        lastActiveDate: newState.lastActiveDate,
        hasSeenGameLimitNotice: newState.hasSeenGameLimitNotice
      }).catch(console.error);
    }
  },

  loadState: async () => {
    try {
      const savedState = await idb.get<any>('kids-art-usage-locks');
      if (savedState) {
        set({
          cinemaVideosWatched: savedState.cinemaVideosWatched || [],
          gameplaySeconds: savedState.gameplaySeconds || 0,
          lastActiveDate: savedState.lastActiveDate || null,
          hasSeenGameLimitNotice: savedState.hasSeenGameLimitNotice || false
        });
      }
    } catch (err) {
      console.error('Failed to load usage locks', err);
    }
  }
}));
