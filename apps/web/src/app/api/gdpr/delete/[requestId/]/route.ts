import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { DataRequestManager } from '@/lib/gdpr-compliance'

// POST /api/gdpr/delete - Request data deletion
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // This is a serious operation - require additional confirmation
    const body = await request.json()
    const { confirmed, reason } = body

    if (!confirmed) {
      return NextResponse.json(
        { error: 'Confirmation required for data deletion' },
        { status: 400 }
      )
    }

    const requestId = await DataRequestManager.createDeletionRequest(userId)
    
    return NextResponse.json({
      message: 'Data deletion request created',
      requestId,
      status: 'PENDING',
      warning: 'This action cannot be undone'
    })
  } catch (error) {
    console.error('Error creating deletion request:', error)
    return NextResponse.json(
      { error: 'Failed to create deletion request' },
      { status: 500 }
    )
  }
}

// GET /api/gdpr/delete/[requestId] - Get deletion request status
export async function GET(
  request: NextRequest,
  { params }: { params: { requestId: string } }
) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const status = await DataRequestManager.getRequestStatus(params.requestId)
    
    return NextResponse.json(status)
  } catch (error) {
    console.error('Error getting deletion status:', error)
    return NextResponse.json(
      { error: 'Failed to get deletion status' },
      { status: 500 }
    )
  }
}
