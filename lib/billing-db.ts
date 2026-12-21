import { database } from '@/lib/db';
import type { BillingInterval, SubscriptionPlan } from '@/lib/billing-config';

export interface CustomerRecord {
  id: number;
  email: string;
  name: string;
  company: string;
  paddle_customer_id: string | null;
  status: 'active' | 'banned';
  session_version: number;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionRecord {
  id: number;
  customer_id: number;
  paddle_subscription_id: string;
  paddle_customer_id: string;
  paddle_price_id: string;
  plan_id: SubscriptionPlan['id'];
  billing_interval: BillingInterval;
  status: string;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  canceled_at: string | null;
  management_urls: {
    update_payment_method?: string;
    cancel?: string;
  };
  created_at: string;
  updated_at: string;
}

let schemaInitialized = false;

let schemaPromise: Promise<void> | null = null;

export async function ensureBillingSchema(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not configured');
  }
  if (schemaInitialized) return;
  if (schemaPromise) return schemaPromise;

  schemaPromise = (async () => {
    const pool = database();
    await pool.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id bigserial PRIMARY KEY,
        email text UNIQUE NOT NULL,
        name text NOT NULL DEFAULT '',
        company text NOT NULL DEFAULT '',
        password_hash text NOT NULL,
        paddle_customer_id text UNIQUE,
        status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','banned')),
        session_version integer NOT NULL DEFAULT 1,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await pool.query(`
      ALTER TABLE customers
      ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','banned'))
    `);
    await pool.query(`
      ALTER TABLE customers
      ADD COLUMN IF NOT EXISTS session_version integer NOT NULL DEFAULT 1
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS subscriptions (
        id bigserial PRIMARY KEY,
        customer_id bigint NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
        paddle_subscription_id text UNIQUE NOT NULL,
        paddle_customer_id text NOT NULL,
        paddle_price_id text NOT NULL,
        plan_id text NOT NULL CHECK (plan_id IN ('starter','pro','plant')),
        billing_interval text NOT NULL CHECK (billing_interval IN ('month','year')),
        status text NOT NULL,
        current_period_start timestamptz,
        current_period_end timestamptz,
        cancel_at_period_end boolean NOT NULL DEFAULT false,
        canceled_at timestamptz,
        management_urls jsonb NOT NULL DEFAULT '{}'::jsonb,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS paddle_webhook_events (
        event_id text PRIMARY KEY,
        event_type text NOT NULL,
        occurred_at timestamptz NOT NULL,
        payload jsonb NOT NULL,
        processed_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    schemaInitialized = true;
  })().catch((err) => {
    schemaPromise = null;
    throw err;
  });

  return schemaPromise;
}

export async function findCustomerByEmail(
  email: string
): Promise<(CustomerRecord & { password_hash: string }) | null> {
  await ensureBillingSchema();
  const res = await database().query<CustomerRecord & { password_hash: string }>(
    'SELECT * FROM customers WHERE lower(email) = lower($1) LIMIT 1',
    [email.trim()]
  );
  return res.rows[0] ?? null;
}

export async function findCustomerById(
  id: number
): Promise<CustomerRecord | null> {
  await ensureBillingSchema();
  const res = await database().query<CustomerRecord>(
    'SELECT id, email, name, company, paddle_customer_id, status, session_version, created_at, updated_at FROM customers WHERE id = $1 LIMIT 1',
    [id]
  );
  return res.rows[0] ?? null;
}

export async function findCustomerByPaddleId(
  paddleCustomerId: string
): Promise<CustomerRecord | null> {
  await ensureBillingSchema();
  const res = await database().query<CustomerRecord>(
    'SELECT id, email, name, company, paddle_customer_id, status, session_version, created_at, updated_at FROM customers WHERE paddle_customer_id = $1 LIMIT 1',
    [paddleCustomerId]
  );
  return res.rows[0] ?? null;
}

export async function createCustomer(input: {
  email: string;
  name: string;
  company: string;
  passwordHash: string;
}): Promise<CustomerRecord> {
  await ensureBillingSchema();
  const res = await database().query<CustomerRecord>(
    `INSERT INTO customers (email, name, company, password_hash)
     VALUES (lower($1), $2, $3, $4)
     RETURNING id, email, name, company, paddle_customer_id, status, session_version, created_at, updated_at`,
    [input.email.trim(), input.name.trim(), input.company.trim(), input.passwordHash]
  );
  return res.rows[0];
}

export async function linkPaddleCustomer(
  customerId: number,
  paddleCustomerId: string
): Promise<void> {
  await ensureBillingSchema();
  await database().query(
    `UPDATE customers
     SET paddle_customer_id = $2, updated_at = now()
     WHERE id = $1 AND (paddle_customer_id IS NULL OR paddle_customer_id = $2)`,
    [customerId, paddleCustomerId]
  );
}

export async function getLatestSubscriptionForCustomer(
  customerId: number
): Promise<SubscriptionRecord | null> {
  await ensureBillingSchema();
  const res = await database().query<SubscriptionRecord>(
    `SELECT * FROM subscriptions
     WHERE customer_id = $1
     ORDER BY
       CASE WHEN status IN ('active','trialing','past_due') THEN 0 ELSE 1 END,
       updated_at DESC
     LIMIT 1`,
    [customerId]
  );
  return res.rows[0] ?? null;
}

export async function upsertSubscription(input: {
  customerId: number;
  paddleSubscriptionId: string;
  paddleCustomerId: string;
  paddlePriceId: string;
  planId: SubscriptionPlan['id'];
  billingInterval: BillingInterval;
  status: string;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  canceledAt: string | null;
  managementUrls?: { update_payment_method?: string; cancel?: string };
}): Promise<SubscriptionRecord> {
  await ensureBillingSchema();
  const res = await database().query<SubscriptionRecord>(
    `INSERT INTO subscriptions (
       customer_id, paddle_subscription_id, paddle_customer_id, paddle_price_id,
       plan_id, billing_interval, status, current_period_start, current_period_end,
       cancel_at_period_end, canceled_at, management_urls
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb)
     ON CONFLICT (paddle_subscription_id) DO UPDATE SET
       paddle_customer_id = EXCLUDED.paddle_customer_id,
       paddle_price_id = EXCLUDED.paddle_price_id,
       plan_id = EXCLUDED.plan_id,
       billing_interval = EXCLUDED.billing_interval,
       status = EXCLUDED.status,
       current_period_start = EXCLUDED.current_period_start,
       current_period_end = EXCLUDED.current_period_end,
       cancel_at_period_end = EXCLUDED.cancel_at_period_end,
       canceled_at = EXCLUDED.canceled_at,
       management_urls = CASE
         WHEN EXCLUDED.management_urls::text = '{}' THEN subscriptions.management_urls
         ELSE EXCLUDED.management_urls
       END,
       updated_at = now()
     RETURNING *`,
    [
      input.customerId,
      input.paddleSubscriptionId,
      input.paddleCustomerId,
      input.paddlePriceId,
      input.planId,
      input.billingInterval,
      input.status,
      input.currentPeriodStart,
      input.currentPeriodEnd,
      input.cancelAtPeriodEnd,
      input.canceledAt,
      JSON.stringify(input.managementUrls ?? {}),
    ]
  );
  return res.rows[0];
}

export async function recordWebhookEventIfNew(input: {
  eventId: string;
  eventType: string;
  occurredAt: string;
  payload: unknown;
}): Promise<boolean> {
  await ensureBillingSchema();
  const res = await database().query(
    `INSERT INTO paddle_webhook_events (event_id, event_type, occurred_at, payload)
     VALUES ($1, $2, $3, $4::jsonb)
     ON CONFLICT (event_id) DO NOTHING
     RETURNING event_id`,
    [input.eventId, input.eventType, input.occurredAt, JSON.stringify(input.payload)]
  );
  return (res.rowCount ?? 0) > 0;
}

export interface AdminUserRow {
  id: number;
  email: string;
  name: string;
  company: string;
  paddle_customer_id: string | null;
  status: 'active' | 'banned';
  session_version: number;
  created_at: string;
  updated_at: string;
  subscription_plan: string | null;
  subscription_interval: string | null;
  subscription_status: string | null;
  subscription_period_end: string | null;
  cancel_at_period_end: boolean | null;
}

export async function listCustomersWithSubscriptions(): Promise<AdminUserRow[]> {
  await ensureBillingSchema();
  const res = await database().query<AdminUserRow>(`
    SELECT
      c.id,
      c.email,
      c.name,
      c.company,
      c.paddle_customer_id,
      c.status,
      c.session_version,
      c.created_at,
      c.updated_at,
      s.plan_id AS subscription_plan,
      s.billing_interval AS subscription_interval,
      s.status AS subscription_status,
      s.current_period_end AS subscription_period_end,
      s.cancel_at_period_end
    FROM customers c
    LEFT JOIN LATERAL (
      SELECT plan_id, billing_interval, status, current_period_end, cancel_at_period_end
      FROM subscriptions
      WHERE customer_id = c.id
      ORDER BY
        CASE WHEN status IN ('active','trialing','past_due') THEN 0 ELSE 1 END,
        updated_at DESC
      LIMIT 1
    ) s ON true
    ORDER BY c.created_at DESC
  `);
  return res.rows;
}

export async function updateCustomerAccess(
  customerId: number,
  action: 'ban' | 'kick' | 'allow'
): Promise<CustomerRecord | null> {
  await ensureBillingSchema();
  let query = '';
  if (action === 'ban') {
    query = `
      UPDATE customers
      SET status = 'banned', session_version = session_version + 1, updated_at = now()
      WHERE id = $1
      RETURNING id, email, name, company, paddle_customer_id, status, session_version, created_at, updated_at
    `;
  } else if (action === 'kick') {
    query = `
      UPDATE customers
      SET session_version = session_version + 1, updated_at = now()
      WHERE id = $1
      RETURNING id, email, name, company, paddle_customer_id, status, session_version, created_at, updated_at
    `;
  } else {
    query = `
      UPDATE customers
      SET status = 'active', updated_at = now()
      WHERE id = $1
      RETURNING id, email, name, company, paddle_customer_id, status, session_version, created_at, updated_at
    `;
  }
  const res = await database().query<CustomerRecord>(query, [customerId]);
  return res.rows[0] ?? null;
}

export async function deleteCustomerById(customerId: number): Promise<boolean> {
  await ensureBillingSchema();
  const res = await database().query('DELETE FROM customers WHERE id = $1', [
    customerId,
  ]);
  return (res.rowCount ?? 0) > 0;
}
