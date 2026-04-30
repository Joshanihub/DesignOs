/**
 * DesignOS Orchestration Configuration
 * 
 * Centralized model and parameter management for the Multi-Agent System.
 * Allows for easy "modern world" upgrades to newer models (e.g. Claude 3.7).
 */

export const ORCHESTRATION_CONFIG = {
  // Primary Orchestrator (Supervisor/Planner/Critic)
  // High-intelligence models for decision making
  PRIMARY_MODEL: process.env.ORCHESTRATION_PRIMARY_MODEL || 'claude-3-5-sonnet-20241022',
  
  // Secondary Workers (Executor/Search)
  // Can be cheaper models for routine tasks
  WORKER_MODEL: process.env.ORCHESTRATION_WORKER_MODEL || 'claude-3-5-sonnet-20241022',
  
  // LLM Parameters
  TEMPERATURE: 0.1,
  MAX_TOKENS: 4096,
  
  // Graph Reliability
  MAX_RECURSIONS: 25, // Maximum steps in a single graph run
  
  // Postgres Checkpointer
  CHECKPOINT_STORAGE_TABLE: 'langgraph_checkpoints',
};

export default ORCHESTRATION_CONFIG;
