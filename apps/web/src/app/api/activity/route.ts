import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { rateLimit, getClientIp } from '@/lib/security';

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const body = await request.json();
    const { action, resourceType, resourceId, details } = body;

    const clientIp = getClientIp(request);
    await rateLimit(`activity:${clientIp}`, 'API_DEFAULT');

    const { error } = await SupabaseDB.db.from('audit_logs').insert({
      user_id: userId || null,
      action: action || 'UNKNOWN',
      resource_type: resourceType || 'SYSTEM',
      resource_id: resourceId || null,
      details: details || {},
      ip_address: clientIp,
      user_agent: request.headers.get('user-agent') || 'unknown',
    });

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Activity log error:', error);
    // Silent fail for logging to not block UX
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
