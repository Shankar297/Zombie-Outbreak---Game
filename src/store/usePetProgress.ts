import { create } from 'zustand';
import * as idb from 'idb-keyval';

export interface PetConfig {
  type: string;
  name: string;
  food: string[];
  toys: string[];
  clothes: string;
  misc?: string[];
}

export interface PetInventory {
  food: string[];
  toys: string[];
  clothes: string[];
  pets: string[];
  misc: string[];
}

interface PetState {
  isSetupComplete: boolean;
  petConfig: PetConfig | null;
  inventory: PetInventory;
  currentDay: number;
  lastInteractionDate: string | null;
  
  completeSetup: (config: PetConfig) => void;
  checkDailyProgress: () => void;
  resetJourney: () => void;
  loadState: () => Promise<void>;
  
  purchaseItem: (category: keyof PetInventory, item: string) => void;
  equipItem: (category: keyof PetInventory, item: string, onReplace?: (replacedItem: string) => void) => void;
}

export const usePetProgress = create<PetState>((set, get) => ({
  isSetupComplete: false,
  petConfig: null,
  inventory: { food: [], toys: [], clothes: [], pets: [], misc: [] },
  currentDay: 1,
  lastInteractionDate: null,

  completeSetup: (config: PetConfig) => {
    const today = new Date().toISOString().split('T')[0];
    
    // Initial inventory matches the starting setup
    const newInventory: PetInventory = {
      food: [...config.food],
      toys: [...config.toys],
      clothes: config.clothes !== 'none' ? [config.clothes] : [],
      pets: [config.type],
      misc: []
    };

    const newState = {
      isSetupComplete: true,
      petConfig: config,
      inventory: newInventory,
      currentDay: 1,
      lastInteractionDate: today
    };
    
    set(newState);
    idb.set('kids-art-my-pet-state', newState).catch(console.error);
  },

  purchaseItem: (category: keyof PetInventory, item: string) => {
    const state = get();
    if (!state.inventory[category].includes(item)) {
      const newInventory = {
        ...state.inventory,
        [category]: [...state.inventory[category], item]
      };
      
      const newState = { ...state, inventory: newInventory };
      set(newState);
      idb.set('kids-art-my-pet-state', {
        isSetupComplete: state.isSetupComplete,
        petConfig: state.petConfig,
        inventory: newInventory,
        currentDay: state.currentDay,
        lastInteractionDate: state.lastInteractionDate
      }).catch(console.error);
    }
  },

  equipItem: (category: keyof PetInventory, item: string, onReplace?: (replacedItem: string) => void) => {
    const state = get();
    if (!state.petConfig) return;

    let newConfig = { ...state.petConfig };

    if (category === 'clothes') {
      newConfig.clothes = item;
    } else if (category === 'pets') {
      newConfig.type = item;
    } else if (category === 'food' || category === 'toys' || category === 'misc') {
      const currentList = newConfig[category] || [];
      
      // Limit to 10 total items across food, toys, and misc in the room
      const totalItems = (newConfig.food?.length || 0) + (newConfig.toys?.length || 0) + (newConfig.misc?.length || 0);
      
      if (totalItems >= 10) {
        // Find the oldest item to remove
        if (currentList.length > 0) {
          const removed = currentList[0];
          newConfig[category] = [...currentList.slice(1), item];
          if (onReplace) onReplace(removed);
        } else {
          // If this category is empty, we must remove from another to make room
          const categoriesToCheck: (keyof PetConfig)[] = ['food', 'toys', 'misc'];
          for (const checkCat of categoriesToCheck) {
            const list = newConfig[checkCat] as string[] | undefined;
            if (list && list.length > 0) {
              const removed = list[0];
              newConfig[checkCat] = list.slice(1) as any;
              newConfig[category] = [item] as any;
              if (onReplace) onReplace(removed);
              break;
            }
          }
        }
      } else {
        newConfig[category] = [...currentList, item] as any;
      }
    }

    const newState = { ...state, petConfig: newConfig };
    set(newState);
    idb.set('kids-art-my-pet-state', {
      isSetupComplete: state.isSetupComplete,
      petConfig: newConfig,
      inventory: state.inventory,
      currentDay: state.currentDay,
      lastInteractionDate: state.lastInteractionDate
    }).catch(console.error);
  },

  checkDailyProgress: () => {
    const { isSetupComplete, currentDay, lastInteractionDate, petConfig, inventory } = get();
    if (!isSetupComplete) return;

    const today = new Date().toISOString().split('T')[0];
    if (lastInteractionDate && lastInteractionDate !== today) {
      let nextDay = currentDay + 1;
      
      if (nextDay > 30) {
        nextDay = 1;
      }
      
      const updatedState = {
        currentDay: nextDay,
        lastInteractionDate: today
      };
      set(updatedState);
      
      idb.set('kids-art-my-pet-state', {
        isSetupComplete,
        petConfig,
        inventory,
        currentDay: nextDay,
        lastInteractionDate: today
      }).catch(console.error);
    }
  },

  resetJourney: () => {
    set({
      isSetupComplete: false,
      petConfig: null,
      inventory: { food: [], toys: [], clothes: [], pets: [], misc: [] },
      currentDay: 1,
      lastInteractionDate: null
    });
    idb.del('kids-art-my-pet-state').catch(console.error);
  },

  loadState: async () => {
    try {
      const savedState = await idb.get<any>('kids-art-my-pet-state');
      if (savedState) {
        set({
          isSetupComplete: savedState.isSetupComplete,
          petConfig: savedState.petConfig,
          inventory: savedState.inventory || { food: [], toys: [], clothes: [], pets: [], misc: [] },
          currentDay: savedState.currentDay || 1,
          lastInteractionDate: savedState.lastInteractionDate
        });
      }
    } catch (err) {
      console.error('Failed to load pet progress', err);
    }
  }
}));
