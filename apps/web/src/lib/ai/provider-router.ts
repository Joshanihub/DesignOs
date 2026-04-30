import { 
  AIRequest, 
  AIResponse, 
  ProviderType, 
  ErrorType,
  FailoverPolicy,
  CircuitBreakerState,
  SelectionContext,
  ProviderHealthStatus,
  AIProviderAdapter,
  ProviderConfig
} from '@/types/ai-provider';
import { prisma as db } from '@/lib/prisma';
import { ProviderError } from '@/lib/ai/provider-error';

export class AIProviderRouter {
  private adapters = new Map<ProviderType, AIProviderAdapter>();
  private circuitBreakers = new Map<string, CircuitBreakerState>();
  private healthCache = new Map<string, ProviderHealthStatus>();
  private policy: FailoverPolicy;

  constructor(policy: FailoverPolicy) {
    this.policy = policy;
    this.initializeAdapters();
  }

  private async initializeAdapters() {
    // Initialize provider adapters
    const { AnthropicAdapter } = await import('./adapters/anthropic-adapter');
    const { OpenAIAdapter } = await import('./adapters/openai-adapter');
    const { GoogleAdapter } = await import('./adapters/google-adapter');

    this.adapters.set('anthropic', new AnthropicAdapter());
    this.adapters.set('openai', new OpenAIAdapter());
    this.adapters.set('google', new GoogleAdapter());
  }

  async routeRequest(request: AIRequest, context: SelectionContext): Promise<AIResponse> {
    const requestId = request.id;
    let lastError: ProviderError | null = null;
    let attempts = 0;

    // Get ordered list of providers to try
    const providers = await this.getProviderSelection(context);

    for (const providerConfig of providers) {
      if (attempts >= this.policy.maxRetries) break;

      // Check circuit breaker
      if (this.isCircuitBreakerOpen(providerConfig.id)) {
        continue;
      }

      try {
        // Get available keys for this provider
        const keys = await this.getProviderKeys(providerConfig.id);
        if (keys.length === 0) {
          continue;
        }

        // Try each key for this provider
        for (const key of keys) {
          try {
            const adapter = this.adapters.get(providerConfig.type);
            if (!adapter) {
              throw new Error(`No adapter found for provider: ${providerConfig.type}`);
            }

            // Initialize adapter with key
            await adapter.initialize(providerConfig.config, key.encryptedKey);

            // Make the request
            const response = request.stream 
              ? await this.handleStreamRequest(adapter, request, requestId)
              : await adapter.generate(request);

            // Success! Update health and return response
            await this.recordSuccess(providerConfig.id, key.id, requestId);
            return response;

          } catch (error) {
            lastError = this.parseError(error);
            attempts++;

            // Record failure
            await this.recordFailure(providerConfig.id, key.id, requestId, lastError);

            // Check if we should retry this provider
            if (this.shouldRetryProvider(lastError, attempts)) {
              await this.delay(this.policy.retryDelay * Math.pow(2, attempts - 1)); // Exponential backoff
              continue;
            }

            // Check if we should fail over to next provider
            if (this.shouldFailOver(lastError)) {
              break;
            }

            // Re-throw non-retryable errors
            throw lastError;
          }
        }

      } catch (error) {
        lastError = this.parseError(error);
        
        // Update circuit breaker
        this.updateCircuitBreaker(providerConfig.id, false);
        
        // Continue to next provider
        continue;
      }
    }

    // All providers failed, try user keys as fallback
    if (this.policy.fallbackToUserKeys && request.userId) {
      return await this.tryUserKeyFallback(request, context, lastError);
    }

    // No providers available
    throw lastError || new ProviderError(
      'unknown_error',
      'All AI providers are unavailable',
      'ALL_PROVIDERS_FAILED',
      false,
      true
    );
  }

  private async getProviderSelection(context: SelectionContext): Promise<Array<{
    id: string;
    type: ProviderType;
    config: any;
    priority: number;
  }>> {
    // Query database for active providers
    const providers = await (db as any).aIProvider.findMany({
      where: { isActive: true },
      orderBy: { priority: 'asc' },
      include: {
        keys: {
          where: { isActive: true },
          orderBy: { tier: 'asc' }
        }
      }
    });

    // Filter by provider type and availability
    return providers
      .filter((provider: any) => {
        const adapter = this.adapters.get(provider.type);
        if (!adapter) return false;

        // Check circuit breaker
        const circuitState = this.circuitBreakers.get(provider.id);
        if (circuitState?.isOpen) return false;

        return true; // Simplified for now
      })
      .map((provider: any) => ({
        id: provider.id,
        type: provider.type,
        config: provider.config,
        priority: provider.priority
      }));
  }

