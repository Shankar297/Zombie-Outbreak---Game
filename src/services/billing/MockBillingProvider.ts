import type { IBillingProvider, Product, PurchaseInfo } from './types';

const MOCK_PRODUCTS: Product[] = [
  { id: 'boldme_monthly', type: 'monthly', title: 'Premium Monthly', description: 'Unlock all features for 1 month.', price: '$2.99', priceValue: 2.99, currency: 'USD' },
];

export class MockBillingProvider implements IBillingProvider {
  private activePurchases: PurchaseInfo[] = [];

  async initialize(): Promise<void> {
    console.log('[MockBilling] Initialized');
    // Load fake state from local storage if needed, but for now just keep it in memory
    const stored = localStorage.getItem('mock_purchases');
    if (stored) {
      try {
        this.activePurchases = JSON.parse(stored);
      } catch (e) {}
    }
  }

  async getProducts(): Promise<Product[]> {
    console.log('[MockBilling] Fetching products...');
    return MOCK_PRODUCTS;
  }

  async purchase(productId: string): Promise<PurchaseInfo> {
    console.log(`[MockBilling] Purchasing ${productId}...`);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const purchase: PurchaseInfo = {
      productId,
      transactionId: `mock_tx_${Date.now()}`,
      purchaseDate: Date.now(),
      isAcknowledged: true,
    };
    
    this.activePurchases.push(purchase);
    localStorage.setItem('mock_purchases', JSON.stringify(this.activePurchases));
    
    return purchase;
  }

  async restorePurchases(): Promise<PurchaseInfo[]> {
    console.log('[MockBilling] Restoring purchases...');
    await new Promise(resolve => setTimeout(resolve, 1500));
    return this.activePurchases;
  }

  async checkActiveSubscription(): Promise<boolean> {
    console.log('[MockBilling] Checking active subscription...');
    return this.activePurchases.length > 0;
  }
}
