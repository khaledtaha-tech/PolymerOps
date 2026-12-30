import { database } from '@/lib/db';
import { ensureBillingSchema } from '@/lib/billing-db';

export interface CompanyProfile {
  name: string;
  company: string;
  job_title: string;
  phone: string;
  country: string;
  city: string;
  sector: string;
  processes: string;
  website: string;
}

let schemaPromise: Promise<void> | undefined;
export async function ensureProfileSchema() {
  if (!schemaPromise) schemaPromise = (async () => {
    await ensureBillingSchema();
    await database().query(`CREATE TABLE IF NOT EXISTS customer_profiles (
      customer_id bigint PRIMARY KEY REFERENCES customers(id) ON DELETE CASCADE,
      job_title text NOT NULL DEFAULT '', phone text NOT NULL DEFAULT '',
      country text NOT NULL DEFAULT '', city text NOT NULL DEFAULT '',
      sector text NOT NULL DEFAULT '', processes text NOT NULL DEFAULT '',
      website text NOT NULL DEFAULT '', updated_at timestamptz NOT NULL DEFAULT now()
    )`);
  })().catch(error => { schemaPromise = undefined; throw error; });
  return schemaPromise;
}

export async function getCompanyProfile(customerId: number): Promise<CompanyProfile | null> {
  await ensureProfileSchema();
  const result = await database().query<CompanyProfile>(`SELECT c.name,c.company,
    COALESCE(p.job_title,'') AS job_title, COALESCE(p.phone,'') AS phone,
    COALESCE(p.country,'') AS country, COALESCE(p.city,'') AS city,
    COALESCE(p.sector,'') AS sector, COALESCE(p.processes,'') AS processes,
    COALESCE(p.website,'') AS website FROM customers c
    LEFT JOIN customer_profiles p ON p.customer_id=c.id WHERE c.id=$1`, [customerId]);
  return result.rows[0] ?? null;
}

export async function saveCompanyProfile(customerId: number, profile: CompanyProfile) {
  await ensureProfileSchema();
  const client = await database().connect();
  try {
    await client.query('BEGIN');
    const customer = await client.query('UPDATE customers SET name=$2, company=$3, updated_at=now() WHERE id=$1 AND status=$4 RETURNING id', [customerId, profile.name, profile.company, 'active']);
    if (!customer.rowCount) throw new Error('Customer unavailable');
    await client.query(`INSERT INTO customer_profiles (customer_id,job_title,phone,country,city,sector,processes,website)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (customer_id) DO UPDATE SET
      job_title=EXCLUDED.job_title,phone=EXCLUDED.phone,country=EXCLUDED.country,city=EXCLUDED.city,
      sector=EXCLUDED.sector,processes=EXCLUDED.processes,website=EXCLUDED.website,updated_at=now()`,
      [customerId,profile.job_title,profile.phone,profile.country,profile.city,profile.sector,profile.processes,profile.website]);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
}
