import { ChatAnthropic } from "@langchain/anthropic";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { AgentStateValues } from "../state";
import { ORCHESTRATION_CONFIG } from "../config";

/**
 * Perception Agent Node
 * 
 * Responsible for translating raw JSON scene graphs and viewport states 
 * into high-level spatial understanding for the Planner and Executor.
 * 
 * Handles Step 1 of Phase 2 (Structured Perception).
 */
export async function perceptionNode(state: AgentStateValues) {
  const model = new ChatAnthropic({
    modelName: ORCHESTRATION_CONFIG.PRIMARY_MODEL,
    temperature: 0,
  });

  const sceneGraph = state.scene_graph || [];
  const viewport = state.viewport || {};
  const visualSnapshot = state.visual_snapshot_url;

  const systemPrompt = `
    You are the Visual Perception Engine of DesignOS.
    Your task is to analyze the Canvas state to provide a "Spatial & Visual Brief".

    CONVTEXT:
    Scene Graph (JSON): ${JSON.stringify(sceneGraph)}
    Viewport: ${JSON.stringify(viewport)}

    INSTRUCTIONS:
    1. Summarize the layout density and component styles.
    2. Identify focus area visibility.
    3. If an image is provided, perform detailed visual analysis:
       - Check color contrast and harmony.
       - Verify alignment precision that JSON might miss.
       - Judge aesthetic "vibe" and professional polish.
    4. Detect spatial bugs (overlaps, cropping).
  `;

  // Multimodal Content Construction
  const content: any[] = [
    { type: "text", text: "Perceive the current workspace state and provide a brief for the Architect." }
  ];

  if (visualSnapshot) {
    content.push({
      type: "image_url",
      image_url: { url: visualSnapshot }
    });
  }

  const humanMessage = visualSnapshot 
    ? JSON.stringify([content, { type: "image_url", image_url: { url: visualSnapshot } }])
    : JSON.stringify(content);
    
  const response = await model.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(humanMessage)
  ] as any) as any;

  return {
    messages: [{ type: "human", content: `[PERCEPTION BRIEF]: ${response.content}` }],
  };
}
