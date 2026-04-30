import { NextRequest, NextResponse } from 'next/server';
import { TOTP, generateSecret } from 'otplib';
import QRCode from 'qrcode';
import { createAdminClient } from '@/utils/supabase/server';
import { validateAccessTokenEdge, encrypt, getClientIP } from '@/lib/auth/edge-auth';
import { COOKIE_CONFIG } from '@/lib/auth/auth-utils';

const totp = new TOTP();

export async function POST(req: NextRequest) {
  try {
    const accessToken = req.cookies.get(COOKIE_CONFIG.accessToken.name)?.value;
    if (!accessToken) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await validateAccessTokenEdge(accessToken);
    const supabase = createAdminClient();

    // 1. Get User
    const { data: user } = await supabase
      .from('users')
      .select('id, email, name')
      .eq('uuid', payload.user_id)
      .single();

    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    // 2. Generate Secret
    const secret = generateSecret();
    const otpauth = totp.toURI({ issuer: 'DesignOS', label: user.email, secret });
    const qrCodeUrl = await QRCode.toDataURL(otpauth);

    // 3. Encrypt and Save Secret (Mark as unverified)
    const encryptedSecret = await encrypt(secret);

    await supabase.from('two_factor_secrets').upsert({
      user_id: user.id,
      secret: encryptedSecret,
      is_enabled: false,
      verified: false,
    }, { onConflict: 'user_id' });

    // 4. Log event
    await supabase.from('audit_logs').insert({
      user_id: user.id,
      action: '2FA_SETUP_INITIATED',
      resource_type: 'AUTH',
      ip_address: getClientIP(req),
      details: { email: user.email },
    });

    return NextResponse.json({ qrCodeUrl, secret });
  } catch (error) {
    console.error('2FA setup error:', error);
    return NextResponse.json({ error: 'Failed to initiate 2FA setup' }, { status: 500 });
  }
}
