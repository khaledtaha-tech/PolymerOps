import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  SUBSCRIPTION_PLANS,
  type BillingInterval,
  type SubscriptionPlan,
} from '@/lib/billing-config';

export type PaddleEnvironment = 'sandbox' | 'production';

export function getPaddleEnvironment(): PaddleEnvironment {
  return process.env.NEXT_PUBLIC_PADDLE_ENV === 'production'
    ? 'production'
    : 'sandbox';
}

export function getPaddleApiBaseUrl(): string {
  return getPaddleEnvironment() === 'production'
    ? 'https://api.paddle.com'
    : 'https://sandbox-api.paddle.com';
}

export function resolvePlanFromPriceId(
  priceId: string
): { planId: SubscriptionPlan['id']; billingInterval: BillingInterval } | null {
  for (const plan of SUBSCRIPTION_PLANS) {
    if (plan.paddleMonthlyPriceId && plan.paddleMonthlyPriceId === priceId) {
      return { planId: plan.id, billingInterval: 'month' };
    }
    if (plan.paddleAnnualPriceId && plan.paddleAnnualPriceId === priceId) {
      return { planId: plan.id, billingInterval: 'year' };
    }
  }
  return null;
}

export function verifyPaddleWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
  maxToleranceSeconds = 300
): boolean {
  if (!signatureHeader || !secret) return false;

  const parts = signatureHeader.split(';').reduce<Record<string, string>>((acc, part) => {
    const [k, v] = part.split('=');
    if (k && v) acc[k.trim()] = v.trim();
    return acc;
  }, {});

  const ts = parts.ts;
  const h1 = parts.h1;
  if (!ts || !h1 || !/^\d+$/.test(ts) || !/^[a-f0-9]+$/i.test(h1)) {
    return false;
  }

  // Replay protection
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - Number(ts)) > maxToleranceSeconds) {
    return false;
  }

  const signedPayload = `${ts}:${rawBody}`;
  const expectedHex = createHmac('sha256', secret)
    .update(signedPayload, 'utf8')
    .digest('hex');

  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const providedBuf = Buffer.from(h1, 'hex');
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }

  return timingSafeEqual(expectedBuf, providedBuf);
}

async function paddleApiFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const apiKey = process.env.PADDLE_API_KEY;
  if (!apiKey) {
    throw new Error('PADDLE_API_KEY is not configured');
  }

  const res = await fetch(`${getPaddleApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });

  const json = await res.json();
  if (!res.ok) {
    const detail = json?.error?.detail || json?.error?.code || res.statusText;
    throw new Error(`Paddle API error (${res.status}): ${detail}`);
  }
  return json.data as T;
}

export interface PaddleSubscriptionDto {
  id: string;
  status: string;
  customer_id: string;
  custom_data?: Record<string, unknown> | null;
  current_billing_period?: {
    starts_at: string;
    ends_at: string;
  } | null;
  scheduled_change?: {
    action: string;
    effective_at: string;
  } | null;
  canceled_at?: string | null;
  management_urls?: {
    update_payment_method?: string;
    cancel?: string;
  } | null;
  items?: Array<{
    price?: {
      id: string;
      billing_cycle?: { interval?: 'day' | 'week' | 'month' | 'year' };
    };
  }>;
}

export interface PaddleTransactionDto {
  id: string;
  status: string;
  customer_id: string | null;
  subscription_id: string | null;
  custom_data?: Record<string, unknown> | null;
}

export async function getPaddleSubscription(
  subscriptionId: string
): Promise<PaddleSubscriptionDto> {
  return paddleApiFetch<PaddleSubscriptionDto>(
    `/subscriptions/${encodeURIComponent(subscriptionId)}`
  );
}

export async function getPaddleTransaction(
  transactionId: string
): Promise<PaddleTransactionDto> {
  return paddleApiFetch<PaddleTransactionDto>(
    `/transactions/${encodeURIComponent(transactionId)}`
  );
}

export async function cancelPaddleSubscription(
  subscriptionId: string,
  effectiveFrom: 'next_billing_period' | 'immediately' = 'next_billing_period'
): Promise<PaddleSubscriptionDto> {
  return paddleApiFetch<PaddleSubscriptionDto>(
    `/subscriptions/${encodeURIComponent(subscriptionId)}/cancel`,
    {
      method: 'POST',
      body: JSON.stringify({ effective_from: effectiveFrom }),
    }
  );
}
