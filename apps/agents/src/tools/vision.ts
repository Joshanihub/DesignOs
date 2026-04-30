import { z } from 'zod';
import { AgentTool } from '../core/agent';

/**
 * Visual Inspection Tool
 * 
 * Allows the agent to request a real-time visual snapshot of the workspace.
 * In a production environment, this triggers a client-side screenshot 
 * using html-to-image which is then uploaded to Supabase Storage.
 */
export const requestVisionSyncTool: AgentTool = {
  name: 'request_visual_inspection',
  description: 'Request a fresh visual screenshot of the workspace for aesthetic or spatial analysis',
  category: 'analysis',
  parameters: z.object({
    reason: z.string().describe('The reason why a visual check is needed (e.g., "verifying color harmony")'),
    focus_element_id: z.string().optional().describe('Optional ID of an element to focus the visual check on'),
  }),
  async execute(params, context) {
    const { reason, focus_element_id } = params;
    
    // In this autonomous loop, the tool simply signals the intent.
    // The integration layer (index.ts) or the frontend overlay will see this
    // and provide the 'visual_snapshot_url' in the next iteration or via a callback.
    
    return {
      success: true,
      status: 'VISUAL_SYNC_REQUESTED',
      message: `Visual inspection requested: ${reason}`,
      metadata: {
        focus_element_id,
        timestamp: new Date().toISOString()
      }
    };
  }
};
