export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentAdmin, createAuditLog } from '@/lib/server-utils';

export async function GET(request: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim() || '';
    const status = searchParams.get('status') || '';
    const paymentStatus = searchParams.get('paymentStatus') || '';
    const busId = searchParams.get('busId') || '';
    const checkInStatus = searchParams.get('checkInStatus') || '';
    const sort = searchParams.get('sort') === 'asc' ? 'asc' : 'desc';

    const where: Record<string, unknown> = {};

    if (status && status !== 'ALL') {
      where.bookingStatus = status;
    }

    if (paymentStatus && paymentStatus !== 'ALL') {
      where.paymentStatus = paymentStatus;
    }

    if (busId && busId !== 'ALL') {
      where.busId = busId;
    }

    if (checkInStatus && checkInStatus !== 'ALL') {
      if (checkInStatus === 'CHECKED_IN') {
        where.travellers = {
          some: { checkInStatus: 'CHECKED_IN' },
        };
      } else if (checkInStatus === 'PENDING') {
        where.travellers = {
          some: { checkInStatus: 'PENDING' },
        };
      }
    }

    if (search) {
      where.OR = [
        { bookingId: { contains: search, mode: 'insensitive' } },
        { primaryTravellerName: { contains: search, mode: 'insensitive' } },
        { primaryPhone: { contains: search } },
        { primaryEmail: { contains: search, mode: 'insensitive' } },
        {
          travellers: {
            some: {
              OR: [
                { fullName: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search } },
                { email: { contains: search, mode: 'insensitive' } },
                { assignedSeatNumber: { contains: search, mode: 'insensitive' } },
              ],
            },
          },
        },
      ];
    }

    const bookings = await db.booking.findMany({
      where,
      orderBy: { createdAt: sort },
      include: {
        travellers: {
          include: {
            ticket: true,
            seatBooking: {
              include: {
                busSeat: true,
              },
            },
          },
        },
        bus: true,
        package: true,
        payments: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    // Also get buses list for filter dropdown
    const buses = await db.bus.findMany({
      where: { status: 'ACTIVE' },
      select: { id: true, busNumber: true, vehicleName: true },
      orderBy: { orderIndex: 'asc' },
    });

    return NextResponse.json({
      success: true,
      totalCount: bookings.length,
      bookings,
      buses,
    });
  } catch (error) {
    console.error('Error fetching admin bookings:', error);
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      bookingId,
      bookingStatus,
      paymentStatus,
      notes,
      remainingBalancePaid,
      primaryTravellerName,
      primaryPhone,
      primaryEmail,
      assignedSeatNumber,
      busId,
    } = body;

    if (!bookingId) {
      return NextResponse.json({ error: 'Booking ID is required' }, { status: 400 });
    }

    const booking = await db.booking.findFirst({
      where: {
        OR: [{ bookingId }, { id: bookingId }],
      },
      include: {
        seatBookings: true,
        travellers: true,
        bus: true,
      },
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    if (bookingStatus) updateData.bookingStatus = bookingStatus;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (notes !== undefined) updateData.notes = notes;
    if (primaryTravellerName) updateData.primaryTravellerName = primaryTravellerName.trim();
    if (primaryPhone) updateData.primaryPhone = primaryPhone.trim();
    if (primaryEmail) updateData.primaryEmail = primaryEmail.trim().toLowerCase();
    if (busId && busId !== booking.busId) updateData.busId = busId;

    if (remainingBalancePaid !== undefined && remainingBalancePaid !== null) {
      const paidAmount = Number(remainingBalancePaid);
      if (!isNaN(paidAmount) && paidAmount > 0) {
        updateData.remainingBalance = Math.max(0, booking.remainingBalance - paidAmount);
        if (updateData.remainingBalance === 0) {
          updateData.paymentStatus = 'PAID';
        }
      }
    }

    const adminIdentity = admin.name ? `Admin: ${admin.name} (${admin.email})` : `Admin: ${admin.email}`;

    // Handle seat modification or bus swap
    const targetBusId = busId || booking.busId;
    const currentTraveller = booking.travellers[0];
    const oldSeatNumber = currentTraveller?.assignedSeatNumber;

    if (assignedSeatNumber && targetBusId && (assignedSeatNumber !== oldSeatNumber || (busId && busId !== booking.busId))) {
      // 1. Release old seat if existed
      if (oldSeatNumber && booking.busId) {
        await db.busSeat.updateMany({
          where: { busId: booking.busId, seatNumber: oldSeatNumber },
          data: { status: 'AVAILABLE', isAvailable: true },
        });
      }

      // 2. Claim new seat on target bus
      const newBusSeat = await db.busSeat.findFirst({
        where: { busId: targetBusId, seatNumber: assignedSeatNumber },
      });
      if (newBusSeat) {
        await db.busSeat.update({
          where: { id: newBusSeat.id },
          data: { status: 'BOOKED', isAvailable: false },
        });
      }

      // 3. Update traveller's assigned seat
      if (currentTraveller) {
        await db.traveller.update({
          where: { id: currentTraveller.id },
          data: {
            assignedSeatNumber,
            ...(busId && { assignedBusNumber: (await db.bus.findUnique({ where: { id: busId } }))?.busNumber || 'Bus 01' }),
            ...(primaryTravellerName && { fullName: primaryTravellerName.trim() }),
            ...(primaryPhone && { phone: primaryPhone.trim() }),
            ...(primaryEmail && { email: primaryEmail.trim().toLowerCase() }),
          },
        });
      }
    } else if (currentTraveller && (primaryTravellerName || primaryPhone || primaryEmail)) {
      await db.traveller.update({
        where: { id: currentTraveller.id },
        data: {
          ...(primaryTravellerName && { fullName: primaryTravellerName.trim() }),
          ...(primaryPhone && { phone: primaryPhone.trim() }),
          ...(primaryEmail && { email: primaryEmail.trim().toLowerCase() }),
        },
      });
    }

    // Handle cancellation seat release atomically
    if (bookingStatus === 'CANCELLED') {
      const seatIds = booking.seatBookings.map((sb) => sb.busSeatId);
      const assignedSeats = booking.travellers.map((t) => t.assignedSeatNumber).filter(Boolean) as string[];

      await db.$transaction(async (tx) => {
        await tx.booking.update({
          where: { id: booking.id },
          data: updateData,
        });

        if (booking.seatBookings.length > 0) {
          await tx.seatBooking.updateMany({
            where: { bookingId: booking.id },
            data: { status: 'CANCELLED' },
          });
        }

        if (seatIds.length > 0) {
          await tx.busSeat.updateMany({
            where: { id: { in: seatIds } },
            data: { status: 'AVAILABLE', isAvailable: true },
          });
        }

        if (booking.busId && assignedSeats.length > 0) {
          await tx.busSeat.updateMany({
            where: { busId: booking.busId, seatNumber: { in: assignedSeats } },
            data: { status: 'AVAILABLE', isAvailable: true },
          });
        }

        await tx.ticket.updateMany({
          where: { bookingId: booking.id },
          data: { status: 'CANCELLED' },
        });
      });
    } else {
      await db.booking.update({
        where: { id: booking.id },
        data: updateData,
      });
    }

    await createAuditLog({
      action: bookingStatus === 'CANCELLED' ? 'BOOKING_CANCELLED' : 'ADMIN_BOOKING_UPDATE',
      entityType: 'BOOKING',
      entityId: booking.id,
      bookingId: booking.bookingId,
      performedBy: adminIdentity,
      oldValue: JSON.stringify({
        primaryTravellerName: booking.primaryTravellerName,
        bookingStatus: booking.bookingStatus,
        paymentStatus: booking.paymentStatus,
        remainingBalance: booking.remainingBalance,
      }),
      newValue: JSON.stringify(updateData),
    });

    const refreshedBooking = await db.booking.findUnique({
      where: { id: booking.id },
      include: {
        travellers: {
          include: {
            ticket: true,
            seatBooking: {
              include: {
                busSeat: true,
              },
            },
          },
        },
        bus: true,
        package: true,
        payments: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return NextResponse.json({ success: true, booking: refreshedBooking });
  } catch (error) {
    console.error('Error updating booking:', error);
    return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const {
      fullName,
      phone,
      email,
      gender,
      rollNumber,
      emergencyContactName,
      emergencyContactPhone,
      sittingPreference,
      busId,
      seatNumber,
      isStaffAllocation,
      paymentStatus = 'PAID',
      bookingStatus = 'CONFIRMED',
      notes,
    } = body;

    if (!fullName || !phone) {
      return NextResponse.json({ error: 'Full name and phone are required' }, { status: 400 });
    }

    // Get active trip and package
    const trip =
      (await db.trip.findFirst({ where: { status: 'OPEN_FOR_BOOKING' }, include: { packages: true, buses: true } })) ||
      (await db.trip.findFirst({ include: { packages: true, buses: true } }));

    if (!trip || !trip.packages || trip.packages.length === 0) {
      return NextResponse.json({ error: 'No active expedition trip configured' }, { status: 500 });
    }

    const targetPackage = trip.packages[0];
    const targetBus = busId
      ? trip.buses.find((b) => b.id === busId)
      : trip.buses.find((b) => b.busNumber.includes('01')) || trip.buses[0];

    const cleanPhone = String(phone).replace(/[^0-9]/g, '').slice(-10);
    const bookingId = `GHE-ADM-${Math.random().toString(36).substring(2, 6).toUpperCase()}${cleanPhone.slice(-3)}`;

    // Pricing
    const isStaff = Boolean(isStaffAllocation);
    const totalAmount = isStaff ? 0 : targetPackage.price || 6200;
    const reservationAmount = isStaff ? 0 : paymentStatus === 'PAID' ? 1000 : 0;
    const remainingBalance = Math.max(0, totalAmount - reservationAmount);

    // Auto-create or find user
    let user = await db.user.findFirst({
      where: {
        OR: [
          { phone: cleanPhone },
          email ? { email: String(email).trim().toLowerCase() } : undefined,
        ].filter(Boolean) as any[],
      },
    });

    if (!user) {
      user = await db.user.create({
        data: {
          name: fullName.trim(),
          phone: cleanPhone,
          email: email ? String(email).trim().toLowerCase() : `${cleanPhone}@phone.himalayaescape.invalid`,
          role: 'USER',
        },
      });
    }

    // Allocate bus seat if provided
    let assignedSeat: string | null = null;
    if (targetBus && seatNumber) {
      const busSeat = await db.busSeat.findFirst({
        where: { busId: targetBus.id, seatNumber },
      });
      if (busSeat) {
        await db.busSeat.update({
          where: { id: busSeat.id },
          data: { status: 'BOOKED', isAvailable: false },
        });
        assignedSeat = seatNumber;
      }
    }

    const notePrefix = isStaff ? 'STAFF / ADMIN COMPLIMENTARY SEAT' : 'MANUAL ADMIN RESERVATION';
    const combinedNotes = [notePrefix, notes].filter(Boolean).join(' | ');

    // Create booking
    const booking = await db.booking.create({
      data: {
        bookingId,
        tripId: trip.id,
        packageId: targetPackage.id,
        userId: user.id,
        primaryTravellerName: fullName.trim(),
        primaryPhone: cleanPhone,
        primaryEmail: email ? String(email).trim().toLowerCase() : `${cleanPhone}@phone.himalayaescape.invalid`,
        gender: gender || 'NOT_SPECIFIED',
        emergencyContactName: emergencyContactName || 'Parent / Guardian',
        emergencyContactPhone: emergencyContactPhone || cleanPhone,
        sittingPreference: sittingPreference || 'NO_PREFERENCE',
        travellersCount: 1,
        totalAmount,
        reservationAmount,
        discountAmount: 0,
        finalAmount: totalAmount,
        remainingBalance,
        paymentStatus,
        bookingStatus,
        busId: targetBus?.id,
        notes: combinedNotes,
        travellers: {
          create: {
            fullName: fullName.trim(),
            phone: cleanPhone,
            email: email ? String(email).trim().toLowerCase() : `${cleanPhone}@phone.himalayaescape.invalid`,
            gender: gender || 'NOT_SPECIFIED',
            rollNumber: rollNumber || null,
            assignedSeatNumber: assignedSeat,
            assignedBusNumber: targetBus?.busNumber || 'Bus 01',
          },
        },
        payments: {
          create: {
            razorpayOrderId: `ADMIN-MANUAL-${Date.now()}`,
            amount: reservationAmount,
            currency: 'INR',
            paymentType: 'RESERVATION',
            status: paymentStatus === 'PAID' ? 'CAPTURED' : 'PENDING',
          },
        },
      },
      include: {
        travellers: true,
        bus: true,
        package: true,
        payments: true,
      },
    });

    const adminIdentity = admin.name ? `Admin: ${admin.name} (${admin.email})` : `Admin: ${admin.email}`;
    await createAuditLog({
      action: 'MANUAL_RESERVATION_CREATED',
      entityType: 'BOOKING',
      entityId: booking.id,
      bookingId,
      performedBy: adminIdentity,
      newValue: JSON.stringify({ fullName, phone: cleanPhone, seat: assignedSeat, isStaff }),
    });

    return NextResponse.json({ success: true, booking });
  } catch (err: any) {
    console.error('Error creating manual reservation:', err);
    return NextResponse.json({ error: err.message || 'Failed to create manual reservation' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const bookingId = searchParams.get('bookingId') || searchParams.get('id');

    if (!bookingId) {
      return NextResponse.json({ error: 'Booking ID is required' }, { status: 400 });
    }

    const booking = await db.booking.findFirst({
      where: {
        OR: [{ bookingId }, { id: bookingId }],
      },
      include: {
        travellers: true,
        seatBookings: true,
      },
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // 1. Release all bus seats assigned to travellers or seatBookings
    if (booking.busId) {
      const seatNumbers = booking.travellers.map((t) => t.assignedSeatNumber).filter(Boolean) as string[];
      if (seatNumbers.length > 0) {
        await db.busSeat.updateMany({
          where: {
            busId: booking.busId,
            seatNumber: { in: seatNumbers },
          },
          data: {
            status: 'AVAILABLE',
            isAvailable: true,
          },
        });
      }
    }

    // 2. Delete child records
    await db.seatBooking.deleteMany({ where: { bookingId: booking.id } });
    await db.ticket.deleteMany({ where: { bookingId: booking.id } });
    await db.payment.deleteMany({ where: { bookingId: booking.id } });
    await db.traveller.deleteMany({ where: { bookingId: booking.id } });

    // 3. Delete booking
    await db.booking.delete({ where: { id: booking.id } });

    const adminIdentity = admin.name ? `Admin: ${admin.name} (${admin.email})` : `Admin: ${admin.email}`;
    await createAuditLog({
      action: 'BOOKING_DELETED',
      entityType: 'BOOKING',
      entityId: booking.id,
      bookingId: booking.bookingId,
      performedBy: adminIdentity,
      oldValue: JSON.stringify({ primaryName: booking.primaryTravellerName, phone: booking.primaryPhone }),
    });

    return NextResponse.json({
      success: true,
      message: `Booking ${booking.bookingId} and seats successfully released.`,
    });
  } catch (err: any) {
    console.error('Error deleting booking:', err);
    return NextResponse.json({ error: err.message || 'Failed to delete booking' }, { status: 500 });
  }
}
