import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimit, getClientIp } from '@/lib/security';

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const body = await request.json();
    const { action, resourceType, resourceId, details } = body;

    const clientIp = getClientIp(request);
    await rateLimit(`activity:${clientIp}`, 'API_DEFAULT');

    await prisma.auditLog.create({
      data: {
        userId: userId || null,
        action: action || 'UNKNOWN',
        resourceType: resourceType || 'SYSTEM',
        resourceId: resourceId || null,
        details: details || {},
        ipAddress: clientIp,
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Activity log error:', error);
    // Silent fail for logging to not block UX
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
