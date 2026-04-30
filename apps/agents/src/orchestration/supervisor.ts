import { ChatAnthropic } from "@langchain/anthropic";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { AgentStateValues } from "./state";
import { ORCHESTRATION_CONFIG } from "./config";
import { z } from "zod";

/**
 * Supervisor Agent
 * 
 * The intelligent router that observes graph state and directs the flow.
 * It chooses between calling a Specialist (Planner, Executor, Critic) 
 * or finishing the execution.
 */
export async function supervisorNode(state: AgentStateValues) {
  const model = new ChatAnthropic({
    modelName: ORCHESTRATION_CONFIG.PRIMARY_MODEL,
    temperature: 0, // Deterministic routing
  });

  const options = ["perception", "dna", "planner", "executor", "critic", "FINISH"];
  
  const systemPrompt = `
    You are the DesignOS Orchestrator. Your role is to supervise a multi-agent system.
    Current available specialists: ${options.join(", ")}.

    BRAND DNA & THEME:
    ${state.thematic_brief || "No Style DNA brief available yet. If this is a creative request, call 'dna' to hydrate branding."}

    RULES:
    1. If the request involves style, themes, design rules, or brand identity and you haven't run "dna" yet, call "dna".
    2. If a new request mentions spatial elements (layout, colors, current state) and you haven't run "perception" yet, call "perception".
    3. If the request is new and has no task_id, call "planner".
    4. If a plan exists but steps need execution, call "executor".
    5. If execution results are available but haven't been validated, call "critic".
    6. If the critic has approved or the user's request is definitively satisfied, call "FINISH".
    7. NEVER loop indefinitely. If you've tried 10 times, call "FINISH".

    User Context: ${JSON.stringify(state.user_context)}
    
    Please respond with a JSON object containing:
    - next: one of ${options.join(", ")}
    - reasoning: string explaining why you chose this next step
  `;

  const messages: [string, string][] = [
    ["system", systemPrompt],
  ];
  
  for (const msg of state.messages) {
    messages.push([msg.constructor.name.toLowerCase(), String(msg.content)]);
  }

  const response = await model.invoke(messages);

  let routingData;
  try {
    routingData = JSON.parse(response.content as string);
  } catch {
    routingData = { next: "FINISH", reasoning: "Failed to parse routing decision" };
  }

  const next = routingData.next || "FINISH";

  return {
    next_agent: next,
  };
}
