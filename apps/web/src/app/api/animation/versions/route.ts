import { NextRequest, NextResponse } from 'next/server';
import { animationVersions, createVersion, getProject } from '../_store';

export async function GET(req: NextRequest) {
  const projectId = req.nextUrl.searchParams.get('projectId');
  if (!projectId) {
    return NextResponse.json({ success: false, error: 'Missing projectId' }, { status: 400 });
  }
  return NextResponse.json({ success: true, versions: animationVersions.get(projectId) || [] });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const projectId = body?.projectId;
  if (!projectId) {
    return NextResponse.json({ success: false, error: 'Missing projectId' }, { status: 400 });
  }

  const snapshot = body?.snapshot ?? getProject(projectId);
  if (!snapshot) {
    return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
  }

  const version = createVersion(projectId, snapshot, body?.note);
  return NextResponse.json({ success: true, version });
}
