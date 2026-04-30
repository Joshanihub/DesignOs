import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/server';
import { validateAccessToken } from '@/lib/auth/auth-utils';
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

    // 2. Get 2FA Status
    const { data: secret } = await supabase
      .from('two_factor_secrets')
      .select('is_enabled')
      .eq('user_id', user.id)
      .single();

    return NextResponse.json({ isEnabled: !!secret?.is_enabled });
  } catch (error) {
    console.error('Failed to fetch 2FA status:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
