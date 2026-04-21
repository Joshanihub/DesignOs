import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/server-auth'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth(req)
    const { id: projectId } = await params
    const body = await req.json()
    const { name, htmlContent, cssContent, componentTree, designTokens, thumbnail } = body

    // Verify project ownership
    const project = await prisma.project.findUnique({
      where: { id: projectId }
    })

    if (!project || project.userId !== session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Create version
    const version = await prisma.projectVersion.create({
      data: {
        projectId,
        name: name || `Version ${new Date().toLocaleString()}`,
        htmlContent: htmlContent || project.htmlContent || '',
        cssContent: cssContent || project.cssContent,
        componentTree: componentTree || project.componentTree,
        designTokens: designTokens || project.designTokens,
        thumbnail: thumbnail || project.thumbnail,
        createdById: session.userId
      }
    })

    return NextResponse.json(version)
  } catch (error) {
    console.error('Error saving version:', error)
    return NextResponse.json({ error: 'Failed to save version' }, { status: 500 })
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth(req)
    const { id: projectId } = await params

    const versions = await prisma.projectVersion.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
      include: {
        creator: {
          select: {
            name: true,
            avatar: true
          }
        }
      }
    })

    return NextResponse.json(versions)
  } catch (error) {
    console.error('Error fetching versions:', error)
    return NextResponse.json({ error: 'Failed to fetch versions' }, { status: 500 })
  }
}
