import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const format = body?.format || 'json';

  return NextResponse.json({
    success: true,
    queued: true,
    job: {
      id: `export-${Date.now()}`,
      status: 'queued',
      format,
      createdAt: new Date().toISOString(),
    },
    message: 'Phase 1 export queue stub created. Full encoder pipeline ships in later phases.',
  });
}
