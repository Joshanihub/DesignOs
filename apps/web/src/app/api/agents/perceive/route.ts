import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { DesignOSAgentSystem } from '@designos/agents';
import { createClient } from '@/utils/supabase/server';

/**
 * Perception API
 * 
 * Receives real-time canvas scene graph updates from the frontend 
 * and stores them in the agent's Core Memory tier.
 */
export async function POST(req: NextRequest) {
  try {
    const { scene_graph, viewport, visual_snapshot_url } = await req.json();
    
    // 1. Get User Session
    const cookieStore = await cookies();
    const supabase = await createClient(cookieStore);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Initialize Agent System for this user
    const agentSystem = new DesignOSAgentSystem();
    const sessionId = 'perceptual_session'; // Default session for perception updates
    await agentSystem.initializeForUser(user.id, sessionId);

    // 3. Update Core Memory (Tier 1: Ephemeral Context)
    // We store this as 'perceptual_context' which is pulled during orchestration
    await agentSystem.updateUserMemory(user.id, {
      context: {
        ...((await agentSystem.getUserMemory(user.id))?.context || {}),
        scene_graph,
        viewport,
        visual_snapshot_url: visual_snapshot_url || ((await agentSystem.getUserMemory(user.id))?.context?.visual_snapshot_url),
        last_perceived: new Date().toISOString()
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Perception API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
