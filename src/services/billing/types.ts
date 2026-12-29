export type SubscriptionTier = 'free' | 'premium';

export type ProductType = 'monthly' | 'yearly' | 'lifetime';

export interface Product {
  id: string;
  type: ProductType;
  title: string;
  description: string;
  price: string;
  priceValue: number;
  currency: string;
}

export interface PurchaseInfo {
  productId: string;
  transactionId: string;
  purchaseDate: number;
  isAcknowledged: boolean;
}

export interface IBillingProvider {
  initialize(): Promise<void>;
  getProducts(): Promise<Product[]>;
  purchase(productId: string): Promise<PurchaseInfo>;
  restorePurchases(): Promise<PurchaseInfo[]>;
  checkActiveSubscription(): Promise<boolean>;
}
