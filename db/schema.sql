CREATE TABLE IF NOT EXISTS settings (key text PRIMARY KEY, value text NOT NULL);
CREATE TABLE IF NOT EXISTS content (
 id bigserial PRIMARY KEY, kind text NOT NULL CHECK (kind IN ('service','software','material','insight')),
 slug text NOT NULL, title_ar text NOT NULL, title_en text NOT NULL,
 summary_ar text NOT NULL DEFAULT '', summary_en text NOT NULL DEFAULT '',
 body_ar text NOT NULL DEFAULT '', body_en text NOT NULL DEFAULT '',
 category_ar text NOT NULL DEFAULT '', category_en text NOT NULL DEFAULT '',
 status text NOT NULL DEFAULT 'published' CHECK (status IN ('published','draft','available','coming-soon','on-request')),
 image_url text NOT NULL DEFAULT '', updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (kind, slug)
);
CREATE TABLE IF NOT EXISTS requests (
 id bigserial PRIMARY KEY, type text NOT NULL CHECK (type IN ('consulting','quote','demo','material','factory-talent','candidate','contact')),
 locale text NOT NULL CHECK (locale IN ('ar','en')), name text NOT NULL, email text NOT NULL,
 phone text NOT NULL DEFAULT '', company text NOT NULL DEFAULT '', line_type text NOT NULL DEFAULT '',
 subject text NOT NULL DEFAULT '', challenge text NOT NULL DEFAULT '', deliverables text NOT NULL DEFAULT '',
 location text NOT NULL DEFAULT '', experience text NOT NULL DEFAULT '',
 resume_url text NOT NULL DEFAULT '', consent boolean NOT NULL DEFAULT false,
 status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','reviewing','closed')),
 created_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO settings (key,value) VALUES ('brand_name','PolymerOps Hub') ON CONFLICT (key) DO NOTHING;
CREATE TABLE IF NOT EXISTS request_files (
 id bigserial PRIMARY KEY, request_id bigint NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
 filename text NOT NULL, mime_type text NOT NULL, file_data bytea NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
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
);
CREATE TABLE IF NOT EXISTS customer_profiles (
 customer_id bigint PRIMARY KEY REFERENCES customers(id) ON DELETE CASCADE,
 job_title text NOT NULL DEFAULT '', phone text NOT NULL DEFAULT '',
 country text NOT NULL DEFAULT '', city text NOT NULL DEFAULT '',
 sector text NOT NULL DEFAULT '', processes text NOT NULL DEFAULT '', website text NOT NULL DEFAULT '',
 updated_at timestamptz NOT NULL DEFAULT now()
);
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
);
CREATE TABLE IF NOT EXISTS paddle_webhook_events (
 event_id text PRIMARY KEY,
 event_type text NOT NULL,
 occurred_at timestamptz NOT NULL,
 payload jsonb NOT NULL,
 processed_at timestamptz NOT NULL DEFAULT now()
);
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
);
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
);
