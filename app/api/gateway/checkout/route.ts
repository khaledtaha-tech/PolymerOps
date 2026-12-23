import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateGatewayApp } from '@/lib/gateway-db';

const checkoutSchema = z.object({
  external_user_id: z.string().min(1).max(200),
  customer_email: z.string().email().optional(),
  price_id: z.string().min(4),
  plan_name: z.string().min(1).max(120).optional().default('Standard'),
  billing_cycle: z.enum(['month', 'year', 'one_time']).optional().default('month'),
  return_url: z.string().url().optional(),
  locale: z.enum(['ar', 'en']).optional().default('ar'),
});

export async function POST(req: NextRequest) {
  const appKey = req.headers.get('x-app-key');
  const apiSecret = req.headers.get('x-app-secret');

  const app = await authenticateGatewayApp(appKey, apiSecret);
  if (!app) {
    return NextResponse.json(
      { error: 'Invalid or inactive app credentials' },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid checkout request payload' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseUrl =
      process.env.SITE_URL?.replace(/\/$/, '') || req.nextUrl.origin;

    const params = new URLSearchParams({
      app: app.app_key,
      user: d.external_user_id,
      price_id: d.price_id,
      plan: d.plan_name,
      cycle: d.billing_cycle,
    });
    if (d.customer_email) params.set('email', d.customer_email);
    if (d.return_url) params.set('return_url', d.return_url);

    return NextResponse.json({
      checkoutUrl: `${baseUrl}/${d.locale}/gateway/checkout?${params.toString()}`,
    });
  } catch (error) {
    console.error('Gateway checkout error:', error);
    return NextResponse.json(
      { error: 'Unable to initialize checkout' },
      { status: 500 }
    );
  }
}
