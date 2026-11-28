export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentAdmin, createAuditLog } from '@/lib/server-utils';
import { signUserSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required for impersonation' }, { status: 400 });
    }

    const targetUser = await db.user.findFirst({
      where: {
        OR: [{ id: userId }, { phone: userId }],
      },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'Target user account not found' }, { status: 404 });
    }

    // Sign user session token
    const sessionToken = signUserSession({
      id: targetUser.id,
      name: targetUser.name || 'Traveller',
      phone: targetUser.phone || null,
      email: targetUser.email || null,
      image: targetUser.image || null,
      role: targetUser.role || 'USER',
    });

    const adminIdentity = admin.name ? `Admin: ${admin.name} (${admin.email})` : `Admin: ${admin.email}`;
    await createAuditLog({
      action: 'ADMIN_USER_IMPERSONATION',
      entityType: 'USER',
      entityId: targetUser.id,
      performedBy: adminIdentity,
      newValue: `Impersonated customer session for ${targetUser.name || targetUser.phone}`,
    });

    const response = NextResponse.json({
      success: true,
      message: `Impersonation session created for ${targetUser.name || targetUser.phone}`,
      redirectUrl: '/my-booking',
      user: {
        id: targetUser.id,
        name: targetUser.name,
        phone: targetUser.phone,
        email: targetUser.email,
      },
    });

    response.cookies.set('user_session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    response.cookies.set('gla_user_session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (err: any) {
    console.error('Impersonation error:', err);
    return NextResponse.json({ error: err.message || 'Impersonation failed' }, { status: 500 });
  }
}
