import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getPaddleSubscription, getPaddleTransaction } from '@/lib/paddle';
import {
  notifyIndependentAppWebhook,
  upsertGatewayPayment,
} from '@/lib/gateway-db';

const verifySchema = z.object({
  transactionId: z.string().min(4),
  appKey: z.string().min(1),
  externalUserId: z.string().min(1),
  customerEmail: z.string().email().optional(),
  planName: z.string().optional(),
  billingCycle: z.enum(['month', 'year', 'one_time']).optional().default('month'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid verification payload' },
        { status: 400 }
      );
    }

    const { transactionId, appKey, externalUserId, customerEmail, planName, billingCycle } =
      parsed.data;

    const tx = await getPaddleTransaction(transactionId);
    if (tx.status !== 'completed' && tx.status !== 'billed') {
      return NextResponse.json(
        { error: `Transaction status is ${tx.status}` },
        { status: 400 }
      );
    }

    let status: string = 'completed';
    let periodEnd: string | null = null;
    if (tx.subscription_id) {
      const sub = await getPaddleSubscription(tx.subscription_id);
      status = sub.status;
      periodEnd = sub.current_billing_period?.ends_at ?? null;
    }

    const payment = await upsertGatewayPayment({
      appKey,
      externalUserId,
      customerEmail: customerEmail || '',
      planName: planName || '',
      billingCycle,
      paddleTransactionId: tx.id,
      paddleSubscriptionId: tx.subscription_id,
      status,
      currentPeriodEnd: periodEnd,
    });

    await notifyIndependentAppWebhook(payment, 'payment.verified');

    return NextResponse.json({ verified: true, payment });
  } catch (error) {
    console.error('Gateway verify error:', error);
    return NextResponse.json(
      { error: 'Unable to verify payment' },
      { status: 500 }
    );
  }
}
