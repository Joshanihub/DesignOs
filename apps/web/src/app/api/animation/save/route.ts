import { NextRequest, NextResponse } from 'next/server';
import { createVersion, saveProject } from '../_store';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const project = saveProject(body?.project ?? body);
    createVersion(project.id, project, body?.note ?? 'Auto-save');
    return NextResponse.json({ success: true, project });
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid payload' }, { status: 400 });
  }
}
