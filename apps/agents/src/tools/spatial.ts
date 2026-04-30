import { z } from 'zod';
import { AgentTool } from '../core/agent';

/**
 * Spatial Manipulation Tools
 * 
 * These tools allow the agent to precisely manipulate elements 
 * on the DesignOS Infinite Canvas.
 */

export const moveElementTool: AgentTool = {
  name: 'move_element',
  description: 'Precisely move an element to new coordinates on the canvas',
  category: 'spatial',
  parameters: z.object({
    element_id: z.string().describe('The ID of the element to move'),
    x: z.number().describe('Target X coordinate'),
    y: z.number().describe('Target Y coordinate'),
  }),
  async execute(params) {
    return {
      success: true,
      action: 'move',
      params: { id: params.element_id, x: params.x, y: params.y },
      message: `[COMMAND: {"action": "move", "params": {"id": "${params.element_id}", "x": ${params.x}, "y": ${params.y}}}]`
    };
  }
};

export const resizeElementTool: AgentTool = {
  name: 'resize_element',
  description: 'Change the dimensions of a canvas element',
  category: 'spatial',
  parameters: z.object({
    element_id: z.string().describe('The ID of the element to resize'),
    width: z.number().min(1).describe('New width in pixels'),
    height: z.number().min(1).describe('New height in pixels'),
  }),
  async execute(params) {
    return {
      success: true,
      action: 'resize',
      params: { id: params.element_id, width: params.width, height: params.height },
      message: `[COMMAND: {"action": "resize", "params": {"id": "${params.element_id}", "width": ${params.width}, "height": ${params.height}}}]`
    };
  }
};

export const reorderElementTool: AgentTool = {
  name: 'reorder_element',
  description: 'Change the layer order of an element (z-index)',
  category: 'spatial',
  parameters: z.object({
    element_id: z.string().describe('The ID of the element to reorder'),
    direction: z.enum(['front', 'back', 'forward', 'backward']).describe('Layer adjustment direction'),
  }),
  async execute(params) {
    return {
      success: true,
      action: 'reorder',
      params: { id: params.element_id, direction: params.direction },
      message: `[COMMAND: {"action": "reorder", "params": {"id": "${params.element_id}", "direction": "${params.direction}"}}]`
    };
  }
};

export const alignElementsTool: AgentTool = {
  name: 'align_elements',
  description: 'Align multiple elements relative to each other',
  category: 'spatial',
  parameters: z.object({
    element_ids: z.array(z.string()).describe('List of element IDs to align'),
    alignment: z.enum(['left', 'center', 'right', 'top', 'middle', 'bottom']).describe('Alignment type'),
  }),
  async execute(params) {
    return {
      success: true,
      action: 'align',
      params: { ids: params.element_ids, alignment: params.alignment },
      message: `[COMMAND: {"action": "align", "params": {"ids": ${JSON.stringify(params.element_ids)}, "alignment": "${params.alignment}"}}]`
    };
  }
};

export const spatialTools = {
  move_element: moveElementTool,
  resize_element: resizeElementTool,
  reorder_element: reorderElementTool,
  align_elements: alignElementsTool,
};
