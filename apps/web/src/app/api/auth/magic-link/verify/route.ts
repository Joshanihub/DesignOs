import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/server';
import { hashToken, generateAccessToken, generateRefreshToken, generateDeviceFingerprint, getClientIP, COOKIE_CONFIG } from '@/lib/auth/auth-utils';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');
    const clientIP = getClientIP(req);

    if (!token) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/login?error=invalid_token`);
    }

    const tokenHash = await hashToken(token);
    const supabase = createAdminClient();

    // 1. Verify token
    const { data: magicToken, error: tokenError } = await supabase
      .from('magic_link_tokens')
      .select('*, user:users(*)')
      .eq('token_hash', tokenHash)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (tokenError || !magicToken) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/login?error=expired_token`);
    }

    const user = magicToken.user;

    // 2. Consume token (delete it)
    await supabase.from('magic_link_tokens').delete().eq('id', magicToken.id);

    // 3. Mark email as verified if not already
    if (!user.emailverified) {
      await supabase.from('users').update({ emailverified: true }).eq('id', user.id);
    }

    // 4. Generate Session
    const accessToken = await generateAccessToken(user.id, user.email);
    const refreshToken = await generateRefreshToken(user.id);
    const deviceFingerprint = await generateDeviceFingerprint(req.headers.get('user-agent') || '', clientIP);
    
    await supabase.from('user_sessions').insert({
      user_id: user.id,
      token_hash: await hashToken(accessToken),
      refresh_token_hash: await hashToken(refreshToken),
      device_fingerprint: deviceFingerprint,
      ip_address: clientIP,
      user_agent: req.headers.get('user-agent') || '',
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    // 5. Build Response and Redirect to Dashboard
    const redirectUrl = user.hascompletedonboarding ? '/dashboard' : '/onboarding';
    const response = NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}${redirectUrl}`);

    // Set Cookies
    const userPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      plan: user.plan,
      emailVerified: user.emailverified
    };
    
    response.headers.set('Content-Type', 'application/json'); // Not strictly needed for redirect but good practice
    
    // In redirect responses, we usually just set cookies and the body is empty or minimal

    // Set Cookies
    response.cookies.set(COOKIE_CONFIG.accessToken.name, accessToken, COOKIE_CONFIG.accessToken.options);
    response.cookies.set(COOKIE_CONFIG.refreshToken.name, refreshToken, COOKIE_CONFIG.refreshToken.options);

    // 6. Log security event
    await supabase.from('audit_logs').insert({
      user_id: user.id,
      action: 'MAGIC_LINK_LOGIN',
      resource_type: 'AUTH',
      ip_address: clientIP,
      details: { method: 'MAGIC_LINK' },
    });

    return response;
  } catch (error) {
    console.error('Magic link verification error:', error);
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/login?error=server_error`);
  }
}
