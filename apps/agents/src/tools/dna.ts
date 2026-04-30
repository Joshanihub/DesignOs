import { z } from 'zod';
import { AgentTool } from '../core/agent';

/**
 * Style DNA Intelligence Tools
 * 
 * These tools empower the agent to apply and reason about 
 * brand-specific design tokens.
 */

export const applyBrandStyleTool: AgentTool = {
  name: 'apply_brand_style',
  description: 'Apply a tokenized brand style (Midnight & Gold) to an element',
  category: 'style_dna',
  parameters: z.object({
    element_id: z.string().describe('The ID of the element to style'),
    style_preset: z.enum(['primary_action', 'surface_secondary', 'text_heading', 'text_body']).describe('The brand preset to apply'),
  }),
  async execute(params) {
    let styles = {};
    
    switch (params.style_preset) {
      case 'primary_action':
        styles = { background: '#c9a96e', color: '#040302', borderRadius: '0.5rem', fontWeight: 'bold' };
        break;
      case 'surface_secondary':
        styles = { background: '#0a0806', border: '1px solid #2a1f15', borderRadius: '0.5rem' };
        break;
      case 'text_heading':
        styles = { color: '#c9a96e', fontFamily: 'Playfair Display', fontSize: '24px' };
        break;
      case 'text_body':
        styles = { color: '#f5f5f5', fontFamily: 'Montserrat', fontSize: '14px' };
        break;
    }

    return {
      success: true,
      action: 'apply_style',
      params: { id: params.element_id, styles },
      message: `[COMMAND: {"action": "apply_style", "params": {"id": "${params.element_id}", "styles": ${JSON.stringify(styles)}}}]`
    };
  }
};

export const getStyleDNATool: AgentTool = {
  name: 'get_style_dna',
  description: 'Retrieve the detailed JSON design tokens and brand rules',
  category: 'style_dna',
  parameters: z.object({}),
  async execute() {
    return {
      success: true,
      dna: {
        theme: 'Midnight & Gold',
        colors: { primary: '#c9a96e', background: '#040302', surface: '#0a0806' },
        typography: { display: 'Playfair Display', ui: 'Montserrat' }
      }
    };
  }
};

export const dnaTools = {
  apply_brand_style: applyBrandStyleTool,
  get_style_dna: getStyleDNATool,
};
