import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isAdmin } from '@/lib/auth';
import {
  createRegisteredApp,
  listGatewayPayments,
  listRegisteredApps,
  updateRegisteredApp,
} from '@/lib/gateway-db';

const createAppSchema = z.object({
  appKey: z
    .string()
    .min(2)
    .max(40)
    .regex(/^[a-z0-9-]+$/i),
  name: z.string().min(2).max(120),
  appUrl: z.string().url().or(z.literal('')).default(''),
  webhookUrl: z.string().url().or(z.literal('')).default(''),
});

const patchAppSchema = z.object({
  appKey: z.string().min(2),
  webhookUrl: z.string().url().or(z.literal('')).optional(),
  appUrl: z.string().url().or(z.literal('')).optional(),
  isActive: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const appFilter = req.nextUrl.searchParams.get('app') || 'all';
    const [apps, payments] = await Promise.all([
      listRegisteredApps(),
      listGatewayPayments(appFilter),
    ]);
    return NextResponse.json({ apps, payments });
  } catch (error) {
    console.error('Admin gateway GET error:', error);
    return NextResponse.json(
      { error: 'Unable to load gateway data' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createAppSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid application details' },
        { status: 400 }
      );
    }

    const app = await createRegisteredApp(parsed.data);
    return NextResponse.json({ app }, { status: 201 });
  } catch (error) {
    console.error('Admin gateway POST error:', error);
    return NextResponse.json(
      { error: 'Unable to register application' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = patchAppSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid update payload' },
        { status: 400 }
      );
    }

    const app = await updateRegisteredApp(parsed.data);
    if (!app) {
      return NextResponse.json({ error: 'App not found' }, { status: 404 });
    }
    return NextResponse.json({ app });
  } catch (error) {
    console.error('Admin gateway PATCH error:', error);
    return NextResponse.json(
      { error: 'Unable to update application' },
      { status: 500 }
    );
  }
}
