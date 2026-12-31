import { NextResponse } from 'next/server';

/**
 * Anonymous public contribution uploads are disabled (Option A).
 * Public students contribute via the official email shown in the UI.
 * Authorized Sub-Admins upload PDFs via POST /api/sub-admin/contributions.
 */
export async function POST() {
  return NextResponse.json(
    {
      error:
        'Public uploads are disabled. Please email your question paper to our official contribution address.',
    },
    { status: 403 }
  );
}
