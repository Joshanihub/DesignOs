import { BaseAIProviderAdapter } from './base-adapter';
import { 
  AIProviderAdapter, 
  AIRequest, 
  AIResponse, 
  ProviderConfig,
  ProviderType, 
  ErrorType 
} from '@/types/ai-provider';
import { ProviderError } from '@/lib/ai/provider-error';

export class GoogleAdapter extends BaseAIProviderAdapter {
  type: ProviderType = 'google';

  protected getDefaultConfig(): ProviderConfig {
    return {
      ...super.getDefaultConfig(),
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      rateLimits: {
        requestsPerMinute: 60,
        tokensPerMinute: 32000
      }
    };
  }

  async validateKey(apiKey: string): Promise<boolean> {
    try {
      const response = await this.makeRequest(
        `${this.config.baseUrl}/models/gemini-pro:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'test' }] }]
          })
        }
      );
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  async generate(request: AIRequest): Promise<AIResponse> {
    try {
      const response = await this.makeRequest(
        `${this.config.baseUrl}/models/${request.model}:generateContent?key=${this.apiKey}`,
        {
          method: 'POST',
          body: JSON.stringify({
            contents: this.convertMessages(request.messages),
            generationConfig: {
              maxOutputTokens: request.maxTokens || 1000,
              temperature: request.temperature
            }
          })
        }
      );

      if (!response.ok) {
        throw await this.parseErrorResponse(response);
      }

      const data = await response.json();
      const candidate = data.candidates?.[0];
      
      if (!candidate) {
        throw new ProviderError('malformed_response', 'No candidates returned', 'NO_CANDIDATES', false, false);
      }

      return {
        id: `google-${Date.now()}`,
        provider: this.type,
        model: request.model,
        content: candidate.content?.parts?.[0]?.text || '',
        usage: this.parseUsage(data.usageMetadata),
        finishReason: this.mapFinishReason(candidate.finishReason) as any
      };
    } catch (error) {
      throw this.parseError(error);
    }
  }

  async generateStream(request: AIRequest): Promise<ReadableStream> {
    try {
      const response = await this.makeRequest(
        `${this.config.baseUrl}/models/${request.model}:streamGenerateContent?key=${this.apiKey}`,
        {
          method: 'POST',
          body: JSON.stringify({
            contents: this.convertMessages(request.messages),
            generationConfig: {
              maxOutputTokens: request.maxTokens || 1000,
              temperature: request.temperature
            }
          })
        }
      );

      if (!response.ok) {
        throw await this.parseErrorResponse(response);
      }

      return new ReadableStream({
        async start(controller) {
          try {
            const reader = response.body?.getReader();
            const decoder = new TextDecoder();
            
            if (!reader) {
              throw new ProviderError('network_error', 'No response body', 'NO_BODY', false, false);
            }

            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              
              const chunk = decoder.decode(value);
              const lines = chunk.split('\n');
              
              for (const line of lines) {
                if (line.startsWith('data: ')) {
                  try {
                    const data = JSON.parse(line.slice(6));
                    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (content) {
                      controller.enqueue(
                        new TextEncoder().encode(
                          JSON.stringify({
                            type: 'content',
                            content
                          }) + '\n'
                        )
                      );
                    }
                  } catch (e) {
                    // Ignore parsing errors
                  }
                }
              }
            }
            controller.close();
          } catch (error) {
            controller.error(error);
          }
        }
      });
    } catch (error) {
      throw this.parseError(error);
    }
  }

  estimateCost(model: string, tokens: number): number {
    const pricing = {
      'gemini-pro': { input: 0.0005, output: 0.0015 },
      'gemini-pro-vision': { input: 0.0025, output: 0.01 },
      'gemini-1.5-pro': { input: 0.0035, output: 0.0105 },
      'gemini-1.5-flash': { input: 0.000075, output: 0.00015 }
    };

    const modelPricing = pricing[model as keyof typeof pricing];
    if (!modelPricing) return 0;

    // Assume 70% input, 30% output for estimation
    const inputTokens = Math.floor(tokens * 0.7);
    const outputTokens = Math.floor(tokens * 0.3);

    return (inputTokens * modelPricing.input + outputTokens * modelPricing.output) / 1000;
  }

  private convertMessages(messages: AIRequest['messages']): any[] {
    return messages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: Array.isArray(msg.content) 
        ? msg.content.map(item => {
            if (item.type === 'text') {
              return { text: item.text! };
            }
            return {
              inline_data: {
                mime_type: 'image/jpeg',
                data: item.image_url!.url.split(',')[1]
              }
            };
          })
        : [{ text: msg.content }]
    }));
  }

  private mapFinishReason(reason: string | null): string | undefined {
    const mapping = {
      'STOP': 'stop',
      'MAX_TOKENS': 'length',
      'SAFETY': 'content_filter',
      'RECITATION': 'content_filter',
      'OTHER': 'stop'
    };
    return reason ? mapping[reason as keyof typeof mapping] : undefined;
  }

  private async parseErrorResponse(response: Response): Promise<ProviderError> {
    let message = 'Unknown error';
    try {
      const data = await response.json();
      message = data.error?.message || data.message || message;
    } catch (e) {
      message = response.statusText || message;
    }

    if (response.status === 400) {
      return {
        type: 'malformed_response',
        name: 'Malformed Response',
        message: 'Malformed Google response',
        retryable: false,
        fallbackRecommended: false
      };
    }
    
    if (response.status === 401 || response.status === 403) {
      return {
        type: 'invalid_key',
        name: 'Invalid API Key',
        message: 'Invalid Google API key',
        retryable: false,
        fallbackRecommended: true
      };
    }
    
    if (response.status === 429) {
      return {
        type: 'rate_limit',
        name: 'Rate Limit',
        message: 'Google rate limit exceeded',
        retryable: true,
        fallbackRecommended: true
      };
    }
    
    if (response.status === 429 && message.includes('quota')) {
      return {
        type: 'quota_exceeded',
        name: 'Quota Exceeded',
        message: 'Google quota exceeded',
        retryable: false,
        fallbackRecommended: true
      };
    }
    
    if (response.status >= 500) {
      return {
        type: 'provider_outage',
        name: 'Provider Outage',
        message: 'Google provider outage',
        retryable: true,
        fallbackRecommended: true
      };
    }

    return {
      type: 'unknown_error',
      name: 'Unknown Error',
      message: message || 'Unknown Google error occurred',
      retryable: true,
      fallbackRecommended: false
    };
  }

  parseError(error: any): ProviderError {
    if (error instanceof ProviderError) {
      return error;
    }

    const message = error.message || error.toString();
    
    if (message.includes('quota') || message.includes('billing')) {
      return {
        type: 'insufficient_credits',
        name: 'Insufficient Credits',
        message: 'Insufficient Google credits',
        retryable: false,
        fallbackRecommended: true
      };
    }
    
    // Fall back to base parser
    return super.parseError(error);
  }
}