  private isProviderSuitable(provider: any, context: SelectionContext): boolean {
    // Check if provider supports required features
    const models = provider.models as any;
    
    for (const [modelId, modelConfig] of Object.entries(models)) {
      const config = modelConfig as any;
      
      // Check streaming support
      if (context.requiresStreaming && !config.supportsStreaming) {
        continue;
      }
      
      // Check tools support
      if (context.requiresTools && !config.supportsTools) {
        continue;
      }
      
      // Check structured output support
      if (context.requiresStructuredOutput && !config.supportsStructuredOutput) {
        continue;
      }
      
      // Found a suitable model
      return true;
    }
    
    return false;
  }

  private async getProviderKeys(providerId: string): Promise<Array<{
    id: string;
    encryptedKey: string;
    tier: string;
  }>> {
    const keys = await (db as any).aIProviderKey.findMany({
      where: { 
        providerId,
        isActive: true 
      },
      orderBy: { tier: 'asc' }
    });

    return keys.map((key: any) => ({
      id: key.id,
      encryptedKey: key.encryptedKey,
      tier: key.tier
    }));
  }

  private async tryUserKeyFallback(
    request: AIRequest, 
    context: SelectionContext, 
    lastError: ProviderError | null
  ): Promise<AIResponse> {
    if (!request.userId) {
      throw lastError || new ProviderError(
        'unknown_error',
        'No user keys available and no user ID provided',
        'NO_FALLBACK_AVAILABLE',
        false,
        true
      );
    }

    // Get user's API keys
    const userKeys = await (db as any).userAPIKey.findMany({
      where: { 
        user_id: request.userId,
        isActive: true 
      }
    });

    if (userKeys.length === 0) {
      throw new ProviderError(
        'no_user_keys',
        'All app providers failed and no user keys available',
        'NO_USER_KEYS',
        false,
        true
      );
    }

    // Try each user key
    for (const userKey of userKeys) {
      try {
        const adapter = this.adapters.get(userKey.providerType);
        if (!adapter) continue;

        await adapter.initialize({
  timeout: 30000,
  retryAttempts: 3,
  retryDelay: 1000,
  circuitBreakerThreshold: 5,
  rateLimits: {
    requestsPerMinute: 60,
    tokensPerMinute: 40000
  }
}, userKey.encryptedKey);
        const response = request.stream 
          ? await this.handleStreamRequest(adapter, request, request.id)
          : await adapter.generate(request);

        // Record successful fallback
        await this.recordFallbackSuccess(request.userId, userKey.id, request.id);
        return response;

      } catch (error) {
        const errorObj = this.parseError(error);
        await this.recordUserKeyFailure(userKey.id, request.id, errorObj);
        continue;
      }
    }

    // All user keys failed too
    throw new ProviderError(
      'all_keys_failed',
      'All providers and user keys failed',
      'COMPLETE_FAILURE',
      false,
      true
    );
  }

  private parseError(error: any): ProviderError {
    if (error instanceof ProviderError) {
      return error;
    }

    // Parse common error patterns
    const message = error.message || error.toString();
    
    if (message.includes('rate limit') || message.includes('too many requests')) {
      return new ProviderError(
        'rate_limit',
        'Rate limit exceeded',
        'RATE_LIMIT',
        true,
        true
      );
    }
    
    if (message.includes('quota') || message.includes('limit')) {
      return new ProviderError(
        'quota_exceeded',
        'Quota exceeded',
        'QUOTA_EXCEEDED',
        false,
        true
      );
    }
    
    if (message.includes('credit') || message.includes('balance')) {
      return new ProviderError(
        'insufficient_credits',
        'Insufficient credits',
        'INSUFFICIENT_CREDITS',
        false,
        true
      );
    }
    
    if (message.includes('invalid') || message.includes('unauthorized')) {
      return new ProviderError(
        'invalid_key',
        'Invalid API key',
        'INVALID_KEY',
        false,
        true
      );
    }
    
    if (message.includes('timeout') || message.includes('timed out')) {
      return new ProviderError(
        'timeout',
        'Request timeout',
        'TIMEOUT',
        true,
        true
      );
    }
    
    if (message.includes('network') || message.includes('connection')) {
      return new ProviderError(
        'network_error',
        'Network error',
        'NETWORK_ERROR',
        true,
        true
      );
    }

    return new ProviderError(
      'unknown_error',
      message,
      'UNKNOWN',
      true,
      false
    );
  }

  private shouldRetryProvider(error: ProviderError, attempts: number): boolean {
    if (!error.retryable || attempts >= this.policy.maxRetries) {
      return false;
    }
    
    // Don't retry certain error types
    const nonRetryableTypes: ErrorType[] = [
      'invalid_key',
      'insufficient_credits',
      'quota_exceeded'
    ];
    
    return !nonRetryableTypes.includes(error.type);
  }

