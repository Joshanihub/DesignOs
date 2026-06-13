import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/server';

export const GET = async (request: NextRequest) => {
  try {
    const supabase = createAdminClient();
    
    // Fetch projects marked as featured or simply the most recent public ones
    const { data: projects, error } = await supabase
      .from('projects')
      .select('*')
      .eq('status', 'published') // Only show published projects
      .limit(10)
      .order('updated_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ projects: projects || [] });
  } catch (error) {
    console.error('[Featured Projects API] Error:', error);
    // Return empty array instead of 500 to avoid UI errors during development
    return NextResponse.json({ projects: [] });
  }
};
