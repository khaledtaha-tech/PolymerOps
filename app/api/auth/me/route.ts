import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import {
  CUSTOMER_SESSION_COOKIE,
  getCurrentCustomer,
} from '@/lib/customer-auth';

export async function GET() {
  const adminActive = await isAdmin();
  const customer = await getCurrentCustomer();

  if (!customer && !adminActive) {
    const res = NextResponse.json({ customer: null, isAdmin: false });
    res.cookies.set(CUSTOMER_SESSION_COOKIE, '', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 0,
    });
    return res;
  }

  return NextResponse.json({
    customer,
    isAdmin: adminActive,
    adminEmail: adminActive ? process.env.ADMIN_EMAIL || 'Admin' : null,
  });
}
