import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createCustomer, findCustomerByEmail } from '@/lib/billing-db';
import {
  CUSTOMER_SESSION_COOKIE,
  hashCustomerPassword,
  signCustomerSession,
} from '@/lib/customer-auth';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: z.string().min(2).max(120),
  company: z.string().max(120).optional().default(''),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid registration details' },
        { status: 400 }
      );
    }

    const existing = await findCustomerByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    const customer = await createCustomer({
      email: parsed.data.email,
      name: parsed.data.name,
      company: parsed.data.company,
      passwordHash: hashCustomerPassword(parsed.data.password),
    });

    const token = await signCustomerSession(
      customer.id,
      customer.session_version ?? 1
    );
    const res = NextResponse.json({ customer }, { status: 201 });
    res.cookies.set(CUSTOMER_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (error: unknown) {
    console.error('Register error:', error);
    const errObj = error as { code?: string; message?: string };
    const code =
      errObj?.code ||
      (errObj?.message?.includes('DATABASE_URL')
        ? 'DB_NOT_CONFIGURED'
        : errObj?.message?.includes('SESSION_SECRET')
          ? 'SESSION_SECRET_INVALID'
          : 'SERVER_ERROR');
    return NextResponse.json(
      { error: `Unable to create account (${code})` },
      { status: 500 }
    );
  }
}
