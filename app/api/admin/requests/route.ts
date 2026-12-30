import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { database } from '@/lib/db';

const types = ['consulting', 'quote', 'demo', 'material', 'factory-talent', 'candidate', 'contact'];
const statuses = ['new', 'reviewing', 'closed'];
const response = (body: object, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });

export async function GET(request: NextRequest) {
  if (!await isAdmin()) return response({ error: 'Unauthorized' }, 401);
  const params = request.nextUrl.searchParams;
  const q = (params.get('q') || '').trim().slice(0, 120);
  const status = params.get('status') || '';
  const type = params.get('type') || '';
  const page = Number(params.get('page') || '1');
  if (!Number.isSafeInteger(page) || page < 1 || page > 100000 || (status && !statuses.includes(status)) || (type && !types.includes(type))) return response({ error: 'Invalid filter' }, 400);
  const values: (string | number)[] = [];
  const conditions: string[] = [];
  if (status) { values.push(status); conditions.push(`r.status = $${values.length}`); }
  if (type) { values.push(type); conditions.push(`r.type = $${values.length}`); }
  if (q) {
    values.push(`%${q.replace(/[\\%_]/g, '\\$&')}%`);
    const p = `$${values.length}`;
    values.push(q);
    conditions.push(`(r.name ILIKE ${p} OR r.email ILIKE ${p} OR r.company ILIKE ${p} OR r.subject ILIKE ${p} OR r.id::text = $${values.length})`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const limit = 25;
  try {
    const pool = database();
    const [count, rows] = await Promise.all([
      pool.query<{ total: string }>(`SELECT count(*) AS total FROM requests r ${where}`, values),
      pool.query(`SELECT r.id,r.type,r.name,r.email,r.phone,r.company,r.line_type,r.subject,r.challenge,r.deliverables,r.location,r.experience,r.status,r.created_at,
        EXISTS(SELECT 1 FROM request_files f WHERE f.request_id=r.id) AS has_file
        FROM requests r ${where} ORDER BY r.created_at DESC,r.id DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`, [...values, limit, (page - 1) * limit]),
    ]);
    return response({ requests: rows.rows, total: Number(count.rows[0].total), page, pageSize: limit });
  } catch { console.error('Unable to load requests'); return response({ error: 'Unable to load requests' }, 503); }
}

export async function PATCH(request: NextRequest) {
  if (!await isAdmin()) return response({ error: 'Unauthorized' }, 401);
  const origin = request.headers.get('origin');
  if (origin) {
    try { if (new URL(origin).host !== request.headers.get('host')) return response({ error: 'Invalid origin' }, 403); }
    catch { return response({ error: 'Invalid origin' }, 403); }
  }
  const { id, status } = await request.json().catch(() => ({}));
  if (!Number.isSafeInteger(id) || id < 1 || !statuses.includes(status)) return response({ error: 'Invalid input' }, 400);
  try {
    const result = await database().query('UPDATE requests SET status=$1 WHERE id=$2 RETURNING id', [status, id]);
    return result.rowCount ? response({ ok: true }) : response({ error: 'Not found' }, 404);
  } catch { console.error('Unable to update request'); return response({ error: 'Unable to update request' }, 503); }
}
