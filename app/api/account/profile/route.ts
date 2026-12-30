import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentCustomer } from '@/lib/customer-auth';
import { getCompanyProfile, saveCompanyProfile } from '@/lib/customer-profile';

const shortText = (max: number) => z.string().trim().max(max);
const profileSchema = z.object({
  name: shortText(120).pipe(z.string().min(2)), company: shortText(120),
  job_title: shortText(120), phone: shortText(40), country: shortText(100), city: shortText(100),
  sector: shortText(160), processes: shortText(500),
  website: shortText(300).refine(value => { if (!value) return true; try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; } }, 'Use an http or https URL'),
});
const response = (body: object, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });

export async function GET() {
  const customer = await getCurrentCustomer();
  if (!customer) return response({ error: 'Unauthorized' }, 401);
  try { return response({ profile: await getCompanyProfile(customer.id) }); }
  catch { return response({ error: 'Profile unavailable' }, 503); }
}

export async function PUT(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (origin) {
    try { if (new URL(origin).host !== request.headers.get('host')) return response({ error: 'Invalid origin' }, 403); }
    catch { return response({ error: 'Invalid origin' }, 403); }
  }
  const customer = await getCurrentCustomer();
  if (!customer) return response({ error: 'Unauthorized' }, 401);
  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return response({ error: 'Invalid profile' }, 400);
  try { await saveCompanyProfile(customer.id, parsed.data); return response({ profile: parsed.data }); }
  catch { return response({ error: 'Profile could not be saved' }, 503); }
}
