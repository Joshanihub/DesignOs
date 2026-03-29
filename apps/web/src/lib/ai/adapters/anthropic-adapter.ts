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
import Anthropic from '@anthropic-ai/sdk';

export class AnthropicAdapter extends BaseAIProviderAdapter {
  type: ProviderType = 'anthropic';
  private client: Anthropic | null = null;

  protected getDefaultConfig(): ProviderConfig {
    return {
      ...super.getDefaultConfig(),
      baseUrl: 'https://api.anthropic.com',
      rateLimits: {
        requestsPerMinute: 50,
        tokensPerMinute: 40000
      }
    };
  }

  async initialize(config: ProviderConfig, apiKey: string): Promise<void> {
    await super.initialize(config, apiKey);
    
    this.client = new Anthropic({
      apiKey,
      baseURL: config.baseUrl,
      timeout: config.timeout
    });
  }

  async validateKey(apiKey: string): Promise<boolean> {
    try {
      const testClient = new Anthropic({ apiKey });
      await testClient.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1,
        messages: [{ role: 'user', content: 'test' }]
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
      const response = await this.client.messages.create({
        model: request.model,
        max_tokens: request.maxTokens || 1000,
        messages: this.convertMessages(request.messages),
        temperature: request.temperature,
        stream: false,
        tools: request.tools?.map(tool => ({
        name: tool.name,
        description: tool.description,
        input_schema: {
          type: 'object',
          properties: tool.parameters.properties || {},
          required: tool.parameters.required || []
        } as any
      })),
      });

      return {
        id: response.id,
        provider: this.type,
        model: response.model,
        content: this.extractContent(response),
        usage: this.parseUsage(response.usage),
        finishReason: this.mapFinishReason(response.stop_reason),
        tool_calls: response.content
          .filter((item): item is any => item.type === 'tool_use')
          .map(item => ({
            id: item.id,
            type: item.type,
            function: {
              name: item.name,
              arguments: JSON.stringify(item.input)
            }
          }))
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
      const stream = await this.client.messages.create({
        model: request.model,
        max_tokens: request.maxTokens || 1000,
        messages: this.convertMessages(request.messages),
        temperature: request.temperature,
        stream: true,
        tools: request.tools?.map(tool => ({
          name: tool.name,
          description: tool.description,
          input_schema: {
            type: 'object',
            properties: tool.parameters.properties || {},
            required: tool.parameters.required || []
          }
        } as any))
      });

      return new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of stream) {
              if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
                controller.enqueue(
                  new TextEncoder().encode(
                    JSON.stringify({
                      type: 'content',
                      content: chunk.delta.text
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
      'claude-3-haiku-20240307': { input: 0.00025, output: 0.00125 },
      'claude-3-sonnet-20240229': { input: 0.003, output: 0.015 },
      'claude-3-opus-20240229': { input: 0.015, output: 0.075 },
      'claude-3-5-sonnet-20241022': { input: 0.003, output: 0.015 }
    };

    const modelPricing = pricing[model as keyof typeof pricing];
    if (!modelPricing) return 0;

    // Assume 70% input, 30% output for estimation
    const inputTokens = Math.floor(tokens * 0.7);
    const outputTokens = Math.floor(tokens * 0.3);

    return (inputTokens * modelPricing.input + outputTokens * modelPricing.output) / 1000;
  }

  private convertMessages(messages: AIRequest['messages']): Anthropic.Messages.MessageParam[] {
    return messages.map(msg => {
      const content = Array.isArray(msg.content) 
        ? msg.content.map(item => {
            if (item.type === 'text') {
              return { type: 'text', text: item.text! } as Anthropic.Messages.TextBlockParam;
            }
            return {
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/jpeg',
                data: item.image_url!.url.split(',')[1]
              }
            } as Anthropic.Messages.ImageBlockParam;
          })
        : [{ type: 'text', text: msg.content } as Anthropic.Messages.TextBlockParam];
      
      return {
        role: msg.role === 'system' ? 'user' : msg.role as 'user' | 'assistant',
        content
      };
    });
  }

  private extractContent(response: any): string {
    return response.content
      .filter((item: any) => item.type === 'text')
      .map((item: any) => item.text)
      .join('');
  }

  private getResponseFormat(format?: string): any {
    if (format === 'json') {
      return { type: 'json_object' };
    }
    return undefined;
  }

  private mapFinishReason(reason: string | null): 'stop' | 'length' | 'tool_calls' | 'content_filter' | undefined {
    const mapping: Record<string, 'stop' | 'length' | 'tool_calls' | 'content_filter'> = {
      'end_turn': 'stop',
      'max_tokens': 'length',
      'stop_sequence': 'stop',
      'tool_use': 'tool_calls'
    };
    return reason ? mapping[reason] : undefined;
  }

  parseError(error: any): ProviderError {
    const message = error.message || error.toString();
    
    // Anthropic-specific error parsing
    if (error.status === 401) {
      return {
        type: 'invalid_key',
        name: 'Invalid API Key',
        message: 'Invalid Anthropic API key',
        retryable: false,
        fallbackRecommended: true
      };
    }
    
    if (error.status === 429) {
      return {
        type: 'rate_limit',
        name: 'Rate Limit',
        message: 'Anthropic rate limit exceeded',
        retryable: true,
        fallbackRecommended: true
      };
    }
    
    if (error.status === 402) {
      return {
        type: 'insufficient_credits',
        name: 'Insufficient Credits',
        message: 'Insufficient Anthropic credits',
        retryable: false,
        fallbackRecommended: true
      };
    }
    
    if (error.status === 400) {
      return {
        type: 'malformed_response',
        name: 'Malformed Response',
        message: 'Malformed Anthropic response',
        retryable: false,
        fallbackRecommended: false
      };
    }
    
    if (error.status === 500) {
      return {
        type: 'provider_outage',
        name: 'Provider Outage',
        message: 'Anthropic provider outage',
        retryable: true,
        fallbackRecommended: true
      };
    }
    
    // Fall back to base parser
    return super.parseError(error);
  }
}
