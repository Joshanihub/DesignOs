import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminClient } from '@/utils/supabase/server';
import { generateAccessToken, hashToken, getClientIP } from '@/lib/auth/auth-utils';
import { Resend } from 'resend';
import crypto from 'crypto';

// Resend is initialized lazily inside the handler to avoid build-time API key errors

const magicLinkSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email } = magicLinkSchema.parse(body);
    const clientIP = getClientIP(req);

    const supabase = createAdminClient();

    // 1. Find or Create User
    let { data: user } = await supabase
      .from('users')
      .select('id, uuid, email')
      .eq('email', email.toLowerCase())
      .single();

    if (!user) {
      // For security, we don't want to reveal if a user exists or not.
      // But for this implementation, we'll create the user if they don't exist (Sign up via magic link)
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          email: email.toLowerCase(),
          uuid: crypto.randomUUID(),
          authprovider: 'local',
          emailverified: false,
        })
        .select()
        .single();
      
      if (createError || !newUser) throw createError || new Error('Failed to create user');
      user = newUser;
    }

    if (!user) {
      throw new Error('User not found after creation check');
    }

    // 2. Generate Magic Link Token
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = await hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    await supabase.from('magic_link_tokens').insert({
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });

    // 3. Send Email
    const magicLink = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/magic-link/verify?token=${rawToken}`;
    
    if (process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: 'DesignOS <auth@designos.com>',
        to: email,
        subject: 'Your DesignOS Magic Link',
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #0A0A0A; color: #FFFFFF; padding: 40px; border-radius: 12px; border: 1px solid #374151;">
            <h1 style="color: #FFD700; margin-bottom: 24px;">DesignOS Login</h1>
            <p style="font-size: 16px; line-height: 1.6; color: #D1D5DB;">Click the button below to sign in to your DesignOS account. This link will expire in 15 minutes.</p>
            <a href="${magicLink}" style="display: inline-block; background: #FFD700; color: #000000; padding: 12px 24px; border-radius: 6px; font-weight: bold; text-decoration: none; margin-top: 24px;">Sign In to DesignOS</a>
            <p style="font-size: 14px; color: #6B7280; margin-top: 32px;">If you didn't request this link, you can safely ignore this email.</p>
          </div>
        `,
      });
    } else {
      console.log('--- MOCK EMAIL ---');
      console.log(`To: ${email}`);
      console.log(`Magic Link: ${magicLink}`);
      console.log('------------------');
    }

    // 4. Log security event
    await supabase.from('audit_logs').insert({
      user_id: user.id as string,
      action: 'MAGIC_LINK_REQUESTED',
      resource_type: 'AUTH',
      ip_address: clientIP,
      details: { email },
    });

    return NextResponse.json({ message: 'Magic link sent! Check your inbox.' });
  } catch (error) {
    console.error('Magic link error:', error);
    return NextResponse.json({ error: 'Failed to send magic link' }, { status: 500 });
  }
}
