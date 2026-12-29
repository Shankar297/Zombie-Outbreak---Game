import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { subscriptionService } from '../services/billing/SubscriptionService';
import type { SubscriptionTier, Product, PurchaseInfo } from '../services/billing/types';

interface SubscriptionState {
  tier: SubscriptionTier;
  isPremium: boolean;
  activePurchases: PurchaseInfo[];
  availableProducts: Product[];
  
  initialize: () => Promise<void>;
  purchase: (productId: string) => Promise<boolean>;
  restore: () => Promise<boolean>;
  syncPremiumState: (isPremium: boolean) => void;
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set) => ({
      tier: 'free',
      isPremium: false,
      activePurchases: [],
      availableProducts: [],

      initialize: async () => {
        await subscriptionService.initialize();
        const products = await subscriptionService.getProducts();
        const isActive = await subscriptionService.checkActiveSubscription();
        
        set(() => ({ 
          availableProducts: products,
          isPremium: isActive,
          tier: isActive ? 'premium' : 'free'
        }));
      },

      syncPremiumState: (isPremium: boolean) => {
        set({
          isPremium,
          tier: isPremium ? 'premium' : 'free'
        });
      },

      purchase: async (productId: string) => {
        try {
          const purchase = await subscriptionService.purchase(productId);
          
          set((state) => ({
            activePurchases: [...state.activePurchases, purchase],
            isPremium: true,
            tier: 'premium'
          }));
          return true;
        } catch (e) {
          console.error('Purchase failed', e);
          return false;
        }
      },

      restore: async () => {
        try {
          const purchases = await subscriptionService.restorePurchases();
          if (purchases.length > 0) {
            set({
              activePurchases: purchases,
              isPremium: true,
              tier: 'premium'
            });
            return true;
          }
          return false;
        } catch (e) {
          console.error('Restore failed', e);
          return false;
        }
      }
    }),
    {
      name: 'kids-art-subscription'
    }
  )
);
