import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { z } from 'zod'

import { prisma } from '@/lib/prisma'

const SaveAIDocSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  type: z.enum(['mood_board', 'brief']),
  content: z.any()
})

export async function POST(request: NextRequest) {
  try {
    // Basic Auth Stub - in production this would use your auth session
    const userId = request.headers.get('x-user-id') || 'dev-local-user'
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = await request.json()
    const validated = SaveAIDocSchema.parse(payload)

    let document

    if (validated.id) {
      // Update existing document
      document = await prisma.aiDocument.update({
        where: { id: validated.id },
        data: {
          title: validated.title,
          content: validated.content,
          updatedAt: new Date()
        }
      })
    } else {
      // Create new document
      document = await prisma.aiDocument.create({
        data: {
          title: validated.title,
          type: validated.type,
          content: validated.content,
          userId: userId
        }
      })
    }

    return NextResponse.json({
      success: true,
      message: 'AI Document saved successfully',
      id: document.id
    })

  } catch (error) {
    console.error('Failed to save AI Document:', error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid payload', details: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
