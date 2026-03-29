import { BaseAIProviderAdapter } from './base-adapter';
import { 
  AIProviderAdapter, 
  AIRequest, 
  AIResponse, 
  ProviderType, 
  ErrorType,
  ProviderConfig
} from '@/types/ai-provider';
import { ProviderError } from '@/lib/ai/provider-error';
import OpenAI from 'openai';

export class OpenAIAdapter extends BaseAIProviderAdapter {
  type: ProviderType = 'openai';
  private client: OpenAI | null = null;

  protected getDefaultConfig(): ProviderConfig {
    return {
      ...super.getDefaultConfig(),
      baseUrl: 'https://api.openai.com/v1',
      rateLimits: {
        requestsPerMinute: 3500,
        tokensPerMinute: 90000
      }
    };
  }

  async initialize(config: ProviderConfig, apiKey: string): Promise<void> {
    await super.initialize(config, apiKey);
    
    this.client = new OpenAI({
      apiKey,
      baseURL: config.baseUrl,
      timeout: config.timeout
    });
  }

  async validateKey(apiKey: string): Promise<boolean> {
    try {
      const testClient = new OpenAI({ apiKey });
      await testClient.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: 'test' }],
        max_tokens: 1
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  async generate(request: AIRequest): Promise<AIResponse> {
    if (!this.client) {
      throw new ProviderError('invalid_key', 'Adapter not initialized', 'NOT_INITIALIZED', false, true);
    }

    try {
      const response = await this.client.chat.completions.create({
        model: request.model,
        messages: this.convertMessages(request.messages),
        max_tokens: request.maxTokens || 1000,
        temperature: request.temperature,
        stream: false,
        tools: request.tools?.map(tool => ({
          type: 'function',
          function: {
            name: tool.name,
            description: tool.description,
            parameters: tool.parameters
          }
        })),
        response_format: this.getResponseFormat(request.responseFormat)
      });

      const choice = response.choices[0];
      if (!choice) {
        throw new ProviderError('malformed_response', 'No choices returned', 'NO_CHOICES', false, false);
      }

      return {
        id: response.id,
        provider: this.type,
        model: response.model,
        content: choice.message.content || '',
        usage: this.parseUsage(response.usage),
        finishReason: this.mapFinishReason(choice.finish_reason) as any,
        tool_calls: choice.message.tool_calls?.map(call => ({
          id: call.id,
          type: call.type,
          function: {
            name: (call as any).function?.name || '',
            arguments: (call as any).function?.arguments || ''
          }
        })) || []
      };
    } catch (error) {
      throw this.parseError(error);
    }
  }

  async generateStream(request: AIRequest): Promise<ReadableStream> {
    if (!this.client) {
      throw new ProviderError('invalid_key', 'Adapter not initialized', 'NOT_INITIALIZED', false, true);
    }

    try {
      const stream = await this.client.chat.completions.create({
        model: request.model,
        messages: this.convertMessages(request.messages),
        max_tokens: request.maxTokens || 1000,
        temperature: request.temperature,
        stream: true,
        tools: request.tools?.map(tool => ({
          type: 'function',
          function: {
            name: tool.name,
            description: tool.description,
            parameters: tool.parameters
          }
        }))
      });

      return new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of stream) {
              const delta = chunk.choices[0]?.delta;
              if (delta?.content) {
                controller.enqueue(
                  new TextEncoder().encode(
                    JSON.stringify({
                      type: 'content',
                      content: delta.content
                    }) + '\n'
                  )
                );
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
      'gpt-3.5-turbo': { input: 0.0005, output: 0.0015 },
      'gpt-3.5-turbo-16k': { input: 0.003, output: 0.004 },
      'gpt-4': { input: 0.03, output: 0.06 },
      'gpt-4-32k': { input: 0.06, output: 0.12 },
      'gpt-4-turbo': { input: 0.01, output: 0.03 },
      'gpt-4-turbo-preview': { input: 0.01, output: 0.03 },
      'gpt-4o': { input: 0.005, output: 0.015 },
      'gpt-4o-mini': { input: 0.00015, output: 0.0006 }
    };

    const modelPricing = pricing[model as keyof typeof pricing];
    if (!modelPricing) return 0;

    // Assume 70% input, 30% output for estimation
    const inputTokens = Math.floor(tokens * 0.7);
    const outputTokens = Math.floor(tokens * 0.3);

    return (inputTokens * modelPricing.input + outputTokens * modelPricing.output) / 1000;
  }

  private convertMessages(messages: AIRequest['messages']): OpenAI.Chat.Completions.ChatCompletionMessageParam[] {
    return messages.map(msg => {
      if (Array.isArray(msg.content)) {
        return {
          role: msg.role as 'user' | 'assistant' | 'system',
          content: msg.content.map(item => {
            if (item.type === 'text') {
              return { type: 'text', text: item.text };
            }
            return {
              type: 'image_url',
              image_url: { url: item.image_url!.url }
            };
          })
        };
      }
      return {
        role: msg.role as 'user' | 'assistant' | 'system',
        content: msg.content
      };
    }) as any;
  }

  private getResponseFormat(format?: string): any {
    if (format === 'json') {
      return { type: 'json_object' };
    }
    return undefined;
  }

  private mapFinishReason(reason: string | null): string | undefined {
    const mapping = {
      'stop': 'stop',
      'length': 'length',
      'tool_calls': 'tool_calls',
      'content_filter': 'content_filter'
    };
    return mapping[reason as keyof typeof mapping];
  }

  parseError(error: any): ProviderError {
    const message = error.message || error.toString();
    
    // OpenAI-specific error parsing
    if (error.status === 401) {
      return {
        type: 'invalid_key',
        name: 'Invalid API Key',
        message: 'Invalid OpenAI API key',
        retryable: false,
        fallbackRecommended: true
      };
    }
    
    if (error.status === 429) {
      return {
        type: 'rate_limit',
        name: 'Rate Limit',
        message: 'OpenAI rate limit exceeded',
        retryable: true,
        fallbackRecommended: true
      };
    }
    
    if (error.status === 402) {
      return {
        type: 'insufficient_credits',
        name: 'Insufficient Credits',
        message: 'Insufficient OpenAI credits',
        retryable: false,
        fallbackRecommended: true
      };
    }
    
    if (error.status === 400) {
      return {
        type: 'malformed_response',
        name: 'Malformed Response',
        message: 'Malformed OpenAI response',
        retryable: false,
        fallbackRecommended: false
      };
    }
    
    if (error.status === 500) {
      return {
        type: 'provider_outage',
        name: 'Provider Outage',
        message: 'OpenAI provider outage',
        retryable: true,
        fallbackRecommended: true
      };
    }
    
    // Fall back to base parser
    return super.parseError(error);
  }
}
