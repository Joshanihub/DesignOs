import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/server';

export const GET = async (request: NextRequest) => {
  try {
    const supabase = createAdminClient();
    
    // Fetch projects for the gallery
    const { data: projects, error } = await supabase
      .from('projects')
      .select('*')
      .eq('status', 'published')
      .limit(20)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ projects: projects || [] });
  } catch (error) {
    console.error('[Gallery API] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
};
