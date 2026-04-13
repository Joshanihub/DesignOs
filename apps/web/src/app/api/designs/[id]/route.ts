import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
import { z } from 'zod'
import { rateLimit, getClientIp, validateInput } from '@/lib/security'
import { RateLimitError, ValidationError } from '@/lib/errors'
import { SecureDatabase } from '@/lib/database-security'

const updateDesignSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  html: z.string().min(10).optional(),
  styles: z.array(z.string()).max(10).optional(),
  tags: z.array(z.string()).max(5).optional(),
  updatedat: z.string().optional(),
}).partial()

// PUT /api/designs/[id] - Update a design
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // User info from custom JWT middleware
  const userId = request.headers.get('x-user-id')
  const userEmail = request.headers.get('x-user-email')
  
  if (!userId || !userEmail) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  const user = {
    id: userId,
    email: userEmail
  }
    const { id } = await params
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Rate limiting
    const clientIp = getClientIp(request)
    await rateLimit(`designs_update:${user.id}:${clientIp}`, 'DESIGNS_WRITE')

    const body = await request.json()
    
    // Validate input
    const validatedData = updateDesignSchema.parse(body)

    // Update design in database
    const design = await SecureDatabase.updateDesign(id, user.id, validatedData)

    if (!design) {
      return NextResponse.json({ error: 'Design not found' }, { status: 404 })
    }

    return NextResponse.json(design)
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid design data', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Design PUT Error:', error)
    return NextResponse.json(
      { error: 'Failed to update design' },
      { status: 500 }
    )
  }
}

// DELETE /api/designs/[id] - Delete a design
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // User info from custom JWT middleware
  const userId = request.headers.get('x-user-id')
  const userEmail = request.headers.get('x-user-email')
  
  if (!userId || !userEmail) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  const user = {
    id: userId,
    email: userEmail
  }
    const { id } = await params
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Rate limiting
    const clientIp = getClientIp(request)
    await rateLimit(`designs_delete:${user.id}:${clientIp}`, 'DESIGNS_WRITE')

    // Delete design from database
    const success = await SecureDatabase.deleteDesign(id, user.id)

    if (!success) {
      return NextResponse.json({ error: 'Design not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    console.error('Design DELETE Error:', error)
    return NextResponse.json(
      { error: 'Failed to delete design' },
      { status: 500 }
    )
  }
}
