import { NextRequest, NextResponse } from 'next/server';
import { TOTP } from 'otplib';
const totp = new TOTP();
import { createAdminClient } from '@/utils/supabase/server';
import { validateAccessTokenEdge, decrypt, getClientIP } from '@/lib/auth/edge-auth';
import { COOKIE_CONFIG } from '@/lib/auth/auth-utils';

export async function POST(req: NextRequest) {
  try {
    const accessToken = req.cookies.get(COOKIE_CONFIG.accessToken.name)?.value;
    if (!accessToken) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await validateAccessTokenEdge(accessToken);
    const { code } = await req.json();

    if (!code) return NextResponse.json({ error: 'Verification code is required' }, { status: 400 });

    const supabase = createAdminClient();

    // 1. Get User and 2FA Secret
    const { data: secretData } = await supabase
      .from('two_factor_secrets')
      .select('*, user:users(id, email)')
      .eq('user_id', (await supabase.from('users').select('id').eq('uuid', payload.user_id).single()).data?.id)
      .single();

    if (!secretData) return NextResponse.json({ error: '2FA setup not found' }, { status: 404 });

    // 2. Decrypt Secret
    const secret = await decrypt(secretData.secret);

    // 3. Verify Code
    const result = await totp.verify(String(code), { secret });

    if (!result.valid) {
      return NextResponse.json({ error: 'Invalid verification code' }, { status: 400 });
    }

    // 4. Enable 2FA
    await supabase.from('two_factor_secrets').update({
      is_enabled: true,
      verified: true,
    }).eq('id', secretData.id);

    // 5. Log event
    await supabase.from('audit_logs').insert({
      user_id: secretData.user_id,
      action: '2FA_ENABLED',
      resource_type: 'AUTH',
      ip_address: getClientIP(req),
      details: { email: secretData.user.email },
    });

    return NextResponse.json({ message: '2FA enabled successfully' });
  } catch (error) {
    console.error('2FA verification error:', error);
    return NextResponse.json({ error: 'Failed to verify 2FA code' }, { status: 500 });
  }
}
