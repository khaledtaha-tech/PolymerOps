import { NextResponse } from 'next/server';
import { getLatestSubscriptionForCustomer } from '@/lib/billing-db';
import { getCurrentCustomer } from '@/lib/customer-auth';
import { cancelPaddleSubscription } from '@/lib/paddle';
import { syncPaddleSubscriptionToDb } from '@/lib/paddle-sync';

export async function POST() {
  const customer = await getCurrentCustomer();
  if (!customer) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const sub = await getLatestSubscriptionForCustomer(customer.id);
  if (!sub || sub.status === 'canceled') {
    return NextResponse.json(
      { error: 'No active subscription found' },
      { status: 404 }
    );
  }

  try {
    const updatedSub = await cancelPaddleSubscription(
      sub.paddle_subscription_id,
      'next_billing_period'
    );
    const saved = await syncPaddleSubscriptionToDb(updatedSub, customer.id);
    return NextResponse.json({ subscription: saved });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    return NextResponse.json(
      { error: 'Unable to cancel subscription' },
      { status: 500 }
    );
  }
}
