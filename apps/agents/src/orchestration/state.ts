import { StateGraph } from '@langchain/langgraph';
import { BaseMessage } from "@langchain/core/messages";

/**
 * DesignOS Agent State
 * 
 * Defines the schema for the information shared between agent nodes.
 * We use MessagesAnnotation for standard chat history and custom fields 
 * for Task/Step tracking.
 */
export const AgentState = {
  channels: {
    messages: {
      value: (x: BaseMessage[], y: BaseMessage[]) => y,
      default: () => [],
    },
    task: {
      value: (left: string | undefined, right: string) => right ?? left,
      default: () => "",
    },
    task_id: {
      value: (left: string | undefined, right: string | undefined) => right ?? left,
      default: () => undefined,
    },
    current_step: {
      value: (left: string | undefined, right: string) => right ?? left,
      default: () => "planning",
    },
    steps_completed: {
      value: (left: string[] | undefined, right: string[]) => right ?? left,
      default: () => [],
    },
    design_context: {
      value: (left: any | undefined, right: any) => right ?? left,
      default: () => null,
    },
    next_agent: {
      value: (left: string | undefined, right: string) => right ?? left,
      default: () => "",
    },
    user_context: {
      value: (left: Record<string, any> | undefined, right: Record<string, any>) => right ?? left,
      default: () => ({}),
    },
    results: {
      value: (left: Record<string, any> | undefined, right: Record<string, any>) => right ?? left,
      default: () => ({}),
    },
    critic_feedback: {
      value: (left: string | undefined, right: string) => right ?? left,
      default: () => "",
    },
    scene_graph: {
      value: (left: any[] | undefined, right: any[]) => right ?? left,
      default: () => [],
    },
    viewport: {
      value: (left: Record<string, any> | undefined, right: Record<string, any>) => right ?? left,
      default: () => ({}),
    },
    visual_snapshot_url: {
      value: (left: string | undefined, right: string | undefined) => right ?? left,
      default: () => undefined,
    },
    iteration_count: {
      value: (left: number | undefined, right: number) => right ?? left,
      default: () => 0,
    },
    style_dna: {
      value: (left: any | undefined, right: any) => right ?? left,
      default: () => null,
    },
    thematic_brief: {
      value: (left: string | undefined, right: string) => right ?? left,
      default: () => "",
    },
  },
};

export type AgentStateValues = {
  messages: BaseMessage[];
  task: string;
  task_id?: string;
  current_step: string;
  steps_completed: string[];
  design_context: any;
  next_agent: string;
  user_context: Record<string, any>;
  results: Record<string, any>;
  critic_feedback: string;
  scene_graph: any[];
  viewport: Record<string, any>;
  visual_snapshot_url: string | undefined;
  iteration_count: number;
  style_dna: any;
  thematic_brief: string;
};
