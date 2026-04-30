import { NextRequest, NextResponse } from 'next/server'
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth'
import { SupabaseDB } from '@/lib/database/supabase-db'

// PUT /api/user/preferences - Update user preferences
export const PUT = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  try {
    const body = await request.json()
    const { emailNotifications, projectUpdates, marketingEmails } = body

    // Update user preferences in database
    const result = await SupabaseDB.updateUserPreferences(user.id, {
      emailNotifications,
      projectUpdates,
      marketingEmails,
    })

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      )
    }

    const updatedUser = result.data

    return NextResponse.json({
      success: true,
      message: 'Preferences updated successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        publicMetadata: updatedUser.publicMetadata,
      }
    })
  } catch (error) {
    console.error('Error updating preferences:', error)
    return NextResponse.json(
      { error: 'Failed to update preferences' },
      { status: 500 }
    )
  }
})

// GET /api/user/preferences - Get user preferences
export const GET = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  try {
    return NextResponse.json({
      success: true,
      preferences: {
        emailNotifications: user.publicMetadata?.emailNotifications ?? true,
        projectUpdates: user.publicMetadata?.projectUpdates ?? true,
        marketingEmails: user.publicMetadata?.marketingEmails ?? false,
      }
    })
  } catch (error) {
    console.error('Error getting preferences:', error)
    return NextResponse.json(
      { error: 'Failed to get preferences' },
      { status: 500 }
    )
  }
})
