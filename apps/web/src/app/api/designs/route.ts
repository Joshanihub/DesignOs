import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
import { z } from 'zod'
import { rateLimit, getClientIp, validateInput } from '@/lib/security'
import { RateLimitError, ValidationError } from '@/lib/errors'
import { SecureDatabase } from '@/lib/database-security'

const designSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  prompt: z.string().min(10).max(2000),
  html: z.string().min(10),
  mode: z.string().min(1).max(50),
  styles: z.array(z.string()).max(10),
  framework: z.string().min(1).max(20),
  colorTheme: z.string().max(30).optional(),
  industry: z.string().max(30).optional(),
  tags: z.array(z.string()).max(5).optional(),
  user_id: z.string().optional(),
  createdat: z.string().optional(),
  updatedat: z.string().optional(),
})

// GET /api/designs - Load user's designs
export async function GET(request: NextRequest) {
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
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Rate limiting
    const clientIp = getClientIp(request)
    await rateLimit(`designs_get:${user.id}:${clientIp}`, 'DESIGNS_READ')

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')
    const sortBy = searchParams.get('sortBy') || 'date'
    const order = searchParams.get('order') || 'desc'

    // Validate inputs
    const validatedLimit = validateInput(z.number().min(1).max(100), limit)
    const validatedOffset = validateInput(z.number().min(0), offset)
    const validatedSortBy = validateInput(z.enum(['name', 'date', 'mode', 'framework']), sortBy)
    const validatedOrder = validateInput(z.enum(['asc', 'desc']), order)

    // Fetch designs from database
    const designs = await SecureDatabase.getUserDesigns(user.id, {
      search,
      category,
      limit: validatedLimit,
      offset: validatedOffset,
      sortBy: validatedSortBy,
      order: validatedOrder,
    })

    return NextResponse.json({
      designs,
      pagination: {
        total: designs.length,
        limit: validatedLimit,
        offset: validatedOffset,
      },
    })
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

    console.error('Designs GET Error:', error)
    return NextResponse.json(
      { error: 'Failed to load designs' },
      { status: 500 }
    )
  }
}

// POST /api/designs - Save a new design
export async function POST(request: NextRequest) {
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
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Rate limiting for saving designs
    const clientIp = getClientIp(request)
    await rateLimit(`designs_save:${user.id}:${clientIp}`, 'DESIGNS_WRITE')

    const body = await request.json()
    
    // Validate input
    const validatedData = designSchema.parse(body)

    // Save design to database
    const design = await SecureDatabase.saveDesign(user.id, {
      ...validatedData,
      user_id: user.id,
      createdat: new Date().toISOString(),
      updatedat: new Date().toISOString(),
    } as any)

    return NextResponse.json(design, { status: 201 })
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

    console.error('Designs POST Error:', error)
    return NextResponse.json(
      { error: 'Failed to save design' },
      { status: 500 }
    )
  }
}