  private shouldFailOver(error: ProviderError): boolean {
    return error.fallbackRecommended;
  }

  private isCircuitBreakerOpen(providerId: string): boolean {
    const breaker = this.circuitBreakers.get(providerId);
    if (!breaker) return false;

    if (breaker.isOpen) {
      const now = new Date();
      if (breaker.nextAttemptTime && now > breaker.nextAttemptTime) {
        // Reset circuit breaker
        this.circuitBreakers.delete(providerId);
        return false;
      }
      return true;
    }

    return false;
  }

  private updateCircuitBreaker(providerId: string, success: boolean): void {
    const breaker = this.circuitBreakers.get(providerId) || {
      isOpen: false,
      failureCount: 0
    };

    if (success) {
      // Reset on success
      breaker.failureCount = 0;
      breaker.isOpen = false;
    } else {
      breaker.failureCount++;
      
      if (breaker.failureCount >= this.policy.circuitBreakerThreshold) {
        breaker.isOpen = true;
        breaker.lastFailureTime = new Date();
        // Open for 5 minutes
        breaker.nextAttemptTime = new Date(Date.now() + 5 * 60 * 1000);
      }
    }

    this.circuitBreakers.set(providerId, breaker);
  }

  private async handleStreamRequest(
    adapter: AIProviderAdapter, 
    request: AIRequest, 
    requestId: string
  ): Promise<AIResponse> {
    const stream = await adapter.generateStream(request);
    
    // Convert stream to response for now
    // In a real implementation, you'd handle the stream properly
    const reader = stream.getReader();
    const decoder = new TextDecoder();
    let content = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        content += chunk;
      }
    } finally {
      reader.releaseLock();
    }

    return {
      id: requestId,
      provider: request.provider,
      model: request.model,
      content,
      metadata: { streamed: true }
    };
  }

  private async recordSuccess(providerId: string, keyId: string, requestId: string): Promise<void> {
    // Update circuit breaker
    this.updateCircuitBreaker(providerId, true);
    
    // Log success
    await (db as any).requestLog.create({
      data: {
        providerId,
        keyId,
        keyType: 'app_managed',
        requestId,
        model: '', // Will be filled by actual implementation
        status: 'success',
        metadata: { timestamp: new Date() }
      }
    });
  }

  private async recordFailure(
    providerId: string, 
    keyId: string, 
    requestId: string, 
    error: ProviderError
  ): Promise<void> {
    // Update circuit breaker
    this.updateCircuitBreaker(providerId, false);
    
    // Log failure
    await (db as any).requestLog.create({
      data: {
        providerId,
        keyId,
        keyType: 'app_managed',
        requestId,
        model: '',
        status: 'failed',
        errorType: error.type,
        errorMessage: error.message,
        metadata: { 
          errorCode: error.code,
          retryable: error.retryable,
          timestamp: new Date()
        }
      }
    });
  }

  private async recordFallbackSuccess(user_id: string, userKeyId: string, requestId: string): Promise<void> {
    await (db as any).requestLog.create({
      data: {
        user_id,
        providerId: 'user_fallback',
        keyId: userKeyId,
        keyType: 'user_owned',
        requestId,
        model: '',
        status: 'fallback',
        metadata: { 
          fallbackReason: 'app_providers_failed',
          timestamp: new Date()
        }
      }
    });
  }

  private async recordUserKeyFailure(userKeyId: string, requestId: string, error: ProviderError): Promise<void> {
    await (db as any).requestLog.create({
      data: {
        providerId: 'user_fallback',
        keyId: userKeyId,
        keyType: 'user_owned',
        requestId,
        model: '',
        status: 'failed',
        errorType: error.type,
        errorMessage: error.message,
        metadata: { 
          errorCode: error.code,
          timestamp: new Date()
        }
      }
    });
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Health checking
  async checkProviderHealth(providerId: string): Promise<ProviderHealthStatus> {
    const cached = this.healthCache.get(providerId);
    if (cached && cached.lastFailure && Date.now() - cached.lastFailure.getTime() < 60000) {
      return cached;
    }

    // Implementation would actually test the provider
    const status: ProviderHealthStatus = {
      status: 'healthy',
      consecutiveFailures: 0,
      averageResponseTime: 200,
      errorRate: 0
    };

    this.healthCache.set(providerId, status);
    return status;
  }

  async getProviderStatus(): Promise<ProviderHealthStatus[]> {
    const providers = await (db as any).aIProvider.findMany({
      where: { isActive: true },
      select: { id: true }
    });

    const statuses = await Promise.all(
      providers.map((p: any) => this.checkProviderHealth(p.id))
    );

    return statuses;
  }
}
