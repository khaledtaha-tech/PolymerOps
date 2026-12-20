import { NextResponse } from 'next/server';
import { getLatestSubscriptionForCustomer } from '@/lib/billing-db';
import { getCurrentCustomer } from '@/lib/customer-auth';

export async function GET() {
  const customer = await getCurrentCustomer();
  if (!customer) {
    return NextResponse.json({ customer: null, subscription: null });
  }
  const subscription = await getLatestSubscriptionForCustomer(customer.id);
  return NextResponse.json({ customer, subscription });
}
