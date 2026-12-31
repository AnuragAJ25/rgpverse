import { NextResponse } from 'next/server';

/**
 * Anonymous public contribution status lookups are disabled (Option A).
 * Sub-Admins view their own submission statuses inside the authenticated Sub-Admin dashboard.
 */
export async function GET() {
  return NextResponse.json(
    {
      error:
        'Public contribution status lookup is disabled. Sign in to view your submissions.',
    },
    { status: 403 }
  );
}
