import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'

export const dynamic = 'force-dynamic'

const FEATURE_MESSAGE = 'Folder management is not available in this deployment yet.'

export async function GET() {
  const { userId } = await auth()

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({
    folders: [],
    featureAvailable: false,
    message: FEATURE_MESSAGE,
  })
}

export async function POST(_request: NextRequest) {
  const { userId } = await auth()

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json(
    {
      error: FEATURE_MESSAGE,
      code: 'FEATURE_DISABLED',
    },
    { status: 409 }
  )
}
