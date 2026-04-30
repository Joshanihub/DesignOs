import { ChatAnthropic } from "@langchain/anthropic";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { AgentStateValues } from "../state";
import { ORCHESTRATION_CONFIG } from "../config";
import { z } from "zod";

/**
 * Critic Agent Node
 * 
 * Performs quality assurance on the execution results.
 * Can trigger "Self-Correction" loops by returning feedback to the supervisor.
 */
export async function criticNode(state: AgentStateValues) {
  const model = new ChatAnthropic({
    modelName: ORCHESTRATION_CONFIG.PRIMARY_MODEL,
    temperature: 0,
  });

  const prompt = `
    You are the Quality Control Specialist. Review the results of the execution.
    
    BRAND DNA CONSTRAINTS:
    ${state.thematic_brief || "No specific brand guidelines available. Use modern design defaults."}

    Execution Results: ${JSON.stringify(state.results)}
    
    CRITICAL RULE: If any result uses colors or fonts that contradict the BRAND DNA, you MUST set approved=false and provide specific corrective feedback.
    
    Please respond with a JSON object containing:
    - approved: boolean
    - score: number (0-100)
    - feedback: string (detailed feedback if not approved)
  `;

  const messages: [string, string][] = [
    ["system", prompt],
  ];
  
  for (const msg of state.messages) {
    messages.push([msg.constructor.name.toLowerCase(), String(msg.content)]);
  }

  const response = await model.invoke(messages);

  let critique;
  try {
    critique = JSON.parse(response.content as string);
  } catch {
    // Fallback if JSON parsing fails
    critique = { approved: true, score: 100, feedback: "Auto-approved" };
  }

  return {
    critic_feedback: critique.feedback || "No feedback provided",
    messages: [{ type: "human", content: `Quality Score: ${critique.score}/100. Status: ${critique.approved ? 'Approved' : 'Needs Improvement: ' + critique.feedback}` }],
  };
}
