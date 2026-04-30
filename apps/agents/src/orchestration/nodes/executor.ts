import { HumanMessage } from "@langchain/core/messages";
import { db } from "@designos/db";
import { agentTools } from "../../tools";
import { AgentStateValues } from "../state";

/**
 * Executor Agent Node
 * 
 * Responsible for carrying out the specific tools defined in the plan.
 * Operates on the "PENDING" steps of an AgentTask.
 */
export async function executorNode(state: AgentStateValues) {
  const { task_id } = state;
  if (!task_id) throw new Error("No active task_id found in state");

  // 1. Fetch next PENDING step
  const step = await db.agentTaskStep.findFirst({
    where: { taskId: task_id, status: 'PENDING' },
    orderBy: { id: 'asc' }
  });

  if (!step) {
    return {
      messages: [new HumanMessage("All planned steps have been executed.")],
      next_agent: 'critic'
    };
  }

  // 2. Mark step as RUNNING
  await db.agentTaskStep.update({
    where: { id: step.id },
    data: { status: 'RUNNING', startedAt: new Date() }
  });

  const stepInput = step.input as any;
  const toolName = stepInput.tool;
  const toolParams = stepInput.params;

  let result;
  try {
    // 3. Execute existing tool
    const tool = (agentTools as any)[toolName];
    if (!tool) throw new Error(`Tool ${toolName} not found`);

    result = await tool.execute(toolParams, {
      user_id: state.user_context?.userId,
      sessionId: state.user_context?.sessionId,
      memory: state.user_context?.memory
    });

    // 4. Mark step as COMPLETE
    await db.agentTaskStep.update({
      where: { id: step.id },
      data: { status: 'COMPLETE', output: result, finishedAt: new Date() }
    });

  } catch (error) {
    // 5. Build error recovery info
    await db.agentTaskStep.update({
      where: { id: step.id },
      data: { 
        status: 'FAILED', 
        output: { error: error instanceof Error ? error.message : String(error) },
        finishedAt: new Date() 
      }
    });
    result = { error: error instanceof Error ? error.message : String(error) };
  }

  return {
    step_id: step.id,
    results: { ...state.results, [step.id]: result },
    messages: [new HumanMessage(`Executed step: ${stepInput.description}. Result: ${JSON.stringify(result).substring(0, 500)}...`)],
  };
}
