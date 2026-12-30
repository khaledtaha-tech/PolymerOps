-- Additive migration for existing installations. No customer data is modified.
CREATE TABLE IF NOT EXISTS customer_profiles (
  customer_id bigint PRIMARY KEY REFERENCES customers(id) ON DELETE CASCADE,
  job_title text NOT NULL DEFAULT '', phone text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT '', city text NOT NULL DEFAULT '',
  sector text NOT NULL DEFAULT '', processes text NOT NULL DEFAULT '',
  website text NOT NULL DEFAULT '', updated_at timestamptz NOT NULL DEFAULT now()
);
