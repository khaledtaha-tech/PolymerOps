import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
const scryptAsync = promisify(scrypt);
import { findCustomerById, type CustomerRecord } from '@/lib/billing-db';

export const CUSTOMER_SESSION_COOKIE = 'po_customer_session';

function getSessionSecret(): Uint8Array {
  const raw = process.env.SESSION_SECRET;
  if (!raw || raw.length < 32) {
    throw new Error('SESSION_SECRET must have at least 32 characters');
  }
  return new TextEncoder().encode(raw);
}

export async function hashCustomerPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scryptAsync(password, salt, 64) as Buffer).toString('hex');
  return `${salt}:${derived}`;
}

export async function verifyCustomerPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash || !/^[a-f0-9]{128}$/i.test(hash)) return false;
  const actual = await scryptAsync(password, salt, 64) as Buffer;
  return timingSafeEqual(Buffer.from(hash, 'hex'), actual);
}

export async function signCustomerSession(
  customerId: number,
  sessionVersion = 1
): Promise<string> {
  return new SignJWT({
    role: 'customer',
    sub: String(customerId),
    ver: sessionVersion,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSessionSecret());
}

export async function getCurrentCustomer(): Promise<CustomerRecord | null> {
  try {
    const token = (await cookies()).get(CUSTOMER_SESSION_COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, getSessionSecret());
    if (payload.role !== 'customer' || !payload.sub) return null;
    const id = Number(payload.sub);
    if (!Number.isFinite(id)) return null;

    const customer = await findCustomerById(id);
    if (!customer || customer.status !== 'active') return null;

    const tokenVer = Number(payload.ver ?? 1);
    if (tokenVer !== Number(customer.session_version ?? 1)) {
      return null;
    }

    return customer;
  } catch {
    return null;
  }
}
