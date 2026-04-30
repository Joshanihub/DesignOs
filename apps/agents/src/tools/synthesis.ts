import { z } from 'zod';
import { AgentTool } from '../core/agent';

/**
 * Component Synthesis Tools
 * 
 * These tools enable the agent to instantiate and configure 
 * real React components on the DesignOS Infinite Canvas.
 */

export const synthesizeUIComponentTool: AgentTool = {
  name: 'synthesize_ui_component',
  description: 'Instantiate a functional UI component (Button, Card, Input, etc.) on the canvas',
  category: 'synthesis',
  parameters: z.object({
    type: z.enum(['Button', 'Card', 'Badge', 'Input', 'Switch', 'Tabs']).describe('The component type to synthesize'),
    props: z.record(z.any()).describe('The React props to pass to the component'),
    x: z.number().describe('X coordinate on the canvas'),
    y: z.number().describe('Y coordinate on the canvas'),
    width: z.number().optional().default(200).describe('Width of the component container'),
    height: z.number().optional().default(100).describe('Height of the component container'),
  }),
  async execute(params) {
    const id = `synthesized-${params.type.toLowerCase()}-${Date.now()}`;
    
    return {
      success: true,
      action: 'synthesize',
      params: { 
        id, 
        type: 'component', 
        componentType: params.type, 
        props: params.props,
        x: params.x,
        y: params.y,
        width: params.width,
        height: params.height
      },
      message: `[COMMAND: {"action": "synthesize", "params": ${JSON.stringify({
        id,
        type: 'component',
        componentType: params.type,
        props: params.props,
        x: params.x,
        y: params.y,
        width: params.width,
        height: params.height
      })}}}]`
    };
  }
};

export const updateComponentPropsTool: AgentTool = {
  name: 'update_component_props',
  description: 'Modify the configuration/props of an existing synthesized component',
  category: 'synthesis',
  parameters: z.object({
    element_id: z.string().describe('The ID of the synthesized component to update'),
    props: z.record(z.any()).describe('The new props to merge/apply'),
  }),
  async execute(params) {
    return {
      success: true,
      action: 'update_props',
      params: { id: params.element_id, props: params.props },
      message: `[COMMAND: {"action": "update_props", "params": {"id": "${params.element_id}", "props": ${JSON.stringify(params.props)}}}]`
    };
  }
};

export const synthesisTools = {
  synthesize_ui_component: synthesizeUIComponentTool,
  update_component_props: updateComponentPropsTool,
};
