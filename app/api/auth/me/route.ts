import { NextResponse } from 'next/server';
import { getLatestSubscriptionForCustomer } from '@/lib/billing-db';
import {
  CUSTOMER_SESSION_COOKIE,
  getCurrentCustomer,
} from '@/lib/customer-auth';

export async function GET() {
  const customer = await getCurrentCustomer();
  if (!customer) {
    const res = NextResponse.json({ customer: null, subscription: null });
    res.cookies.set(CUSTOMER_SESSION_COOKIE, '', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 0,
    });
    return res;
  }
  const subscription = await getLatestSubscriptionForCustomer(customer.id);
  return NextResponse.json({ customer, subscription });
}
