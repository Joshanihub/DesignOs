import { NextRequest, NextResponse } from 'next/server'
import { SupabaseDB } from '@/lib/database/supabase-db'
import { z } from 'zod'
import { compileEmailBlocksToHTML } from '@/lib/email-compiler'
import { withAuthRefresh, type AuthenticatedUser } from '@/lib/auth/unified-auth'

// Supabase connection handled by SupabaseDB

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

export const POST = withAuthRefresh(async (
  request: NextRequest,
  { user }: { user: AuthenticatedUser }
) => {
  try {
    const userId = user.id

    const payload = await request.json()
    const validated = SaveEmailSchema.parse(payload)

    // Compile Blocks to robust inline HTML structure
    const compiledHTML = compileEmailBlocksToHTML(validated.blocks as any)
    const slug = `email-${Date.now()}-${Math.random().toString(36).substring(7)}`

    // Upsert into Supabase `Project` schema natively
    let project;
    if (validated.projectId && validated.projectId !== 'undefined') {
       const { data: updated, error } = await SupabaseDB.db
         .from('projects')
         .update({
           name: validated.name,
           component_tree: validated.blocks as any,
           html_content: compiledHTML,
           updated_at: new Date().toISOString(),
           metadata: {
             type: 'email-designer',
             projectType: 'email_template',
             designType: 'email-template',
             clientCompatible: true
           },
         })
         .eq('id', validated.projectId)
         .eq('user_id', userId)
         .select()
         .single();
       
       if (error) throw error;
       project = updated;
    } else {
      const { data: created, error } = await SupabaseDB.db
        .from('projects')
        .insert({
          name: validated.name,
          slug: slug,
          description: validated.description || 'Email Template generated from Visual Builder',
          framework: 'HTML',
          metadata: {
            type: 'email-designer',
            projectType: 'email_template',
            designType: 'email-template',
            clientCompatible: true
          },
          component_tree: validated.blocks as any,
          html_content: compiledHTML,
          user_id: userId,
        })
        .select()
        .single();
      
      if (error) throw error;
      project = created;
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
      return NextResponse.json({ error: 'Invalid schema', details: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
})
