import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { z } from 'zod'
import { compileEmailBlocksToHTML } from '@/lib/email-compiler'

// Initialize Prisma
const prisma = new PrismaClient()

// Schema definitions for incoming data structure
const StyleSchema = z.object({
  backgroundColor: z.string().optional(),
  color: z.string().optional(),
  fontSize: z.string().optional(),
  padding: z.string().optional(),
  textAlign: z.enum(['left', 'center', 'right']).optional(),
  borderRadius: z.string().optional()
})

const ContentSchema = z.object({
  text: z.string().optional(),
  url: z.string().optional(),
  src: z.string().optional(),
  alt: z.string().optional()
})

const EmailBlockSchema = z.object({
  id: z.string(),
  type: z.enum(['header', 'hero', 'text', 'button', 'divider', 'footer']),
  content: ContentSchema,
  styles: StyleSchema
})

const SaveEmailSchema = z.object({
  projectId: z.string().optional(),
  name: z.string().min(1, 'Template name is required'),
  description: z.string().optional(),
  blocks: z.array(EmailBlockSchema)
})

export async function POST(request: NextRequest) {
  try {
    // Basic Auth Check (In a real scenario, integrate tightly with robust Next-Auth/JWT here)
    const userId = request.headers.get('x-user-id') || 'dev-local-user' // Stub handling for Tier B
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = await request.json()
    const validated = SaveEmailSchema.parse(payload)

    // Compile Blocks to robust inline HTML structure
    const compiledHTML = compileEmailBlocksToHTML(validated.blocks as any)
    const slug = `email-${Date.now()}-${Math.random().toString(36).substring(7)}`

    // Upsert into Supabase `Project` schema natively
    let project;
    if (validated.projectId && validated.projectId !== 'undefined') {
       project = await prisma.project.update({
         where: { id: validated.projectId },
         data: {
           name: validated.name,
           componentTree: validated.blocks as any,
           htmlContent: compiledHTML,
           updatedAt: new Date()
         }
       })
    } else {
      project = await prisma.project.create({
        data: {
          name: validated.name,
          slug: slug,
          description: validated.description || 'Email Template generated from Visual Builder',
          framework: 'HTML',
          metadata: {
            projectType: 'email_template',
            clientCompatible: true
          },
          componentTree: validated.blocks as any,
          htmlContent: compiledHTML,
          userId: userId,
        }
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Email template saved successfully!',
      projectId: project.id,
      slug: project.slug
    })

  } catch (error) {
    console.error('Failed to save email template:', error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid schema', details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
