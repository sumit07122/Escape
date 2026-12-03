export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { generateBookingId } from '@/lib/qr';
import { cleanExpiredHolds, createAuditLog } from '@/lib/server-utils';
import { TravellerInput } from '@/types';
import { getUserSessionFromRequest } from '@/lib/auth';
import { getTripConfig } from '@/lib/trip-config';
import { calculateDynamicBookingPricing } from '@/lib/pricing';
import { findBestAdjacentSeats, calculateHoldExpiration } from '@/lib/bus-seating';
import { createMicroGatewayOrder, generateUpiQrCode } from '@/lib/upi-gateway';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    let {
      travellers,
      sittingPreference = 'NO_PREFERENCE',
      busId,
      selectedSeats,
      bookingSessionId,
      couponCode,
    } = body;

    if (!travellers || !Array.isArray(travellers) || travellers.length === 0) {
      return NextResponse.json({ error: 'Traveller details are required' }, { status: 400 });
    }

    if (!bookingSessionId) {
      return NextResponse.json({ error: 'Booking session ID is missing' }, { status: 400 });
    }

    // Pre-booking authentication gate
    const customerUser = await getUserSessionFromRequest(request);
    if (!customerUser) {
      return NextResponse.json(
        { error: 'Authentication required. Please sign in or register before booking.', code: 'AUTH_REQUIRED' },
        { status: 401 }
      );
    }

    const travellersCount = travellers.length;
    await cleanExpiredHolds();

    // Auto-allocate seats if not explicitly provided
    if (!busId || !selectedSeats || !Array.isArray(selectedSeats) || selectedSeats.length === 0) {
      const activeBuses = await db.bus.findMany({
        where: { status: 'ACTIVE' },
        orderBy: { busNumber: 'asc' },
        include: {
          seats: {
            where: { isBookable: true },
            include: { seatHold: true, seatBooking: true },
          },
        },
      });

      const now = new Date();
      let assignedBusId: string | null = null;
      let assignedSeats: string[] = [];

      for (const b of activeBuses) {
        const avail = b.seats
          .filter(
            (s) =>
              !s.seatBooking &&
              s.status !== 'BOOKED' &&
              s.status !== 'BLOCKED' &&
              (!s.seatHold ||
                s.seatHold.status !== 'ACTIVE' ||
                s.seatHold.expiresAt <= now ||
                s.seatHold.bookingSessionId === bookingSessionId)
          )
          .map((s) => s.seatNumber);

        if (avail.length >= travellersCount) {
          const target = findBestAdjacentSeats(avail, travellersCount, sittingPreference);
          if (target.length === travellersCount) {
            assignedBusId = b.id;
            assignedSeats = target;
            break;
          }
        }
      }

      if (!assignedBusId || assignedSeats.length < travellersCount) {
        return NextResponse.json(
          { error: `Unable to find ${travellersCount} available seats together on any coach.` },
          { status: 400 }
        );
      }

      busId = assignedBusId;
      selectedSeats = assignedSeats;
    }

    // Verify seat holds
    const heldSeats = await db.busSeat.findMany({
      where: {
        busId,
        seatNumber: { in: selectedSeats },
      },
      include: { seatHold: true, seatBooking: true },
    });

    if (heldSeats.length !== selectedSeats.length) {
      return NextResponse.json({ error: 'Some selected seats were not found on this coach.' }, { status: 400 });
    }

    const now = new Date();
    for (const seat of heldSeats) {
      if (seat.seatBooking || seat.status === 'BOOKED' || seat.status === 'BLOCKED') {
        return NextResponse.json(
          { error: `Seat ${seat.seatNumber} is already permanently booked.` },
          { status: 409 }
        );
      }
      if (
        seat.seatHold &&
        seat.seatHold.status === 'ACTIVE' &&
        seat.seatHold.expiresAt > now &&
        seat.seatHold.bookingSessionId !== bookingSessionId
      ) {
        return NextResponse.json(
          { error: `Seat ${seat.seatNumber} is currently held by another traveller.` },
          { status: 409 }
        );
      }
    }

    // Extend or create active holds atomically for this session using upsert to avoid P2002 unique constraint conflicts
    const holdExpiration = calculateHoldExpiration();
    await db.$transaction(async (tx) => {
      for (const seat of heldSeats) {
        await tx.seatHold.upsert({
          where: { busSeatId: seat.id },
          update: {
            bookingSessionId,
            expiresAt: holdExpiration,
            status: 'ACTIVE',
            heldAt: now,
          },
          create: {
            busSeatId: seat.id,
            busId,
            seatId: seat.id,
            bookingSessionId,
            expiresAt: holdExpiration,
            status: 'ACTIVE',
            heldAt: now,
          },
        });

        await tx.busSeat.update({
          where: { id: seat.id },
          data: { status: 'HELD', isAvailable: false },
        });
      }
    });

    // Canonical Pricing Calculation
    const calculatedPricing = await calculateDynamicBookingPricing({
      travellersCount,
      couponCode,
    });

    const depositAmount = calculatedPricing.reservationAmount;
    const totalPackage = calculatedPricing.totalAmount;
    const baseTotal = calculatedPricing.baseAmount;
    const discountAmount = calculatedPricing.discountAmount;
    const balanceDue = calculatedPricing.remainingBalance;

    const primaryTraveller = travellers[0];
    const generatedId = generateBookingId();
    const orderId = `UPI-${generatedId}-${Date.now()}`;

    // Get active trip and default package
    const activeTrip =
      (await db.trip.findFirst({
        where: { status: 'OPEN_FOR_BOOKING' },
        include: { packages: true },
      })) ||
      (await db.trip.findFirst({
        include: { packages: true },
      }));

    if (!activeTrip || !activeTrip.packages || activeTrip.packages.length === 0) {
      return NextResponse.json(
        { error: 'Trip package configuration is currently unavailable. Please contact the coordinator.' },
        { status: 500 }
      );
    }
    const selectedPackage = activeTrip.packages[0];

    // Safely resolve/verify user in db to avoid Booking_userId_fkey constraint violation
    let resolvedUserId: string | null = null;
    if (customerUser?.id) {
      try {
        const existingUser = await db.user.findUnique({ where: { id: customerUser.id } });
        if (existingUser) {
          resolvedUserId = existingUser.id;
        }
      } catch (err) {
        console.warn('User lookup warning:', err);
      }

      if (!resolvedUserId) {
        // Fallback: check by email or phone, or create the user record
        try {
          const fallbackUser = await db.user.findFirst({
            where: {
              OR: [
                customerUser.phone ? { phone: customerUser.phone } : undefined,
                customerUser.email ? { email: customerUser.email } : undefined,
                primaryTraveller.phone ? { phone: primaryTraveller.phone } : undefined,
                primaryTraveller.email ? { email: primaryTraveller.email } : undefined,
              ].filter(Boolean) as any[],
            },
          });
          if (fallbackUser) {
            resolvedUserId = fallbackUser.id;
          } else {
            const cleanPhone = customerUser.phone || primaryTraveller.phone || null;
            const cleanEmail = customerUser.email || primaryTraveller.email || (cleanPhone ? `${cleanPhone}@phone.himalayaescape.invalid` : `${Date.now()}@user.himalayaescape.invalid`);
            const newUser = await db.user.create({
              data: {
                name: customerUser.name || primaryTraveller.fullName || 'Lead Traveller',
                email: cleanEmail,
                phone: cleanPhone,
                role: 'USER',
              },
            });
            resolvedUserId = newUser.id;
          }
        } catch (createErr) {
          console.warn('Fallback user creation notice:', createErr);
          try {
            const retryUser = await db.user.findFirst({
              where: {
                OR: [
                  customerUser.email ? { email: customerUser.email } : undefined,
                  customerUser.phone ? { phone: customerUser.phone } : undefined,
                  primaryTraveller.phone ? { phone: primaryTraveller.phone } : undefined,
                  primaryTraveller.email ? { email: primaryTraveller.email } : undefined,
                ].filter(Boolean) as any[],
              },
            });
            resolvedUserId = retryUser ? retryUser.id : null;
          } catch {}
        }
      }
    }

    // Double-check verification before booking creation
    if (resolvedUserId) {
      try {
        const verifiedUser = await db.user.findUnique({ where: { id: resolvedUserId }, select: { id: true } });
        if (!verifiedUser) resolvedUserId = null;
      } catch {
        resolvedUserId = null;
      }
    }

    // Auto-register Partner 2 / additional travellers in db.user for complete lead & account tracking
    if (travellers.length >= 2 && travellers[1]?.fullName) {
      const p2 = travellers[1];
      try {
        const existingP2 = await db.user.findFirst({
          where: {
            OR: [
              p2.phone ? { phone: p2.phone } : undefined,
              p2.email ? { email: p2.email } : undefined,
            ].filter(Boolean) as any[],
          },
        });
        if (!existingP2) {
          await db.user.create({
            data: {
              name: p2.fullName,
              phone: p2.phone || null,
              email: p2.email || `${p2.phone || Date.now()}@phone.himalayaescape.invalid`,
              role: 'USER',
            },
          });
        }
      } catch (err) {
        console.warn('Partner 2 auto-registration notice:', err);
      }
    }

    // Create Booking and Pending Payment record with self-healing FK fallback
    const bookingPayload = {
      bookingId: generatedId,
      tripId: activeTrip.id,
      packageId: selectedPackage.id,
      userId: resolvedUserId,
      primaryTravellerName: primaryTraveller.fullName || 'Lead Traveller',
      primaryPhone: primaryTraveller.phone || primaryTraveller.emergencyContactPhone || '0000000000',
      primaryEmail: primaryTraveller.email || customerUser.email || `${customerUser.phone}@phone.himalayaescape.invalid`,
      gender: primaryTraveller.gender || 'NOT_SPECIFIED',
      emergencyContactName: primaryTraveller.emergencyContactName?.trim() || 'Parent / Guardian',
      emergencyContactPhone: primaryTraveller.emergencyContactPhone?.trim() || '9999999999',
      sittingPreference: sittingPreference || 'NO_PREFERENCE',
      travellersCount,
      totalAmount: baseTotal,
      reservationAmount: depositAmount,
      discountAmount: discountAmount,
      finalAmount: totalPackage,
      remainingBalance: balanceDue,
      paymentStatus: 'PENDING',
      bookingStatus: 'PENDING',
      busId,
      notes: couponCode ? `Coupon: ${couponCode}` : undefined,
      travellers: {
        create: travellers.map((t: TravellerInput, index: number) => ({
          fullName: t.fullName || `Student ${index + 1}`,
          phone: t.phone || primaryTraveller.phone || '',
          email: t.email || primaryTraveller.email || '',
          gender: t.gender || 'NOT_SPECIFIED',
          collegeId: t.collegeId || (t as any).rollNumber || null,
          rollNumber: (t as any).rollNumber || t.collegeId || null,
          emergencyContactName: t.emergencyContactName?.trim() || 'Parent / Guardian',
          emergencyContactPhone: t.emergencyContactPhone?.trim() || '9999999999',
          assignedSeatNumber: selectedSeats[index],
          assignedBusNumber: heldSeats[0]?.busId === busId ? 'Assigned' : null,
        })),
      },
      payments: {
        create: {
          razorpayOrderId: orderId,
          amount: depositAmount,
          currency: 'INR',
          paymentType: 'RESERVATION',
          status: 'PENDING',
        },
      },
    };

    let booking;
    try {
      booking = await db.booking.create({
        data: bookingPayload,
        include: {
          travellers: true,
          payments: true,
          bus: true,
        },
      });
    } catch (createErr: any) {
      console.warn('Initial booking creation notice, attempting resilient fallback:', createErr?.message);
      try {
        booking = await db.booking.create({
          data: { ...bookingPayload, userId: null },
          include: {
            travellers: true,
            payments: true,
            bus: true,
          },
        });
      } catch (fallbackErr: any) {
        console.warn('Second booking creation attempt with unassigned bus:', fallbackErr?.message);
        try {
          booking = await db.booking.create({
            data: { ...bookingPayload, userId: null, busId: null },
            include: {
              travellers: true,
              payments: true,
              bus: true,
            },
          });
        } catch (finalErr: any) {
          console.error('Final booking creation error:', finalErr);
          return NextResponse.json(
            { error: 'Unable to reserve seats at this moment. Please refresh and try again or contact coordination helplines.' },
            { status: 500 }
          );
        }
      }
    }

    // Query custom UPI VPA from settings if configured
    let customVpa = process.env.NEXT_PUBLIC_DEFAULT_UPI_VPA || process.env.DEFAULT_UPI_VPA || 'gdark909@okicici';
    try {
      const upiSetting = await db.settings.findUnique({ where: { key: 'upi_vpa' } });
      if (upiSetting?.value?.trim()) {
        customVpa = upiSetting.value.trim();
      }
    } catch {}

    // Generate UPI Payload & dynamic QR Code
    const upiPayload = await createMicroGatewayOrder({
      vpa: customVpa,
      amount: depositAmount,
      bookingId: booking.bookingId,
      orderId,
      customerName: primaryTraveller.fullName,
      customerEmail: primaryTraveller.email || customerUser.email,
      customerPhone: primaryTraveller.phone,
    });

    const qrDataUrl = await generateUpiQrCode(upiPayload.upiString);

    await createAuditLog({
      action: 'UPI_ORDER_CREATED',
      entityType: 'BOOKING',
      entityId: booking.id,
      bookingId: booking.bookingId,
      performedBy: primaryTraveller.email || customerUser.email || 'STUDENT',
      newValue: `Created UPI Order ${orderId} for ₹${depositAmount} deposit across ${travellersCount} travellers.`,
      metadata: { orderId, seats: selectedSeats, vpa: upiPayload.vpa },
    });

    return NextResponse.json({
      success: true,
      bookingId: booking.bookingId,
      orderId,
      amount: depositAmount,
      vpa: upiPayload.vpa,
      payeeName: upiPayload.payeeName,
      upiString: upiPayload.upiString,
      qrDataUrl,
      intentLinks: upiPayload.intentLinks,
      expiresAt: holdExpiration.toISOString(),
      pricing: {
        travellersCount,
        pricePerTraveller: calculatedPricing.pricePerTraveller,
        totalAmount: totalPackage,
        totalPackage,
        depositAmount,
        reservationAmount: depositAmount,
        balanceDue,
        remainingBalance: balanceDue,
        discount: discountAmount,
      },
    });
  } catch (error: any) {
    console.error('[API_CREATE_UPI_ORDER_ERROR]:', error);
    const isPrismaOrInternal = error?.code?.startsWith('P') || String(error?.message || '').includes('prisma');
    return NextResponse.json(
      {
        error: isPrismaOrInternal
          ? 'Seat reservation conflict or temporary server issue. Please refresh your seats and try again.'
          : (error?.message || 'Failed to initialize UPI payment order'),
      },
      { status: error?.code === 'P2002' ? 409 : 500 }
    );
  }
}
