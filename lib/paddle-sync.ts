import {
  findCustomerByEmail,
  findCustomerById,
  findCustomerByPaddleId,
  linkPaddleCustomer,
  upsertSubscription,
  type SubscriptionRecord,
} from '@/lib/billing-db';
import {
  resolvePlanFromPriceId,
  type PaddleSubscriptionDto,
} from '@/lib/paddle';
import type { BillingInterval, SubscriptionPlan } from '@/lib/billing-config';

export async function syncPaddleSubscriptionToDb(
  sub: PaddleSubscriptionDto,
  fallbackCustomerId?: number
): Promise<SubscriptionRecord | null> {
  let customerId = fallbackCustomerId ?? null;

  const customCustomerId = Number(sub.custom_data?.customer_id);
  if (!customerId && Number.isFinite(customCustomerId) && customCustomerId > 0) {
    const existing = await findCustomerById(customCustomerId);
    if (existing) customerId = existing.id;
  }

  if (!customerId && sub.customer_id) {
    const byPaddle = await findCustomerByPaddleId(sub.customer_id);
    if (byPaddle) customerId = byPaddle.id;
  }

  if (!customerId && typeof sub.custom_data?.customer_email === 'string') {
    const byEmail = await findCustomerByEmail(sub.custom_data.customer_email);
    if (byEmail) customerId = byEmail.id;
  }

  if (!customerId) {
    return null;
  }

  if (sub.customer_id) {
    await linkPaddleCustomer(customerId, sub.customer_id);
  }

  const firstItem = sub.items?.[0];
  const priceId = firstItem?.price?.id || '';
  const resolved = resolvePlanFromPriceId(priceId);

  const customPlan = sub.custom_data?.plan_id as SubscriptionPlan['id'] | undefined;
  const planId: SubscriptionPlan['id'] =
    resolved?.planId ??
    (customPlan === 'starter' || customPlan === 'pro' || customPlan === 'plant'
      ? customPlan
      : 'pro');

  const rawInterval = firstItem?.price?.billing_cycle?.interval;
  const billingInterval: BillingInterval =
    resolved?.billingInterval ??
    (rawInterval === 'year' || sub.custom_data?.interval === 'year'
      ? 'year'
      : 'month');

  const cancelAtPeriodEnd =
    sub.scheduled_change?.action === 'cancel' || sub.status === 'canceled';

  return upsertSubscription({
    customerId,
    paddleSubscriptionId: sub.id,
    paddleCustomerId: sub.customer_id,
    paddlePriceId: priceId || `${planId}_${billingInterval}`,
    planId,
    billingInterval,
    status: sub.status,
    currentPeriodStart: sub.current_billing_period?.starts_at ?? null,
    currentPeriodEnd: sub.current_billing_period?.ends_at ?? null,
    cancelAtPeriodEnd,
    canceledAt: sub.canceled_at ?? null,
    managementUrls: sub.management_urls ?? undefined,
  });
}
