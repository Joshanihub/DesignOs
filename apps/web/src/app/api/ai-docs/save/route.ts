import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { SupabaseDB } from '@/lib/database/supabase-db'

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
      const { data: updatedDoc, error: updateError } = await SupabaseDB.db
        .from('ai_documents')
        .update({
          title: validated.title,
          content: validated.content,
          updated_at: new Date().toISOString()
        })
        .eq('id', validated.id)
        .select()
        .single();
      
      if (updateError) throw updateError;
      document = updatedDoc;
    } else {
      // Create new document
      const { data: newDoc, error: createError } = await SupabaseDB.db
        .from('ai_documents')
        .insert({
          title: validated.title,
          type: validated.type,
          content: validated.content,
          user_id: userId
        })
        .select()
        .single();
      
      if (createError) throw createError;
      document = newDoc;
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
