import { NextRequest, NextResponse } from 'next/server';
import {
  authenticateGatewayApp,
  getGatewayStatusForAppUser,
} from '@/lib/gateway-db';

export async function GET(req: NextRequest) {
  const appKey = req.headers.get('x-app-key');
  const apiSecret = req.headers.get('x-app-secret');

  const app = await authenticateGatewayApp(appKey, apiSecret);
  if (!app) {
    return NextResponse.json(
      { error: 'Invalid or inactive app credentials' },
      { status: 401 }
    );
  }

  const externalUserId = req.nextUrl.searchParams.get('external_user_id');
  if (!externalUserId) {
    return NextResponse.json(
      { error: 'external_user_id query parameter is required' },
      { status: 400 }
    );
  }

  try {
    const payment = await getGatewayStatusForAppUser(
      app.app_key,
      externalUserId
    );
    const active =
      payment?.status === 'active' ||
      payment?.status === 'completed' ||
      payment?.status === 'trialing';

    return NextResponse.json({
      app_key: app.app_key,
      external_user_id: externalUserId,
      active,
      status: payment?.status ?? 'none',
      payment,
    });
  } catch (error) {
    console.error('Gateway status error:', error);
    return NextResponse.json(
      { error: 'Unable to fetch subscription status' },
      { status: 500 }
    );
  }
}
