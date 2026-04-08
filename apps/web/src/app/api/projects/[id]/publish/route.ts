import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { z } from 'zod';

const publishSchema = z.object({
  isPublished: z.boolean(),
  isPasswordProtected: z.boolean().optional(),
  publishPassword: z.string().min(6).optional(),
}).refine(
  (value) => !value.isPasswordProtected || Boolean(value.publishPassword),
  {
    message: 'Password is required when password protection is enabled',
  }
);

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

async function getProjectWithAccess(projectId: string, userId: string) {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  
  const { data } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .eq('user_id', userId)
    .single()
  
  return data
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await getCurrentDbUser(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { id } = await params;
    const project = await getProjectWithAccess(id, user.id);
    
    if (!project) {
      return NextResponse.json({ error: 'Project not found or access denied' }, { status: 404 });
    }

    const body = await req.json();
    const validatedData = publishSchema.parse(body);

    // TODO: Implement project publish functionality with Supabase
    return NextResponse.json({ message: 'Project publish functionality not yet implemented' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid publish data', details: error.flatten() },
        { status: 400 }
      );
    }

    console.error('Failed to publish project:', error);
    return NextResponse.json(
      { error: 'Failed to publish project' },
      { status: 500 }
    );
  }
}
