import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { DataRequestManager } from '@/lib/gdpr-compliance'

// POST /api/gdpr/export - Request data export
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const requestId = await DataRequestManager.createExportRequest(userId)
    
    return NextResponse.json({
      message: 'Data export request created',
      requestId,
      status: 'PENDING'
    })
  } catch (error) {
    console.error('Error creating export request:', error)
    return NextResponse.json(
      { error: 'Failed to create export request' },
      { status: 500 }
    )
  }
}

// GET /api/gdpr/export/[requestId] - Get export request status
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
    
    // Verify the request belongs to the authenticated user
    // This would require adding userId to DataRequest model and checking it
    
    return NextResponse.json(status)
  } catch (error) {
    console.error('Error getting export status:', error)
    return NextResponse.json(
      { error: 'Failed to get export status' },
      { status: 500 }
    )
  }
}
