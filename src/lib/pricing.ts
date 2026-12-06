import { PRICING_DEFAULTS } from './constants';
import { BookingPricing } from '@/types';
import { getTripConfig } from './trip-config';
import { db } from './db';

export interface PricingCalculationInput {
  travellersCount: number;
  packageType?: string;
  couponCode?: string | null;
  referralCode?: string | null;
}

/**
 * Server-side Pricing Engine for HIMALAYAN ESCAPE — CHRISTMAS SPECIAL 2026
 * - Standard Single Rate: ₹6,200 per traveller.
 * - Couples (2 travellers) & Groups of 4+ travellers: Special ₹200 discount per person (₹6,000/person).
 * - Booking deposit: ₹1,000 advance per traveller.
 * - Remaining balance: ₹5,200/person (standard) or ₹5,000/person (couples & 4+ groups), due before boarding at GLA University.
 */
export async function calculateDynamicBookingPricing(input: PricingCalculationInput): Promise<BookingPricing> {
  const config = await getTripConfig();
  const rawCount = Number(input.travellersCount) || 1;
  const travellersCount = Math.max(1, Math.min(rawCount, config.totalCapacity || 50));

  const standardPackagePrice = Number(config.packagePrice) || PRICING_DEFAULTS.pricePerTraveller || 6200;
  const reservationAmountPerTraveller = Number(config.depositPrice) || PRICING_DEFAULTS.reservationAmountPerTraveller || 1000;
  const groupThreshold = Number(config.groupSizeThreshold) >= 4 && Number(config.groupSizeThreshold) < 100 ? Number(config.groupSizeThreshold) : 4;
  const perPersonDiscountRate = 200;

  const qualifiesForSpecialDiscount = travellersCount === 2 || travellersCount >= groupThreshold;
  const savingsPerTraveller = qualifiesForSpecialDiscount ? perPersonDiscountRate : 0;
  const effectivePricePerTraveller = Math.max(0, standardPackagePrice - savingsPerTraveller);

  const baseAmount = travellersCount * standardPackagePrice;
  const appliedGroupDiscount = travellersCount * savingsPerTraveller;

  // Coupon lookup & discount (only when explicit code entered by user)
  let couponDiscount = 0;
  let appliedCouponCode: string | null = null;
  if (input.couponCode) {
    const cleanCode = input.couponCode.trim().toUpperCase();
    try {
      const coupon = await db.coupon.findUnique({
        where: { code: cleanCode },
      });
      if (coupon && coupon.isActive && (coupon.maxUses === 0 || coupon.usedCount < coupon.maxUses)) {
        if (!coupon.expiresAt || new Date(coupon.expiresAt) > new Date()) {
          couponDiscount = Number(coupon.discountAmount) || 0;
          appliedCouponCode = coupon.code;
        }
      }
    } catch {
      couponDiscount = 0;
      appliedCouponCode = null;
    }
  }

  const totalDiscount = appliedGroupDiscount + couponDiscount;
  const finalTotal = Math.max(0, baseAmount - totalDiscount);
  const depositTotal = travellersCount * reservationAmountPerTraveller;
  const remainingBalance = Math.max(0, finalTotal - depositTotal);

  return {
    travellersCount,
    baseAmount,
    totalAmount: finalTotal,
    pricePerTraveller: effectivePricePerTraveller,
    reservationAmountPerTraveller,
    reservationAmount: depositTotal,
    remainingBalance,
    finalAmount: finalTotal,
    discountAmount: totalDiscount,
    groupDiscountAmount: appliedGroupDiscount,
    isGroupRate: qualifiesForSpecialDiscount,
    groupThreshold,
    groupPackagePrice: Math.max(0, standardPackagePrice - perPersonDiscountRate),
    standardPackagePrice,
    savingsPerTraveller,
    couponCode: appliedCouponCode,
    couponDiscount,
  };
}

/**
 * Synchronous fallback pricing calculation
 */
export function calculateBookingPricing(input: PricingCalculationInput): BookingPricing {
  const rawCount = Number(input.travellersCount) || 1;
  const travellersCount = Math.max(1, Math.min(rawCount, 50));

  const standardPackagePrice = PRICING_DEFAULTS.pricePerTraveller || 6200;
  const reservationAmountPerTraveller = PRICING_DEFAULTS.reservationAmountPerTraveller || 1000;
  const groupThreshold = 4;
  const perPersonDiscountRate = 200;

  const qualifiesForSpecialDiscount = travellersCount === 2 || travellersCount >= groupThreshold;
  const savingsPerTraveller = qualifiesForSpecialDiscount ? perPersonDiscountRate : 0;
  const effectivePricePerTraveller = Math.max(0, standardPackagePrice - savingsPerTraveller);

  const baseAmount = travellersCount * standardPackagePrice;
  const appliedGroupDiscount = travellersCount * savingsPerTraveller;
  const finalTotal = Math.max(0, baseAmount - appliedGroupDiscount);
  const depositTotal = travellersCount * reservationAmountPerTraveller;
  const remainingBalance = Math.max(0, finalTotal - depositTotal);

  return {
    travellersCount,
    baseAmount,
    totalAmount: finalTotal,
    pricePerTraveller: effectivePricePerTraveller,
    reservationAmountPerTraveller,
    reservationAmount: depositTotal,
    remainingBalance,
    finalAmount: finalTotal,
    discountAmount: appliedGroupDiscount,
    groupDiscountAmount: appliedGroupDiscount,
    isGroupRate: qualifiesForSpecialDiscount,
    groupThreshold,
    groupPackagePrice: Math.max(0, standardPackagePrice - perPersonDiscountRate),
    standardPackagePrice,
    savingsPerTraveller,
  };
}
