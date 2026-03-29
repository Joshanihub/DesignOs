/**
 * DesignOS Agent System - Main Entry Point
 * 
 * This file exports the complete DesignOS agent system with all components
 * integrated and ready for use.
 */

import { DesignOSAgent } from './core/agent';
import { agentTools } from './tools';
import { QualityScorer } from './quality/scorer';
import { SkillChainManager, COMMON_CHAINS } from './chaining/skill-chain-manager';
import { AgentMemoryManager } from './memory/memory-manager';
import { ProgressStreamManager } from './progress/progress-stream';
import { CustomSkillManager } from './skills/custom-skills';
import { exampleSkills } from './skills/example-skills';

// Re-export types for convenience
export type {
  AgentContext,
  AgentMessage,
  AgentStep,
  AgentSkill,
  AgentTool
} from './core/agent';

export type {
  CustomSkill,
  SkillDNA,
  BrandKit,
  CustomStep,
  SkillTemplate,
  SkillVariable
} from './skills/custom-skills';

export type {
  ProgressStream,
  ProgressMessage,
  ProgressUpdate,
  ProgressSubscription
} from './progress/progress-stream';

export type {
  UserMemory,
  UserPreferences,
  UserHistory,
  HistoryEntry,
  FeedbackEntry,
  CorrectionEntry,
  ChainExecution,
  FailedRequest,
  SkillUsageStats,
  LearnedPattern
} from './memory/memory-manager';

export type {
  SkillChain,
  ChainCondition,
  ContextPassingConfig,
  ErrorHandlingConfig,
  ChainExecution as ChainExecutionType,
  SkillTransition
} from './chaining/skill-chain-manager';

export type {
  QualityReport,
  QualityMetrics,
  QualityIssue,
  RetryRecommendation
} from './quality/scorer';

// Main export
export { default } from './index';
