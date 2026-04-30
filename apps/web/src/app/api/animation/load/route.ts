import { NextRequest, NextResponse } from 'next/server';
import { getProject } from '../_store';

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ success: false, error: 'Missing project id' }, { status: 400 });
  }

  const project = getProject(id);
  if (!project) {
    return NextResponse.json({ success: true, project: null });
  }

  return NextResponse.json({ success: true, project });
}
