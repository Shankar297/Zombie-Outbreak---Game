import { Capacitor } from '@capacitor/core';
import type { IBillingProvider } from './types';
import { MockBillingProvider } from './MockBillingProvider';
import { RevenueCatBillingProvider } from './RevenueCatBillingProvider';

class SubscriptionService {
  private provider: IBillingProvider;

  constructor() {
    // In production (Native), we use RevenueCatBillingProvider, else Mock
    if (Capacitor.isNativePlatform()) {
      this.provider = new RevenueCatBillingProvider();
    } else {
      this.provider = new MockBillingProvider();
    }
  }

  async initialize() {
    await this.provider.initialize();
  }

  async getProducts() {
    return this.provider.getProducts();
  }

  async purchase(productId: string) {
    return this.provider.purchase(productId);
  }

  async restorePurchases() {
    return this.provider.restorePurchases();
  }

  async checkActiveSubscription() {
    return this.provider.checkActiveSubscription();
  }
}

export const subscriptionService = new SubscriptionService();
