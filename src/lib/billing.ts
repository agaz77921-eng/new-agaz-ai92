import { Capacitor } from '@capacitor/core';
import { NativePurchases, PURCHASE_TYPE, Product, Transaction } from '@capgo/native-purchases';
import { UserProfile } from '../types';

export const PLAY_PACKAGE_NAME = 'com.FittGenZ.app';
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.FittGenZ.app';

export const PLAY_PRODUCT_IDS = {
  BASIC: 'fittgenz_core',
  PRO: 'fittgenz_elite',
} as const;

export const BILLING_BASE_PLAN_IDS = {
  MONTHLY: 'monthly',
  QUARTERLY: '3-month',
  SEMI_ANNUAL: '6-month',
  ANNUAL: 'yearly',
} as const;

export type BillingBasePlanId = (typeof BILLING_BASE_PLAN_IDS)[keyof typeof BILLING_BASE_PLAN_IDS];

export interface VerifiedSubscriptionResult {
  plan: 'core' | 'elite';
  expiry: string;
}

export function isNativeAndroidOrMobile(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function mapVerifiedPlanToProfileSubscription(
  verified: VerifiedSubscriptionResult,
  tier: NonNullable<UserProfile['subscription']>['tier'] = 'MONTHLY'
): NonNullable<UserProfile['subscription']> {
  return {
    plan: verified.plan === 'elite' ? 'PRO' : 'BASIC',
    tier,
    status: 'ACTIVE',
    expiryDate: verified.expiry || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  };
}

export async function verifyPurchaseWithServer(params: {
  purchaseToken: string;
  productIdentifier: string;
  planIdentifier?: string;
}): Promise<VerifiedSubscriptionResult> {
  const response = await fetch('/api/billing/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      purchaseToken: params.purchaseToken,
      token: params.purchaseToken,
      productIdentifier: params.productIdentifier,
      planIdentifier: params.planIdentifier,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload?.error || 'Billing verification failed');
  }

  return payload as VerifiedSubscriptionResult;
}

export async function loadNativeSubscriptionProducts(): Promise<Product[]> {
  if (!isNativeAndroidOrMobile()) return [];
  const { products } = await NativePurchases.getProducts({
    productIdentifiers: [PLAY_PRODUCT_IDS.BASIC, PLAY_PRODUCT_IDS.PRO],
    productType: PURCHASE_TYPE.SUBS,
  });
  return products || [];
}

export function findLocalizedPriceString(
  products: Product[],
  productIdentifier: string,
  basePlanId: BillingBasePlanId
): string | null {
  if (!products || products.length === 0) return null;

  // On Android subscriptions via @capgo/native-purchases:
  // Product.planIdentifier holds Play product ID ('fittgenz_core' / 'fittgenz_elite')
  // Product.identifier holds base plan ID ('monthly', '3-month', '6-month', 'yearly')
  const exact = products.find(
    (p) =>
      (p.planIdentifier === productIdentifier && p.identifier === basePlanId) ||
      (p.identifier === productIdentifier && p.planIdentifier === basePlanId)
  );
  if (exact?.priceString) return exact.priceString;

  const fallback = products.find(
    (p) => p.planIdentifier === productIdentifier || p.identifier === productIdentifier
  );
  return fallback?.priceString || null;
}

export async function purchasePlaySubscription(params: {
  productIdentifier: string;
  planIdentifier: BillingBasePlanId;
  tier: NonNullable<UserProfile['subscription']>['tier'];
  products?: Product[];
}): Promise<NonNullable<UserProfile['subscription']>> {
  const matched = params.products?.find(
    (p) =>
      (p.planIdentifier === params.productIdentifier && p.identifier === params.planIdentifier) ||
      (p.identifier === params.productIdentifier && p.planIdentifier === params.planIdentifier)
  );

  const transaction: Transaction = await NativePurchases.purchaseProduct({
    productIdentifier: params.productIdentifier,
    planIdentifier: params.planIdentifier,
    offerToken: matched?.offerToken,
    productType: PURCHASE_TYPE.SUBS,
  });

  const purchaseToken = transaction.purchaseToken || transaction.transactionId;
  if (!purchaseToken) {
    throw new Error('Missing Google Play purchase token');
  }

  const verified = await verifyPurchaseWithServer({
    purchaseToken,
    productIdentifier: transaction.productIdentifier || params.productIdentifier,
    planIdentifier: params.planIdentifier,
  });

  return mapVerifiedPlanToProfileSubscription(verified, params.tier);
}

export async function restoreAndVerifyNativePurchases(): Promise<
  NonNullable<UserProfile['subscription']> | null
> {
  if (!isNativeAndroidOrMobile()) return null;

  const { purchases } = await NativePurchases.getPurchases({
    productType: PURCHASE_TYPE.SUBS,
  });

  if (!purchases || purchases.length === 0) {
    return null;
  }

  let bestSubscription: NonNullable<UserProfile['subscription']> | null = null;

  for (const purchase of purchases) {
    const token = purchase.purchaseToken || purchase.transactionId;
    if (!token) continue;
    // On Android, purchaseState === "1" indicates PURCHASED (or undefined on some test/iOS flows)
    if (purchase.purchaseState && purchase.purchaseState !== '1') continue;

    try {
      const verified = await verifyPurchaseWithServer({
        purchaseToken: token,
        productIdentifier: purchase.productIdentifier,
      });

      const sub = mapVerifiedPlanToProfileSubscription(verified);
      if (!bestSubscription || sub.plan === 'PRO') {
        bestSubscription = sub;
      }
    } catch (err) {
      console.warn('Skipping unverified restored purchase:', err);
    }
  }

  return bestSubscription;
}
