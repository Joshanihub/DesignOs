import { 
  AIProviderAdapter, 
  ProviderType, 
  AIRequest, 
  AIResponse, 
  ProviderConfig, 
  ProviderError,
  TokenUsage
} from '@/types/ai-provider';

export abstract class BaseAIProviderAdapter implements AIProviderAdapter {
  abstract type: ProviderType;
  protected config: ProviderConfig = {
    timeout: 30000,
    retryAttempts: 3,
    retryDelay: 1000,
    circuitBreakerThreshold: 5,
    rateLimits: {
      requestsPerMinute: 60,
      tokensPerMinute: 60000
    }
  };
  protected apiKey: string = '';

  async initialize(config: ProviderConfig, apiKey: string): Promise<void> {
    this.config = { ...this.getDefaultConfig(), ...config };
    this.apiKey = apiKey;
    await this.validateKey(apiKey);
  }

  abstract generate(request: AIRequest): Promise<AIResponse>;
  abstract generateStream(request: AIRequest): Promise<ReadableStream>;
  abstract validateKey(apiKey: string): Promise<boolean>;
  abstract estimateCost(model: string, tokens: number): number;

  parseError(error: any): ProviderError {
    const message = error.message || error.toString();
    
    // Common error parsing logic
    if (message.includes('rate limit') || message.includes('too many requests')) {
      return {
        type: 'rate_limit',
        name: 'Rate Limit',
        message: 'Rate limit exceeded',
        retryable: true,
        fallbackRecommended: true
      };
    }
    
    if (message.includes('quota') || message.includes('limit')) {
      return {
        type: 'quota_exceeded',
        name: 'Quota Exceeded',
        message: 'API quota exceeded',
        retryable: false,
        fallbackRecommended: true
      };
    }
    
    if (message.includes('credit') || message.includes('balance')) {
      return {
        type: 'insufficient_credits',
        name: 'Insufficient Credits',
        message: 'Insufficient credits',
        retryable: false,
        fallbackRecommended: true
      };
    }
    
    if (message.includes('invalid') || message.includes('unauthorized')) {
      return {
        type: 'invalid_key',
        name: 'Invalid API Key',
        message: 'Invalid API key',
        retryable: false,
        fallbackRecommended: true
      };
    }
    
    if (message.includes('timeout') || message.includes('timed out')) {
      return {
        type: 'timeout',
        name: 'Timeout',
        message: 'Request timeout',
        retryable: true,
        fallbackRecommended: true
      };
    }
    
    if (message.includes('network') || message.includes('connection')) {
      return {
        type: 'network_error',
        name: 'Network Error',
        message: 'Network error',
        retryable: true,
        fallbackRecommended: true
      };
    }

    return {
      type: 'unknown_error',
      name: 'Unknown Error',
      message: message || 'Unknown error occurred',
      retryable: true,
      fallbackRecommended: false
    };
  }

  protected getDefaultConfig(): ProviderConfig {
    return {
      timeout: 30000,
      retryAttempts: 3,
      retryDelay: 1000,
      circuitBreakerThreshold: 5,
      rateLimits: {
        requestsPerMinute: 60,
        tokensPerMinute: 10000
      }
    };
  }

  protected parseUsage(usage: any): TokenUsage {
    return {
      promptTokens: usage.prompt_tokens || 0,
      completionTokens: usage.completion_tokens || 0,
      totalTokens: usage.total_tokens || 0
    };
  }

  protected async makeRequest(url: string, options: RequestInit): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        }
      });

      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }
}
