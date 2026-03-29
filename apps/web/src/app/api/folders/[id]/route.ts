import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export const dynamic = 'force-dynamic'

const FEATURE_MESSAGE = 'Folder management is not available in this deployment yet.'

// GET /api/folders/[id] - Get folder details
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return NextResponse.json(
      {
        error: FEATURE_MESSAGE,
        code: 'FEATURE_DISABLED',
        id,
      },
      { status: 409 }
    )
  } catch (error) {
    console.error('Failed to get folder:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PATCH /api/folders/[id] - Update folder
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return NextResponse.json(
      {
        error: FEATURE_MESSAGE,
        code: 'FEATURE_DISABLED',
        id,
      },
      { status: 409 }
    )
  } catch (error) {
    console.error('Failed to update folder:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export const PUT = PATCH

// DELETE /api/folders/[id] - Delete folder
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return NextResponse.json(
      {
        error: FEATURE_MESSAGE,
        code: 'FEATURE_DISABLED',
        id,
      },
      { status: 409 }
    )
  } catch (error) {
    console.error('Failed to delete folder:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
