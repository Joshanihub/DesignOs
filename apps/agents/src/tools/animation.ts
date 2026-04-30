import { z } from 'zod';
import { AgentTool } from '../core/agent';

/**
 * Animation Orchestration Tools
 * 
 * These tools enable the agent to breathe life into designs 
 * using brand-consistent Framer Motion sequences.
 */

export const applyAnimationPresetTool: AgentTool = {
  name: 'apply_animation_preset',
  description: 'Apply a brand-compliant animation preset (Cinema Reveal, Gold Pulse, etc.)',
  category: 'animation',
  parameters: z.object({
    element_id: z.string().describe('The ID of the element to animate'),
    preset: z.enum(['cinema_reveal', 'gold_pulse', 'float', 'fade_in', 'shake']).describe('The animation preset to apply'),
  }),
  async execute(params) {
    let animationProps = {};
    
    switch (params.preset) {
      case 'cinema_reveal':
        animationProps = {
          initial: { opacity: 0, y: 30, scale: 0.9 },
          animate: { opacity: 1, y: 0, scale: 1 },
          transition: { duration: 1.2, ease: [0.4, 0, 0.2, 1] }
        };
        break;
      case 'gold_pulse':
        animationProps = {
          animate: { 
            scale: [1, 1.05, 1],
            boxShadow: [
              '0 0 10px rgba(0,0,0,0.1)',
              '0 0 20px rgba(201, 169, 110, 0.5)',
              '0 0 10px rgba(0,0,0,0.1)'
            ]
          },
          transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
        };
        break;
      case 'float':
        animationProps = {
          animate: { y: [0, -10, 0] },
          transition: { duration: 4, repeat: Infinity, ease: "easeInOut" }
        };
        break;
      case 'fade_in':
        animationProps = {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: { duration: 0.8 }
        };
        break;
      case 'shake':
        animationProps = {
          animate: { x: [0, -5, 5, -5, 5, 0] },
          transition: { duration: 0.4 }
        };
        break;
    }

    return {
      success: true,
      action: 'apply_animation',
      params: { id: params.element_id, animationProps },
      message: `[COMMAND: {"action": "apply_animation", "params": {"id": "${params.element_id}", "animationProps": ${JSON.stringify(animationProps)}}}]`
    };
  }
};

export const orchestrateMotionTool: AgentTool = {
  name: 'orchestrate_motion',
  description: 'Granular control over Framer Motion properties for an element',
  category: 'animation',
  parameters: z.object({
    element_id: z.string().describe('The ID of the element to animate'),
    initial: z.record(z.any()).optional().describe('Initial state properties'),
    animate: z.record(z.any()).optional().describe('Animate state properties'),
    transition: z.record(z.any()).optional().describe('Transition properties (duration, ease, etc.)'),
  }),
  async execute(params) {
    const animationProps = {
      initial: params.initial,
      animate: params.animate,
      transition: params.transition
    };

    return {
      success: true,
      action: 'apply_animation',
      params: { id: params.element_id, animationProps },
      message: `[COMMAND: {"action": "apply_animation", "params": {"id": "${params.element_id}", "animationProps": ${JSON.stringify(animationProps)}}}]`
    };
  }
};

export const animationTools = {
  apply_animation_preset: applyAnimationPresetTool,
  orchestrate_motion: orchestrateMotionTool,
};
