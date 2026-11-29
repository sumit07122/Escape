export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getUserSessionFromRequest, signUserSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const user = await getUserSessionFromRequest(request);
    if (!user) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    // Verify user exists in database
    let dbUser = null;
    try {
      dbUser = await db.user.findUnique({ where: { id: user.id } });
      if (!dbUser && (user.phone || user.email)) {
        dbUser = await db.user.findFirst({
          where: {
            OR: [
              user.phone ? { phone: user.phone } : undefined,
              user.email ? { email: user.email } : undefined,
            ].filter(Boolean) as any[],
          },
        });
      }
    } catch {}

    // If user has a valid session but is missing from DB, auto-create to keep session consistent
    if (!dbUser) {
      try {
        const cleanPhone = user.phone || null;
        const cleanEmail = user.email || (cleanPhone ? `${cleanPhone}@phone.himalayaescape.invalid` : `${Date.now()}@user.himalayaescape.invalid`);
        dbUser = await db.user.create({
          data: {
            name: user.name || 'Traveller',
            email: cleanEmail,
            phone: cleanPhone,
            role: 'USER',
          },
        });
      } catch (err) {
        console.warn('Auto-create user notice in /api/auth/me:', err);
      }
    }

    const resolvedUser = {
      id: dbUser?.id || user.id,
      name: dbUser?.name || user.name,
      email: dbUser?.email || user.email,
      phone: dbUser?.phone || user.phone,
      role: dbUser?.role || user.role,
      image: dbUser?.image || user.image,
    };

    const res = NextResponse.json({
      authenticated: true,
      user: resolvedUser,
    });

    // If DB user ID differed from session cookie ID, refresh the cookie seamlessly
    if (dbUser && dbUser.id !== user.id) {
      const newToken = signUserSession({
        id: dbUser.id,
        name: resolvedUser.name || 'Traveller',
        email: resolvedUser.email,
        phone: resolvedUser.phone,
        role: resolvedUser.role,
        image: resolvedUser.image,
      });
      res.cookies.set('user_session', newToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
      });
      res.cookies.set('gla_user_session', newToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
      });
    }

    return res;
  } catch {
    return NextResponse.json({ authenticated: false, user: null });
  }
}
