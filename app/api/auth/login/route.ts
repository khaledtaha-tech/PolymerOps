import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  findCustomerByEmail,
  getLatestSubscriptionForCustomer,
} from '@/lib/billing-db';
import {
  CUSTOMER_SESSION_COOKIE,
  signCustomerSession,
  verifyCustomerPassword,
} from '@/lib/customer-auth';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const customer = await findCustomerByEmail(parsed.data.email);
    if (
      !customer ||
      !verifyCustomerPassword(parsed.data.password, customer.password_hash)
    ) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    if (customer.status === 'banned') {
      return NextResponse.json(
        { error: 'This account has been suspended. Please contact support.' },
        { status: 403 }
      );
    }

    const subscription = await getLatestSubscriptionForCustomer(customer.id);
    const token = await signCustomerSession(
      customer.id,
      customer.session_version ?? 1
    );

    const res = NextResponse.json({
      customer: {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        company: customer.company,
        paddle_customer_id: customer.paddle_customer_id,
      },
      subscription,
    });
    res.cookies.set(CUSTOMER_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Unable to sign in' }, { status: 500 });
  }
}
