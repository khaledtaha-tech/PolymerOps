import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { database } from '@/lib/db';
import { APPLICATIONS_DATA } from '@/lib/apps-data';

export interface RegisteredAppRecord {
  id: number;
  app_key: string;
  name: string;
  app_url: string;
  webhook_url: string;
  api_secret: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface GatewayPaymentRecord {
  id: number;
  app_key: string;
  external_user_id: string;
  customer_email: string;
  plan_name: string;
  billing_cycle: 'month' | 'year' | 'one_time';
  amount_cents: number;
  currency: string;
  paddle_transaction_id: string | null;
  paddle_subscription_id: string | null;
  paddle_price_id: string;
  status: string;
  current_period_end: string | null;
  webhook_delivered: boolean;
  last_webhook_status: string;
  created_at: string;
  updated_at: string;
}

let gatewaySchemaReady = false;
let gatewaySchemaPromise: Promise<void> | null = null;

export async function ensureGatewaySchema(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not configured');
  }
  if (gatewaySchemaReady) return;
  if (gatewaySchemaPromise) return gatewaySchemaPromise;

  gatewaySchemaPromise = (async () => {
    const pool = database();
    await pool.query(`
      CREATE TABLE IF NOT EXISTS registered_apps (
        id bigserial PRIMARY KEY,
        app_key text UNIQUE NOT NULL,
        name text NOT NULL,
        app_url text NOT NULL DEFAULT '',
        webhook_url text NOT NULL DEFAULT '',
        api_secret text NOT NULL,
        is_active boolean NOT NULL DEFAULT true,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS gateway_payments (
        id bigserial PRIMARY KEY,
        app_key text NOT NULL,
        external_user_id text NOT NULL,
        customer_email text NOT NULL DEFAULT '',
        plan_name text NOT NULL DEFAULT '',
        billing_cycle text NOT NULL DEFAULT 'month' CHECK (billing_cycle IN ('month','year','one_time')),
        amount_cents integer NOT NULL DEFAULT 0,
        currency text NOT NULL DEFAULT 'USD',
        paddle_transaction_id text UNIQUE,
        paddle_subscription_id text,
        paddle_price_id text NOT NULL DEFAULT '',
        status text NOT NULL DEFAULT 'pending',
        current_period_end timestamptz,
        webhook_delivered boolean NOT NULL DEFAULT false,
        last_webhook_status text NOT NULL DEFAULT '',
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    // Seed existing independent apps if not yet registered
    for (const app of APPLICATIONS_DATA) {
      const secret = randomBytes(24).toString('hex');
      await pool.query(
        `INSERT INTO registered_apps (app_key, name, app_url, api_secret)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (app_key) DO NOTHING`,
        [app.id, app.name, app.url, secret]
      );
    }

    gatewaySchemaReady = true;
  })().catch((err) => {
    gatewaySchemaPromise = null;
    throw err;
  });

  return gatewaySchemaPromise;
}

export async function listRegisteredApps(): Promise<RegisteredAppRecord[]> {
  await ensureGatewaySchema();
  const res = await database().query<RegisteredAppRecord>(
    'SELECT * FROM registered_apps ORDER BY created_at ASC'
  );
  return res.rows;
}

export async function getRegisteredApp(
  appKey: string
): Promise<RegisteredAppRecord | null> {
  await ensureGatewaySchema();
  const res = await database().query<RegisteredAppRecord>(
    'SELECT * FROM registered_apps WHERE app_key = $1 LIMIT 1',
    [appKey.trim().toLowerCase()]
  );
  return res.rows[0] ?? null;
}

export async function authenticateGatewayApp(
  appKey: string | null,
  apiSecret: string | null
): Promise<RegisteredAppRecord | null> {
  if (!appKey || !apiSecret) return null;
  const app = await getRegisteredApp(appKey);
  if (!app || !app.is_active) return null;

  const a = Buffer.from(app.api_secret, 'utf8');
  const b = Buffer.from(apiSecret, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return app;
}

export async function createRegisteredApp(input: {
  appKey: string;
  name: string;
  appUrl: string;
  webhookUrl: string;
}): Promise<RegisteredAppRecord> {
  await ensureGatewaySchema();
  const apiSecret = randomBytes(24).toString('hex');
  const res = await database().query<RegisteredAppRecord>(
    `INSERT INTO registered_apps (app_key, name, app_url, webhook_url, api_secret)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      input.appKey.trim().toLowerCase(),
      input.name.trim(),
      input.appUrl.trim(),
      input.webhookUrl.trim(),
      apiSecret,
    ]
  );
  return res.rows[0];
}

export async function updateRegisteredApp(input: {
  appKey: string;
  webhookUrl?: string;
  appUrl?: string;
  isActive?: boolean;
}): Promise<RegisteredAppRecord | null> {
  await ensureGatewaySchema();
  const res = await database().query<RegisteredAppRecord>(
    `UPDATE registered_apps
     SET
       webhook_url = COALESCE($2, webhook_url),
       app_url = COALESCE($3, app_url),
       is_active = COALESCE($4, is_active),
       updated_at = now()
     WHERE app_key = $1
     RETURNING *`,
    [
      input.appKey.trim().toLowerCase(),
      input.webhookUrl ?? null,
      input.appUrl ?? null,
      input.isActive ?? null,
    ]
  );
  return res.rows[0] ?? null;
}

export async function upsertGatewayPayment(input: {
  appKey: string;
  externalUserId: string;
  customerEmail?: string;
  planName?: string;
  billingCycle?: 'month' | 'year' | 'one_time';
  amountCents?: number;
  currency?: string;
  paddleTransactionId?: string | null;
  paddleSubscriptionId?: string | null;
  paddlePriceId?: string;
  status: string;
  currentPeriodEnd?: string | null;
}): Promise<GatewayPaymentRecord> {
  await ensureGatewaySchema();

  if (input.paddleTransactionId) {
    const res = await database().query<GatewayPaymentRecord>(
      `INSERT INTO gateway_payments (
         app_key, external_user_id, customer_email, plan_name, billing_cycle,
         amount_cents, currency, paddle_transaction_id, paddle_subscription_id,
         paddle_price_id, status, current_period_end
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       ON CONFLICT (paddle_transaction_id) DO UPDATE SET
         status = EXCLUDED.status,
         paddle_subscription_id = COALESCE(EXCLUDED.paddle_subscription_id, gateway_payments.paddle_subscription_id),
         current_period_end = COALESCE(EXCLUDED.current_period_end, gateway_payments.current_period_end),
         updated_at = now()
       RETURNING *`,
      [
        input.appKey,
        input.externalUserId,
        input.customerEmail ?? '',
        input.planName ?? '',
        input.billingCycle ?? 'month',
        input.amountCents ?? 0,
        input.currency ?? 'USD',
        input.paddleTransactionId,
        input.paddleSubscriptionId ?? null,
        input.paddlePriceId ?? '',
        input.status,
        input.currentPeriodEnd ?? null,
      ]
    );
    return res.rows[0];
  }

  // Subscription update without a new transaction ID
  if (input.paddleSubscriptionId) {
    const existing = await database().query<GatewayPaymentRecord>(
      `UPDATE gateway_payments
       SET status = $2,
           current_period_end = COALESCE($3, current_period_end),
           updated_at = now()
       WHERE paddle_subscription_id = $1
       RETURNING *`,
      [input.paddleSubscriptionId, input.status, input.currentPeriodEnd ?? null]
    );
    if (existing.rows[0]) return existing.rows[0];
  }

  const res = await database().query<GatewayPaymentRecord>(
    `INSERT INTO gateway_payments (
       app_key, external_user_id, customer_email, plan_name, billing_cycle,
       amount_cents, currency, paddle_subscription_id, paddle_price_id, status, current_period_end
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     RETURNING *`,
    [
      input.appKey,
      input.externalUserId,
      input.customerEmail ?? '',
      input.planName ?? '',
      input.billingCycle ?? 'month',
      input.amountCents ?? 0,
      input.currency ?? 'USD',
      input.paddleSubscriptionId ?? null,
      input.paddlePriceId ?? '',
      input.status,
      input.currentPeriodEnd ?? null,
    ]
  );
  return res.rows[0];
}

export async function getGatewayStatusForAppUser(
  appKey: string,
  externalUserId: string
): Promise<GatewayPaymentRecord | null> {
  await ensureGatewaySchema();
  const res = await database().query<GatewayPaymentRecord>(
    `SELECT * FROM gateway_payments
     WHERE app_key = $1 AND external_user_id = $2
     ORDER BY
       CASE WHEN status IN ('active','completed','trialing') THEN 0 ELSE 1 END,
       updated_at DESC
     LIMIT 1`,
    [appKey.trim().toLowerCase(), externalUserId]
  );
  return res.rows[0] ?? null;
}

export async function listGatewayPayments(
  appKey?: string
): Promise<GatewayPaymentRecord[]> {
  await ensureGatewaySchema();
  if (appKey && appKey !== 'all') {
    const res = await database().query<GatewayPaymentRecord>(
      'SELECT * FROM gateway_payments WHERE app_key = $1 ORDER BY updated_at DESC LIMIT 200',
      [appKey]
    );
    return res.rows;
  }
  const res = await database().query<GatewayPaymentRecord>(
    'SELECT * FROM gateway_payments ORDER BY updated_at DESC LIMIT 200'
  );
  return res.rows;
}

export async function notifyIndependentAppWebhook(
  payment: GatewayPaymentRecord,
  eventType: string
): Promise<void> {
  const app = await getRegisteredApp(payment.app_key);
  if (!app || !app.webhook_url) return;

  const timestamp = Math.floor(Date.now() / 1000);
  const body = JSON.stringify({
    event: eventType,
    app_key: payment.app_key,
    external_user_id: payment.external_user_id,
    customer_email: payment.customer_email,
    plan_name: payment.plan_name,
    billing_cycle: payment.billing_cycle,
    status: payment.status,
    paddle_transaction_id: payment.paddle_transaction_id,
    paddle_subscription_id: payment.paddle_subscription_id,
    current_period_end: payment.current_period_end,
  });

  const signature = createHmac('sha256', app.api_secret)
    .update(`${timestamp}:${body}`, 'utf8')
    .digest('hex');

  let delivered = false;
  let statusText = '';
  try {
    const res = await fetch(app.webhook_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-PolymerOps-Signature': `t=${timestamp},v1=${signature}`,
      },
      body,
    });
    delivered = res.ok;
    statusText = `${res.status} ${res.statusText}`;
  } catch (err) {
    statusText = err instanceof Error ? err.message : 'Delivery error';
  }

  await database().query(
    `UPDATE gateway_payments
     SET webhook_delivered = $2, last_webhook_status = $3, updated_at = now()
     WHERE id = $1`,
    [payment.id, delivered, statusText.slice(0, 120)]
  );
}
