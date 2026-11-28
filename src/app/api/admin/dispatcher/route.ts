export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { enqueueWhatsAppMessage, fetchWhatsAppQueue } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim() || '';

    // Fetch registered leads & travellers
    const users = await db.user.findMany({
      where: {
        role: { not: 'SUPER_ADMIN' },
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
        bookings: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            bookingId: true,
            bookingStatus: true,
            paymentStatus: true,
            primaryPhone: true,
            travellersCount: true,
          },
        },
      },
    });

    const leads = users.map((u) => {
      const phone = u.phone || u.bookings?.[0]?.primaryPhone || null;
      const latestBooking = u.bookings?.[0];
      const isSystemEmail = u.email?.includes('@phone.himalayaescape.invalid');

      let leadStatus = 'VISITOR_LEAD';
      if (latestBooking) {
        if (latestBooking.bookingStatus === 'CONFIRMED' || latestBooking.paymentStatus === 'PAID') {
          leadStatus = 'CONFIRMED_TRAVELLER';
        } else {
          leadStatus = 'PENDING_RESERVATION';
        }
      }

      return {
        id: u.id,
        name: u.name || 'Expedition Traveller',
        email: isSystemEmail ? null : u.email,
        phone: phone ? phone.replace(/[^0-9]/g, '').slice(-10) : null,
        status: leadStatus,
        createdAt: u.createdAt,
        bookingId: latestBooking?.bookingId || null,
        travellersCount: latestBooking?.travellersCount || 1,
      };
    });

    // Also fetch recent queue items from Supabase
    const queue = await fetchWhatsAppQueue(50);

    return NextResponse.json({
      success: true,
      leads,
      queue,
      metaConfigured: Boolean(process.env.WHATSAPP_CLOUD_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
    });
  } catch (err: any) {
    console.error('[ADMIN_DISPATCHER_GET_FAIL]', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { action, recipientPhone, recipientName, messageBody, eventType } = body;

    if (!recipientPhone || !messageBody) {
      return NextResponse.json({ error: 'Recipient phone and message body are required' }, { status: 400 });
    }

    const cleanPhone = recipientPhone.replace(/[^0-9]/g, '');
    const internationalPhone = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone.slice(-10)}`;

    // 1. Log / Enqueue into Supabase Realtime Queue
    await enqueueWhatsAppMessage({
      recipientPhone: internationalPhone,
      recipientName: recipientName || 'Traveller',
      messageBody,
      eventType: eventType || 'LEAD_OUTREACH',
    });

    // 2. Direct Meta WhatsApp Cloud API Dispatch if configured
    let metaResult = null;
    const metaToken = process.env.WHATSAPP_CLOUD_API_TOKEN;
    const metaPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;

    if (metaToken && metaPhoneId) {
      try {
        const metaRes = await fetch(`https://graph.facebook.com/v19.0/${metaPhoneId}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${metaToken}`,
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: internationalPhone,
            type: 'text',
            text: { body: messageBody },
          }),
        });

        const metaData = await metaRes.json();
        metaResult = {
          dispatchedViaMeta: metaRes.ok,
          metaResponse: metaData,
        };
      } catch (metaErr: any) {
        metaResult = {
          dispatchedViaMeta: false,
          error: metaErr?.message,
        };
      }
    }

    // 3. Generate instant deep-link URL for web/mobile dispatch
    const deepLinkUrl = `https://wa.me/${internationalPhone}?text=${encodeURIComponent(messageBody)}`;

    return NextResponse.json({
      success: true,
      deepLinkUrl,
      metaResult,
      message: 'Greeting enqueued and dispatch link ready',
    });
  } catch (err: any) {
    console.error('[ADMIN_DISPATCHER_POST_FAIL]', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
