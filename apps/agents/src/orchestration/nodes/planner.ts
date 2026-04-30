import { ChatAnthropic } from "@langchain/anthropic";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { db } from "@designos/db";
import { AgentStateValues } from "../state";
import { ORCHESTRATION_CONFIG } from "../config";
import { z } from "zod";

/**
 * Planner Agent Node
 * 
 * Takes a user request and decomposes it into a structured plan.
 * Persists the plan into the agent_tasks and agent_task_steps database tables.
 */
export async function plannerNode(state: AgentStateValues) {
  const model = new ChatAnthropic({
    modelName: ORCHESTRATION_CONFIG.PRIMARY_MODEL,
    temperature: 0.1,
  });

  const userId = state.user_context?.userId || 'system';
  const request = Array.isArray(state.messages) && state.messages.length > 0 
    ? state.messages[state.messages.length - 1].content 
    : '';

  const prompt = `
    You are the Lead Architect. Decompose the user's request into a concrete execution plan.
    Available Tools: web_search, generate_design, screenshot_capture, request_visual_inspection, move_element, resize_element, reorder_element, align_elements, synthesize_ui_component, update_component_props, apply_animation_preset, orchestrate_motion.

    DESIGN GUIDELINES:
    ${state.thematic_brief || "No specific brand guidelines available. Use modern design defaults."}

    User Request: ${request}
    
    Please respond with a JSON object containing:
    - steps: array of objects with name, description, agent, tool, params
    - estimated_complexity: number (1-5)
  `;

  const messages: [string, string][] = [
    ["system", prompt],
  ];
  
  for (const msg of state.messages) {
    messages.push([msg.constructor.name.toLowerCase(), String(msg.content)]);
  }

  const response = await model.invoke(messages);

  let planData;
  try {
    planData = JSON.parse(response.content as string);
  } catch {
    throw new Error("Planner failed to generate a structured plan");
  }

  const { steps } = planData;

  // 1. Create Task in DB
  const task = await db.agentTask.create({
    data: {
      userId,
      input: { 
        request: typeof request === 'string' ? request : JSON.stringify(request), 
        original_state: state.user_context ?? {} 
      } as any,
      status: 'PLANNING',
    }
  });

  // 2. Create Steps in DB
  for (const step of steps) {
    await db.agentTaskStep.create({
      data: {
        taskId: task.id,
        agentName: step.agent,
        status: 'PENDING',
        input: { tool: step.tool, params: step.params, description: step.description }
      }
    });
  }

  // 3. Update Task to EXECUTING
  await db.agentTask.update({
    where: { id: task.id },
    data: { status: 'EXECUTING' }
  });

  return {
    task_id: task.id,
    messages: [new HumanMessage(`Created execution plan with ${steps.length} steps. Task ID: ${task.id}`)],
  };
}
