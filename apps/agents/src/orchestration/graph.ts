import { StateGraph, START, END } from "@langchain/langgraph";
import { AgentState } from "./state";
import { supervisorNode } from "./supervisor";
import { perceptionNode } from "./nodes/perception";
import { dnaNode } from "./nodes/dna";
import { plannerNode } from "./nodes/planner";
import { executorNode } from "./nodes/executor";
import { criticNode } from "./nodes/critic";
import { PrismaCheckpointer } from "./checkpointer";

/**
 * DesignOS Orchestration Graph
 * 
 * Compiles the multi-agent system into a stateful execution graph.
 */

// 1. Initialize the Graph
const workflow = new StateGraph(AgentState)

// Add Nodes
workflow.addNode("supervisor", supervisorNode)
workflow.addNode("perception", perceptionNode)
workflow.addNode("dna", dnaNode)
workflow.addNode("planner", plannerNode)
workflow.addNode("executor", executorNode)
workflow.addNode("critic", criticNode)

  // 2. Define Edges (Routing)
workflow.setEntryPoint("supervisor")
  
  // Conditional edges from Supervisor
workflow.addConditionalEdges("supervisor", (state: any) => state.next_agent, {
  perception: "perception",
  dna: "dna",
  planner: "planner",
  executor: "executor",
  critic: "critic",
  FINISH: END,
})

  // Specialist nodes always return to the supervisor for the next instruction
workflow.addEdge("perception", "supervisor")
workflow.addEdge("dna", "supervisor")
workflow.addEdge("planner", "supervisor")
workflow.addEdge("executor", "supervisor")
workflow.addEdge("critic", "supervisor")

// 3. Compile the Graph with Persistence
export const cognitiveGraph = workflow.compile(new PrismaCheckpointer());

export default cognitiveGraph;
