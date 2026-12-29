import { Capacitor } from '@capacitor/core';
import { Purchases } from '@revenuecat/purchases-capacitor';
import type { IBillingProvider, Product, PurchaseInfo, ProductType } from './types';

// TODO: Replace with your actual PUBLIC Google API key from RevenueCat (Starts with 'goog_')
// Find this in RevenueCat -> Project Settings -> API Keys
const REVENUECAT_ANDROID_KEY = "goog_VkKabKSjfIvYYVQkvXuKseQskVZ"; 
const REVENUECAT_IOS_KEY = "appl_YOUR_IOS_KEY"; // Placeholder for iOS

// This must exactly match the Entitlement ID you create in the RevenueCat dashboard
const ENTITLEMENT_ID = "KidsArtStudioLifetimePremium";

export class RevenueCatBillingProvider implements IBillingProvider {
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    if (Capacitor.isNativePlatform()) {
      try {
        if (Capacitor.getPlatform() === 'android') {
          await Purchases.configure({ apiKey: REVENUECAT_ANDROID_KEY });
        } else if (Capacitor.getPlatform() === 'ios') {
          await Purchases.configure({ apiKey: REVENUECAT_IOS_KEY });
        }
        
        this.isInitialized = true;
        console.log('RevenueCat SDK Initialized');
      } catch (error) {
        console.error('Error initializing RevenueCat:', error);
      }
    }
  }

  async getProducts(): Promise<Product[]> {
    if (!Capacitor.isNativePlatform() || !this.isInitialized) return [];

    try {
      const offerings = await Purchases.getOfferings();
      if (offerings.current !== null && offerings.current.availablePackages.length !== 0) {
        // Map RevenueCat packages to our app's Product interface
        return offerings.current.availablePackages.map(pkg => ({
          id: pkg.product.identifier,
          type: (pkg.packageType === 'MONTHLY' ? 'monthly' : 
                 pkg.packageType === 'ANNUAL' ? 'yearly' : 'lifetime') as ProductType,
          title: pkg.product.title,
          description: pkg.product.description,
          price: pkg.product.priceString,
          priceValue: pkg.product.price,
          currency: pkg.product.currencyCode,
        }));
      }
    } catch (e) {
      console.error('Error getting products from RevenueCat:', e);
    }
    return [];
  }

  async purchase(productId: string): Promise<PurchaseInfo> {
    if (!Capacitor.isNativePlatform() || !this.isInitialized) {
      throw new Error('Purchasing is not supported on this platform or SDK not initialized.');
    }

    try {
      const offerings = await Purchases.getOfferings();
      const pkg = offerings.current?.availablePackages.find(p => p.product.identifier === productId);
      
      if (!pkg) throw new Error('Product not found in current offering.');

      const { customerInfo } = await Purchases.purchasePackage({ aPackage: pkg });
      
      if (typeof customerInfo.entitlements.active[ENTITLEMENT_ID] !== "undefined") {
        return {
          productId: productId,
          transactionId: "rc_" + Date.now().toString(), // Simple mock transaction ID
          purchaseDate: Date.now(),
          isAcknowledged: true,
        };
      } else {
        throw new Error('Purchase successful but entitlement not granted.');
      }
    } catch (e) {
      console.error('RevenueCat purchase error:', e);
      throw e;
    }
  }

  async restorePurchases(): Promise<PurchaseInfo[]> {
    if (!Capacitor.isNativePlatform() || !this.isInitialized) return [];

    try {
      const { customerInfo } = await Purchases.restorePurchases();
      if (typeof customerInfo.entitlements.active[ENTITLEMENT_ID] !== "undefined") {
        // Just return a dummy purchase info to satisfy the existing interface
        return [{
          productId: "restored_product",
          transactionId: "restored_" + Date.now().toString(),
          purchaseDate: Date.now(),
          isAcknowledged: true,
        }];
      }
    } catch (e) {
      console.error('RevenueCat restore error:', e);
    }
    return [];
  }

  async checkActiveSubscription(): Promise<boolean> {
    if (!Capacitor.isNativePlatform() || !this.isInitialized) return false;

    try {
      const { customerInfo } = await Purchases.getCustomerInfo();
      return typeof customerInfo.entitlements.active[ENTITLEMENT_ID] !== "undefined";
    } catch (e) {
      console.error('RevenueCat getCustomerInfo error:', e);
      return false;
    }
  }
}
