import { NextRequest, NextResponse } from 'next/server';
import { recordWebhookEventIfNew } from '@/lib/billing-db';
import {
  notifyIndependentAppWebhook,
  upsertGatewayPayment,
} from '@/lib/gateway-db';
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

      const appKey = subDto.custom_data?.app_key;
      const externalUserId = subDto.custom_data?.external_user_id;
      if (typeof appKey === 'string' && typeof externalUserId === 'string') {
        const firstItem = subDto.items?.[0];
        const rawInterval = firstItem?.price?.billing_cycle?.interval;
        const payment = await upsertGatewayPayment({
          appKey,
          externalUserId,
          customerEmail:
            typeof subDto.custom_data?.customer_email === 'string'
              ? subDto.custom_data.customer_email
              : '',
          planName:
            typeof subDto.custom_data?.plan_name === 'string'
              ? subDto.custom_data.plan_name
              : '',
          billingCycle: rawInterval === 'year' ? 'year' : 'month',
          paddleSubscriptionId: subDto.id,
          paddlePriceId: firstItem?.price?.id || '',
          status: subDto.status,
          currentPeriodEnd: subDto.current_billing_period?.ends_at ?? null,
        });
        await notifyIndependentAppWebhook(payment, event.event_type);
      }
    } else if (event.event_type === 'transaction.completed') {
      const txDto = event.data as PaddleTransactionDto;
      let subDto: PaddleSubscriptionDto | null = null;
      if (txDto.subscription_id && process.env.PADDLE_API_KEY) {
        subDto = await getPaddleSubscription(txDto.subscription_id);
        await syncPaddleSubscriptionToDb(subDto);
      }

      const customData = txDto.custom_data ?? subDto?.custom_data;
      const appKey = customData?.app_key;
      const externalUserId = customData?.external_user_id;
      if (typeof appKey === 'string' && typeof externalUserId === 'string') {
        const cycle =
          customData?.billing_cycle === 'year'
            ? 'year'
            : customData?.billing_cycle === 'one_time'
              ? 'one_time'
              : 'month';
        const payment = await upsertGatewayPayment({
          appKey,
          externalUserId,
          customerEmail:
            typeof customData?.customer_email === 'string'
              ? customData.customer_email
              : '',
          planName:
            typeof customData?.plan_name === 'string'
              ? customData.plan_name
              : '',
          billingCycle: cycle,
          paddleTransactionId: txDto.id,
          paddleSubscriptionId: txDto.subscription_id,
          status: subDto?.status ?? 'completed',
          currentPeriodEnd: subDto?.current_billing_period?.ends_at ?? null,
        });
        await notifyIndependentAppWebhook(payment, event.event_type);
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
