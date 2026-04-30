import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security';

const PublishSettingsSchema = z.object({
  slug: z.string().min(3).max(100).optional(),
  password: z.string().optional(),
  isPasswordProtected: z.boolean().optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: projectId } = await params;

    const clientIp = getClientIp(request);
    await rateLimit(`project_publish:${userId}:${clientIp}`, 'API_DEFAULT');

    const { data: project, error: fetchError } = await SupabaseDB.db
      .from('projects')
      .select('user_id, published_slug, slug')
      .eq('id', projectId)
      .single();

    if (fetchError || !project || project.user_id !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Default slug logic if not set
    const publishedSlug = project.published_slug || project.slug;

    // Optional settings from body
    let updateData: any = {
      is_published: true,
      published_at: new Date().toISOString(),
      published_slug: publishedSlug,
    };

    try {
      const body = await request.json();
      const settings = PublishSettingsSchema.parse(body);
      if (settings.slug) updateData.published_slug = settings.slug;
      if (settings.password) updateData.publish_password = settings.password;
      if (settings.isPasswordProtected !== undefined) updateData.is_password_protected = settings.isPasswordProtected;
    } catch(e) {
      // Ignored if no body provided
    }

    const { data: updated, error: updateError } = await SupabaseDB.db
      .from('projects')
      .update(updateData)
      .eq('id', projectId)
      .select()
      .single();

    if (updateError) throw updateError;

    return NextResponse.json({ 
      success: true, 
      publishedUrl: `${process.env.NEXT_PUBLIC_APP_URL}/p/${updated.published_slug}`
    });
  } catch (error) {
    console.error('Publish error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: projectId } = await params;

    const { data: project, error: fetchError } = await SupabaseDB.db
      .from('projects')
      .select('user_id')
      .eq('id', projectId)
      .single();

    if (fetchError || !project || project.user_id !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const { error: updateError } = await SupabaseDB.db
      .from('projects')
      .update({
        is_published: false,
        published_at: null
      })
      .eq('id', projectId);

    if (updateError) throw updateError;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Unpublish error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: projectId } = await params;

    const { data: project, error: fetchError } = await SupabaseDB.db
      .from('projects')
      .select('user_id')
      .eq('id', projectId)
      .single();

    if (fetchError || !project || project.user_id !== userId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const body = await request.json();
    const validatedInput = PublishSettingsSchema.parse(body);

    const updateData: any = {};
    if (validatedInput.slug) updateData.published_slug = validatedInput.slug;
    if (validatedInput.password !== undefined) updateData.publish_password = validatedInput.password;
    if (validatedInput.isPasswordProtected !== undefined) updateData.is_password_protected = validatedInput.isPasswordProtected;

    const { data: updated, error: updateError } = await SupabaseDB.db
      .from('projects')
      .update(updateData)
      .eq('id', projectId)
      .select()
      .single();

    if (updateError) throw updateError;

    return NextResponse.json({ success: true, project: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error('Update publish settings error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
