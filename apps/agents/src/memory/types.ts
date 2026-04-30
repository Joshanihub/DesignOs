/**
 * DesignOS Hierarchical Memory Types
 * 
 * Defines the interfaces for the 4-tier cognitive memory system.
 */

export enum MemoryTier {
  CORE = 'core',           // Tier 1: Ephemeral high-velocity context (LRU)
  RECALL = 'recall',       // Tier 2: Semantic long-term memory (Vector)
  ARCHIVAL = 'archival',   // Tier 3: Structured state persistence (JSON KV)
  REASONING = 'reasoning'  // Tier 4: Chain-of-thought trace logs (Append-only)
}

export interface MemoryEntry {
  id: string;
  userId: string;
  createdAt: Date;
}

/**
 * Tier 1: Core Memory Interface
 * Stores active task context, current focus, and recent history.
 */
export interface CoreMemoryEntry extends MemoryEntry {
  sessionId: string;
  content: any; // Flexible context data
  expiresAt: Date;
}

/**
 * Tier 2: Recall Memory Interface (Vector)
 * Used for semantic search across past experiences.
 */
export interface RecallMemoryEntry extends MemoryEntry {
  content: string;
  embedding?: number[]; // 1536 dims for text-embedding-3-small
  metadata?: Record<string, any>;
}

/**
 * Tier 3: Archival Memory Interface (Structured)
 * Stores semi-permanent state like preferences, patterns, and style DNA.
 */
export interface ArchivalMemoryEntry extends MemoryEntry {
  key: string;
  value: any;
  updatedAt: Date;
}

/**
 * Tier 4: Reasoning Memory Interface (Trace)
 * Stores the "why" behind agent actions for review and self-improvement.
 */
export interface ReasoningMemoryEntry extends MemoryEntry {
  sessionId: string;
  step: string;
  reasoning: string;
  outcome?: string;
  metadata?: Record<string, any>;
}

/**
 * Unified Memory Tier Manager Interface
 */
export interface IMemoryTier {
  tier: MemoryTier;
  get(userId: string, keyOrQuery: string): Promise<any>;
  set(userId: string, data: any): Promise<void>;
  clear?(userId: string): Promise<void>;
}

/**
 * Search options for Recall Memory
 */
export interface MemorySearchOptions {
  limit?: number;
  threshold?: number;
  filter?: Record<string, any>;
}

/**
 * Legacy Support Types (For backward compatibility with existing agent system)
 */

export interface DesignToken {
  name: string;
  value: string;
  type: 'color' | 'font' | 'spacing' | 'radius' | 'shadow';
  category?: string;
}

export interface StyleDNA {
  version: string;
  projectName: string;
  tokens: DesignToken[];
  rules: {
    enforceStrictly: boolean;
    primaryColor: string;
    secondaryColor: string;
    fontDisplay: string;
    fontUI: string;
    borderRadius: string;
    motionIntensity: 'subtle' | 'moderate' | 'dramatic';
  };
}

export interface UserPreferences {
  styles: string[];
  industries: string[];
  frameworks: string[];
  color_schemes: string[];
  fonts: string[];
  design_complexity: 'simple' | 'moderate' | 'complex';
  animation_preference: 'minimal' | 'moderate' | 'rich';
  accessibility_level: 'basic' | 'enhanced' | 'comprehensive';
  performance_priority: 'speed' | 'quality' | 'balanced';
  style_dna?: StyleDNA;
}

export interface UserHistory {
  requests: HistoryEntry[];
  feedback: FeedbackEntry[];
  corrections: CorrectionEntry[];
  successful_chains: any[];
  failed_requests: any[];
  skill_usage: any[];
}

export interface HistoryEntry {
  id: string;
  request: string;
  timestamp: Date;
  session_id: string;
  execution_time: number;
  success: boolean;
  result_summary: string;
  skills_used: string[];
  quality_score?: number;
  user_rating?: number;
}

export interface FeedbackEntry {
  id: string;
  request_id: string;
  rating: number; // 1-5
  comments: string;
  timestamp: Date;
  category: 'overall' | 'design_quality' | 'functionality' | 'performance' | 'usability';
  specific_issues?: string[];
  positive_aspects?: string[];
}

export interface CorrectionEntry {
  id: string;
  request_id: string;
  issue: string;
  solution: string;
  timestamp: Date;
  auto_applied: boolean;
  correction_type: 'design' | 'code' | 'accessibility' | 'performance' | 'functionality';
  user_confirmed?: boolean;
}

export interface LearnedPattern {
  id: string;
  pattern_type: 'preference' | 'workflow' | 'correlation' | 'avoidance';
  pattern: string;
  confidence: number; // 0-1
  frequency: number;
  last_applied: Date;
  success_rate: number;
  context: Record<string, any>;
}

export interface ChainExecution {
  id: string;
  chainId: string;
  results: any;
  timestamp: Date;
}

export interface FailedRequest {
  id: string;
  request: string;
  error: string;
  timestamp: Date;
}

export interface SkillUsageStats {
  skillId: string;
  usageCount: number;
  successRate: number;
  lastUsed: Date;
}

export interface UserMemory {
  user_id: string;
  preferences: UserPreferences;
  history: UserHistory;
  context: Record<string, any>;
  learned_patterns: LearnedPattern[];
  last_updated: Date;
  session_count: number;
  total_interactions: number;
}
