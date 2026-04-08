import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { z } from 'zod'

import { getClientIp, rateLimit, validateInput } from '@/lib/security'
import { mergeProjectMetadata } from '@/lib/project-metadata'

const reorderSchema = z.object({
  projectIds: z.array(z.string()).min(1),
  folderId: z.string().nullable().optional(),
})

async function getCurrentDbUser(clerkUserId: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', clerkUserId)
    .single()
  
  return data
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getCurrentDbUser(userId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Rate limiting
    const clientIp = getClientIp(req)
    await rateLimit(`reorder:${user.id}:${clientIp}`, 'PROJECT_REORDER')

    const body = await req.json()
    const validatedData = reorderSchema.parse(body)

    // Reorder projects in Supabase
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    // Update sort orders for all projects
    const updates = validatedData.projectIds.map((projectId, index) => 
      supabase
        .from('projects')
        .update({ 
          sort_order: index,
          folder_id: validatedData.folderId,
          updated_at: new Date().toISOString()
        })
        .eq('id', projectId)
        .eq('user_id', user.id)
    )

    // Execute all updates concurrently
    const results = await Promise.allSettled(updates)
    
    // Check if any updates failed
    const failed = results.filter(result => result.status === 'rejected')
    if (failed.length > 0) {
      console.error('Some project reorders failed:', failed)
      return NextResponse.json(
        { error: 'Failed to reorder some projects' },
        { status: 500 }
      )
    }

    return NextResponse.json({ message: 'Projects reordered successfully' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid reorder data', details: error.flatten() },
        { status: 400 }
      )
    }

    console.error('Failed to reorder projects:', error)
    return NextResponse.json(
      { error: 'Failed to reorder projects' },
      { status: 500 }
    )
  }
}
