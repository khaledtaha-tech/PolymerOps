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
import { signSession, verifyPassword } from '@/lib/auth';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(128),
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

    const { email, password } = parsed.data;

    // Allow Admin login directly from the unified /account login route
    if (
      process.env.ADMIN_EMAIL &&
      email.trim().toLowerCase() === process.env.ADMIN_EMAIL.trim().toLowerCase() &&
      verifyPassword(password)
    ) {
      const adminToken = await signSession();
      const res = NextResponse.json({
        ok: true,
        isAdmin: true,
        redirectTo: '/admin/users',
      });
      res.cookies.set('po_session', adminToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 43200,
      });
      return res;
    }

    const customer = await findCustomerByEmail(email);
    if (
      !customer ||
      !(await verifyCustomerPassword(password, customer.password_hash))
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
