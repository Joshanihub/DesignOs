import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export const dynamic = 'force-dynamic'

const FEATURE_MESSAGE = 'Folder management is not available in this deployment yet.'

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json(
      {
        error: FEATURE_MESSAGE,
        code: 'FEATURE_DISABLED',
      },
      { status: 409 }
    )
  } catch (error) {
    console.error('Failed to reorder folders:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
