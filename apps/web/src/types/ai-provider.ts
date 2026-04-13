// Core AI Provider System Types

import { ProviderError } from '@/lib/ai/provider-error';

// Re-export ProviderError for convenience
export { ProviderError };

export type ErrorType = 
  | 'rate_limit'
  | 'quota_exceeded' 
  | 'insufficient_credits'
  | 'invalid_key'
  | 'network_error'
  | 'timeout'
  | 'provider_outage'
  | 'malformed_response'
  | 'unknown_error'
  | 'no_user_keys'
  | 'all_keys_failed'
  | 'validation_error'
  | 'server_error';

export interface AIProvider {
  id: string;
  name: string;
  type: ProviderType;
  isActive: boolean;
  priority: number;
  models: ProviderModels;
  config: ProviderConfig;
  healthStatus: ProviderHealthStatus;
  lastHealthCheck?: Date;
  createdat: Date;
  updatedat: Date;
}

export type ProviderType = 'anthropic' | 'openai' | 'google' | 'cohere' | 'mistral' | 'custom';

export interface ProviderModels {
  [modelId: string]: {
    name: string;
    tier: ModelTier;
    maxTokens: number;
    supportsStreaming: boolean;
    supportsTools: boolean;
    supportsStructuredOutput: boolean;
    costPerToken: number;
    contextWindow: number;
  };
}

export type ModelTier = 'fast' | 'balanced' | 'quality' | 'structured' | 'tools' | 'long_context';

export interface ProviderConfig {
  baseUrl?: string;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
  circuitBreakerThreshold: number;
  rateLimits: {
    requestsPerMinute: number;
    tokensPerMinute: number;
  };
}

export interface ProviderHealthStatus {
  status: 'healthy' | 'degraded' | 'failed';
  lastSuccess?: Date;
  lastFailure?: Date;
  consecutiveFailures: number;
  averageResponseTime: number;
  errorRate: number;
}

export interface AIProviderKey {
  id: string;
  providerId: string;
  name: string;
  keyHash: string;
  encryptedKey: string;
  isActive: boolean;
  tier: KeyTier;
  limits?: ProviderLimits;
  metadata?: Record<string, any>;
  createdat: Date;
  updatedat: Date;
}

export type KeyTier = 'primary' | 'secondary' | 'fallback';

export interface ProviderLimits {
  requestsPerDay?: number;
  tokensPerDay?: number;
  costPerDay?: number;
  hardLimit?: boolean;
}

export interface UserAPIKey {
  id: string;
  user_id: string;
  providerId: string;
  providerType: ProviderType;
  name: string;
  keyHash: string;
  encryptedKey: string;
  isActive: boolean;
  permissions?: KeyPermissions;
  metadata?: Record<string, any>;
  createdat: Date;
  updatedat: Date;
  lastUsedAt?: Date;
}

export interface KeyPermissions {
  canGenerate: boolean;
  canUseTools: boolean;
  maxTokensPerRequest?: number;
  allowedModels?: string[];
}

export interface AIRequest {
  id: string;
  userId?: string;
  provider: ProviderType;
  model: string;
  messages: AIMessage[];
  maxTokens?: number;
  temperature?: number;
  stream?: boolean;
  tools?: AITool[];
  responseFormat?: 'text' | 'json' | 'structured';
  metadata?: Record<string, any>;
}

export interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string | Array<{
    type: 'text' | 'image';
    text?: string;
    image_url?: { url: string };
  }>;
  tool_calls?: any[];
  tool_call_id?: string;
}

export interface AITool {
  name: string;
  description: string;
  parameters: Record<string, any>;
}

export interface AIResponse {
  id: string;
  provider: ProviderType;
  model: string;
  content: string;
  usage?: TokenUsage;
  finishReason?: 'stop' | 'length' | 'tool_calls' | 'content_filter';
  tool_calls?: any[];
  metadata?: Record<string, any>;
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface ProviderRouter {
  // Core routing logic
  routeRequest(request: AIRequest): Promise<AIResponse>;
  
  // Health and monitoring
  checkProviderHealth(providerId: string): Promise<ProviderHealthStatus>;
  getProviderStatus(): Promise<ProviderHealthStatus[]>;
  
  // Key management
  testKey(keyId: string): Promise<boolean>;
  rotateKey(keyId: string): Promise<void>;
}

export interface FailoverPolicy {
  maxRetries: number;
  retryDelay: number;
  exponentialBackoff: boolean;
  circuitBreakerThreshold: number;
  fallbackToUserKeys: boolean;
  preserveContext: boolean;
}

export interface RequestLog {
  id: string;
  userId?: string;
  providerId: string;
  keyId?: string;
  keyType: 'app_managed' | 'user_owned';
  requestId: string;
  model: string;
  tokensUsed?: number;
  responseTimeMs?: number;
  status: 'success' | 'failed' | 'fallback';
  errorType?: string;
  errorMessage?: string;
  metadata?: Record<string, any>;
  createdat: Date;
}

export interface UsageMetrics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  fallbackRequests: number;
  averageResponseTime: number;
  totalTokensUsed: number;
  totalCost: number;
  byProvider: Record<string, {
    requests: number;
    successRate: number;
    averageResponseTime: number;
    cost: number;
  }>;
  byModel: Record<string, {
    requests: number;
    tokensUsed: number;
    cost: number;
  }>;
}

export interface AuditEvent {
  id: string;
  userId?: string;
  action: AuditAction;
  resourceType: string;
  resourceId?: string;
  details: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  createdat: Date;
}

export type AuditAction = 
  | 'key_created'
  | 'key_updated'
  | 'key_deleted'
  | 'key_tested'
  | 'provider_switched'
  | 'fallback_triggered'
  | 'health_check_failed'
  | 'quota_exceeded'
  | 'rate_limited';

// Provider Adapter Interface
export interface AIProviderAdapter {
  type: ProviderType;
  initialize(config: ProviderConfig, apiKey: string): Promise<void>;
  generate(request: AIRequest): Promise<AIResponse>;
  generateStream(request: AIRequest): Promise<ReadableStream>;
  validateKey(apiKey: string): Promise<boolean>;
  estimateCost(model: string, tokens: number): number;
  parseError(error: any): ProviderError;
}

// Circuit Breaker State
export interface CircuitBreakerState {
  isOpen: boolean;
  failureCount: number;
  lastFailureTime?: Date;
  nextAttemptTime?: Date;
}

// Provider Selection Context
export interface SelectionContext {
  taskType: 'generation' | 'analysis' | 'tools' | 'structured';
  priority: 'speed' | 'cost' | 'quality';
  expectedTokens: number;
  requiresStreaming: boolean;
  requiresTools: boolean;
  requiresStructuredOutput: boolean;
  userTier: 'free' | 'pro' | 'enterprise';
}
