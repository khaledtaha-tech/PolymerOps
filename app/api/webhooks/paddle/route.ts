import { NextRequest, NextResponse } from 'next/server';
import { recordWebhookEventIfNew } from '@/lib/billing-db';
import {
  getPaddleSubscription,
  verifyPaddleWebhookSignature,
  type PaddleSubscriptionDto,
  type PaddleTransactionDto,
} from '@/lib/paddle';
import { syncPaddleSubscriptionToDb } from '@/lib/paddle-sync';

const SUBSCRIPTION_EVENTS = new Set([
  'subscription.created',
  'subscription.activated',
  'subscription.updated',
  'subscription.resumed',
  'subscription.paused',
  'subscription.past_due',
  'subscription.canceled',
  'subscription.trialing',
]);

export async function POST(req: NextRequest) {
  const secret = process.env.PADDLE_WEBHOOK_SECRET;
  if (!secret) {
    console.error('PADDLE_WEBHOOK_SECRET is not configured');
    return NextResponse.json(
      { error: 'Webhook secret not configured' },
      { status: 500 }
    );
  }

  const rawBody = await req.text();
  const signatureHeader = req.headers.get('paddle-signature');

  if (!verifyPaddleWebhookSignature(rawBody, signatureHeader, secret)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let event: {
    event_id: string;
    event_type: string;
    occurred_at: string;
    data: unknown;
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  try {
    const isNew = await recordWebhookEventIfNew({
      eventId: event.event_id,
      eventType: event.event_type,
      occurredAt: event.occurred_at || new Date().toISOString(),
      payload: event,
    });

    if (!isNew) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    if (SUBSCRIPTION_EVENTS.has(event.event_type)) {
      const subDto = event.data as PaddleSubscriptionDto;
      await syncPaddleSubscriptionToDb(subDto);
    } else if (event.event_type === 'transaction.completed') {
      const txDto = event.data as PaddleTransactionDto;
      if (txDto.subscription_id && process.env.PADDLE_API_KEY) {
        const subDto = await getPaddleSubscription(txDto.subscription_id);
        await syncPaddleSubscriptionToDb(subDto);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Paddle webhook processing error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
