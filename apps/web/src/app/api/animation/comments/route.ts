import { NextRequest, NextResponse } from 'next/server';
import { addComment, animationComments } from '../_store';

export async function GET(req: NextRequest) {
  const projectId = req.nextUrl.searchParams.get('projectId');
  if (!projectId) {
    return NextResponse.json({ success: false, error: 'Missing projectId' }, { status: 400 });
  }

  return NextResponse.json({ success: true, comments: animationComments.get(projectId) || [] });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body?.projectId || typeof body?.frame !== 'number' || !body?.message) {
    return NextResponse.json({ success: false, error: 'Missing fields' }, { status: 400 });
  }

  const comment = addComment({
    projectId: body.projectId,
    frame: body.frame,
    x: body.x,
    y: body.y,
    message: body.message,
  });

  return NextResponse.json({ success: true, comment });
}
