export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentAdmin } from '@/lib/server-utils';
import { getTripConfig, getSeatAvailability } from '@/lib/trip-config';



export async function GET() {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 1. Bookings summary
    const bookings = await db.booking.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        travellers: true,
        bus: true,
        package: true,
        payments: true,
      },
    });

    // 2. Travellers summary
    const travellers = await db.traveller.findMany({
      orderBy: { fullName: 'asc' },
      include: {
        booking: {
          select: {
            bookingId: true,
            bookingStatus: true,
            paymentStatus: true,
            bus: { select: { busNumber: true } },
          },
        },
      },
    });

    // 3. Payments
    const payments = await db.payment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        booking: {
          select: {
            bookingId: true,
            primaryTravellerName: true,
            primaryPhone: true,
            primaryEmail: true,
          },
        },
      },
    });

    // 4. Expenses
    const expenses = await db.expense.findMany();
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    // Financial totals (Excluding Admin / Staff complimentary allocations)
    const adminPhones = new Set(['9368287947', '7017936338', '7668972054', '6398412828']);
    const isStaffOrAdminBooking = (b: any) => {
      const cleanPhone = b.primaryPhone ? b.primaryPhone.replace(/[^0-9]/g, '').slice(-10) : '';
      const notesUpper = (b.notes || '').toUpperCase();
      return (
        adminPhones.has(cleanPhone) ||
        notesUpper.includes('ADMIN') ||
        notesUpper.includes('STAFF') ||
        notesUpper.includes('COORDINATOR') ||
        notesUpper.includes('ALLOCATED')
      );
    };

    const confirmedBookings = bookings.filter((b) => b.bookingStatus === 'CONFIRMED');
    const payingStudentBookings = confirmedBookings.filter((b) => !isStaffOrAdminBooking(b));

    const totalRevenue = payingStudentBookings.reduce((sum, b) => sum + b.finalAmount, 0);
    const reservationCollected = payingStudentBookings.reduce((sum, b) => sum + b.reservationAmount, 0);
    const remainingReceivable = payingStudentBookings.reduce((sum, b) => sum + b.remainingBalance, 0);
    const totalDiscounts = payingStudentBookings.reduce((sum, b) => sum + b.discountAmount, 0);

    const netProfitOrLoss = totalRevenue - totalExpenses;

    const seatAvail = await getSeatAvailability();
    const tripConfig = seatAvail.tripConfig;
    const balanceDue = Math.max(0, tripConfig.packagePrice - tripConfig.depositPrice);

    return NextResponse.json({
      summary: {
        totalRevenue,
        reservationCollected,
        remainingReceivable,
        totalExpenses,
        totalDiscounts,
        netProfitOrLoss,
        totalBookings: bookings.length,
        confirmedBookingsCount: confirmedBookings.length,
        totalTravellers: travellers.length,
        checkedInTravellers: travellers.filter((t) => t.checkInStatus === 'CHECKED_IN').length,
        capacity: tripConfig.totalCapacity,
        packagePrice: tripConfig.packagePrice,
        groupPackagePrice: tripConfig.groupPackagePrice,
        groupSizeThreshold: tripConfig.groupSizeThreshold,
        depositPrice: tripConfig.depositPrice,
        balanceDue,
        availableSeats: seatAvail.availableSeats,
        heldSeats: seatAvail.heldCount,
        blockedSeats: seatAvail.blockedCount,
      },
      tripConfig,
      bookings,
      travellers,
      payments,
      expenses,
    });
  } catch (error) {
    console.error('Error generating reports:', error);
    return NextResponse.json({ error: 'Failed to generate reports' }, { status: 500 });
  }
}
