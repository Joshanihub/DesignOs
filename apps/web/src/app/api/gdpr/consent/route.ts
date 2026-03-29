import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { GDPRCompliance } from '@/lib/gdpr-compliance'

// GET /api/gdpr/consent - Check user consent status
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const hasConsent = await GDPRCompliance.hasConsent(userId)
    
    return NextResponse.json({
      hasConsent,
      userId,
    })
  } catch (error) {
    console.error('Error checking consent:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/gdpr/consent - Record user consent
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { analytics, marketing, functional, cookies } = body

    // Validate consent data
    if (typeof analytics !== 'boolean' || 
        typeof marketing !== 'boolean' || 
        typeof functional !== 'boolean' || 
        typeof cookies !== 'boolean') {
      return NextResponse.json(
        { error: 'Invalid consent data' },
        { status: 400 }
      )
    }

    await GDPRCompliance.recordConsent(userId, {
      analytics,
      marketing,
      functional,
      cookies,
    }, request)

    return NextResponse.json({
      message: 'Consent recorded successfully',
      consent: {
        analytics,
        marketing,
        functional,
        cookies,
      }
    })
  } catch (error) {
    console.error('Error recording consent:', error)
    return NextResponse.json(
      { error: 'Failed to record consent' },
      { status: 500 }
    )
  }
}

// DELETE /api/gdpr/consent - Withdraw user consent
export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await GDPRCompliance.withdrawConsent(userId)

    return NextResponse.json({
      message: 'Consent withdrawn successfully'
    })
  } catch (error) {
    console.error('Error withdrawing consent:', error)
    return NextResponse.json(
      { error: 'Failed to withdraw consent' },
      { status: 500 }
    )
  }
}
