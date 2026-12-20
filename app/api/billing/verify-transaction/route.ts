import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentCustomer } from '@/lib/customer-auth';
import { getPaddleSubscription, getPaddleTransaction } from '@/lib/paddle';
import { syncPaddleSubscriptionToDb } from '@/lib/paddle-sync';

const schema = z.object({
  transactionId: z.string().min(4),
});

export async function POST(req: NextRequest) {
  const customer = await getCurrentCustomer();
  if (!customer) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid transactionId' },
        { status: 400 }
      );
    }

    const tx = await getPaddleTransaction(parsed.data.transactionId);
    if (tx.status !== 'completed' && tx.status !== 'billed') {
      return NextResponse.json(
        { error: `Transaction status is ${tx.status}` },
        { status: 400 }
      );
    }

    if (!tx.subscription_id) {
      return NextResponse.json({ verified: true, subscription: null });
    }

    const subDto = await getPaddleSubscription(tx.subscription_id);
    const subscription = await syncPaddleSubscriptionToDb(subDto, customer.id);

    return NextResponse.json({ verified: true, subscription });
  } catch (error) {
    console.error('Verify transaction error:', error);
    return NextResponse.json(
      { error: 'Unable to verify transaction' },
      { status: 500 }
    );
  }
}
