import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { rateLimit, getClientIp } from '@/lib/security';
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth';


export const GET = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json({ results: [] });
    }

    const clientIp = getClientIp(request);
    await rateLimit(`search:${clientIp}`, 'API_DEFAULT');

    // 1. Search User Projects and Folders
    const userResults = await SupabaseDB.searchUserContent(userId, query);

    // 2. Search Gallery Designs using Supabase framework
    const { data: designs = [] } = await SupabaseDB.db
      .from('gallery_designs')
      .select(`
        id,
        title,
        thumbnail,
        likes,
        project:projects(slug)
      `)
      .or(`title.ilike.%${query}%,description.ilike.%${query}%`)
      .limit(5);

    // 3. Search Components / Templates using Supabase framework
    const { data: components = [] } = await SupabaseDB.db
      .from('components')
      .select('*')
      .or(`name.ilike.%${query}%,description.ilike.%${query}%,tags.cs.{${query}}`)
      .limit(5);

    return NextResponse.json({
      results: [
        ...userResults.projects.map(p => ({ ...p, type: 'project' })),
        ...userResults.folders.map(f => ({ ...f, type: 'folder' })),
        ...(designs || []).map(d => ({ ...d, type: 'design' })),
        ...(components || []).map(c => ({ ...c, type: 'component' }))
      ]
    });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
});
