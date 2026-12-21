import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { listCustomersWithSubscriptions } from '@/lib/billing-db';

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const users = await listCustomersWithSubscriptions();
    return NextResponse.json({ users });
  } catch (error) {
    console.error('Admin list users error:', error);
    return NextResponse.json(
      { error: 'Unable to load users' },
      { status: 500 }
    );
  }
}
