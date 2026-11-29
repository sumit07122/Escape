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
 * Single Source of Truth (Part 2 — Final Official Trip Information):
 * - Flat package price: ₹6,200 per traveller.
 * - Booking deposit: ₹1,000 advance per traveller.
 * - Remaining balance: ₹5,200 per traveller (payable before coach boarding at GLA University).
 * - No automatic discounts (0 group discount, 0 couple discount, 0 referral discount).
 * 
 * Formula:
 * packageTotal = travellerCount * 6200
 * advanceAmount = travellerCount * 1000
 * remainingBalance = packageTotal - advanceAmount
 */
export async function calculateDynamicBookingPricing(input: PricingCalculationInput): Promise<BookingPricing> {
  const config = await getTripConfig();
  const rawCount = Number(input.travellersCount) || 1;
  const travellersCount = Math.max(1, Math.min(rawCount, config.totalCapacity || 50));

  const standardPackagePrice = Number(config.packagePrice) || PRICING_DEFAULTS.pricePerTraveller || 6200;
  const reservationAmountPerTraveller = Number(config.depositPrice) || PRICING_DEFAULTS.reservationAmountPerTraveller || 1000;

  // Authoritative Pricing Formula (No automatic group or squad discounts)
  const baseAmount = travellersCount * standardPackagePrice;
  const appliedGroupDiscount = 0; // Strictly 0 per Part 2 specifications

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

  const totalDiscount = couponDiscount;
  const finalTotal = Math.max(0, baseAmount - totalDiscount);
  const depositTotal = travellersCount * reservationAmountPerTraveller;
  const remainingBalance = Math.max(0, finalTotal - depositTotal);

  return {
    travellersCount,
    baseAmount,
    totalAmount: finalTotal,
    pricePerTraveller: standardPackagePrice,
    reservationAmountPerTraveller,
    reservationAmount: depositTotal,
    remainingBalance,
    finalAmount: finalTotal,
    discountAmount: totalDiscount,
    groupDiscountAmount: 0,
    isGroupRate: false,
    groupThreshold: 9999,
    groupPackagePrice: standardPackagePrice,
    standardPackagePrice,
    savingsPerTraveller: 0,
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

  const baseAmount = travellersCount * standardPackagePrice;
  const finalTotal = baseAmount;
  const depositTotal = travellersCount * reservationAmountPerTraveller;
  const remainingBalance = Math.max(0, finalTotal - depositTotal);

  return {
    travellersCount,
    baseAmount,
    totalAmount: finalTotal,
    pricePerTraveller: standardPackagePrice,
    reservationAmountPerTraveller,
    reservationAmount: depositTotal,
    remainingBalance,
    finalAmount: finalTotal,
    discountAmount: 0,
    groupDiscountAmount: 0,
    isGroupRate: false,
    groupThreshold: 9999,
    groupPackagePrice: standardPackagePrice,
    standardPackagePrice,
    savingsPerTraveller: 0,
  };
}
