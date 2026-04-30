import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/server';
import { validateAccessToken, hashToken } from '@/lib/auth/auth-utils';
import { COOKIE_CONFIG } from '@/lib/auth/auth-utils';

export async function GET(req: NextRequest) {
  try {
    const accessToken = req.cookies.get(COOKIE_CONFIG.accessToken.name)?.value;
    if (!accessToken) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await validateAccessToken(accessToken);
    const supabase = createAdminClient();

    // 1. Get User
    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('uuid', payload.user_id)
      .single();

    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    // 2. Get Sessions
    const { data: sessions } = await supabase
      .from('user_sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    const currentTokenHash = await hashToken(accessToken);

    const mappedSessions = (sessions || []).map(s => ({
      ...s,
      isCurrent: s.token_hash === currentTokenHash
    }));

    return NextResponse.json(mappedSessions);
  } catch (error) {
    console.error('Failed to fetch sessions:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
