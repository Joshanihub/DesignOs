import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Document ID is required' }, { status: 400 })
    }

    // Basic Auth Stub
    const userId = request.headers.get('x-user-id') || 'dev-local-user'
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const document = await prisma.aiDocument.findUnique({
      where: { id: id }
    })

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    // Authorization safeguard
    if (document.userId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json({
      success: true,
      document: {
        id: document.id,
        title: document.title,
        type: document.type,
        content: document.content,
        createdAt: document.createdAt,
        updatedAt: document.updatedAt
      }
    })

  } catch (error) {
    console.error('Failed to load AI Document:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
