import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { APIKeyManager } from './api-key-manager';

export interface AIProviderConfig {
  type: 'anthropic' | 'openai' | 'google' | 'cohere' | 'mistral';
  apiKey: string;
  model: string;
  userId?: string;
}

export interface AIResponse {
  content: string;
  model: string;
  tokensUsed?: number;
  cost?: number;
  provider: string;
  keyType: 'app_managed' | 'user_owned';
}

export class AIProviderManager {
  // Get user's active API keys for a specific provider
  static async getUserAPIKeys(userId: string, providerType: string) {
    // Initialize Supabase client
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    const { data } = await supabase
      .from('user_api_keys')
      .select('*')
      .eq('user_id', userId)
      .eq('provider_type', providerType)
      .eq('is_active', true)
      .order('last_used_at', { ascending: true }) // Use least recently used key first

    return data || []
  }

  // Get the best available API key for a provider
  static async getBestAPIKey(userId: string, providerType: string): Promise<{
    apiKey: string;
    keyType: 'app_managed' | 'user_owned';
    keyId?: string;
  } | null> {
    // First try user's own API keys
    const userKeys = await this.getUserAPIKeys(userId, providerType);
    
    if (userKeys.length > 0) {
      const selectedKey = userKeys[0];
      
      // Decrypt the key
      const metadata = selectedKey.metadata as any;
      const decryptedKey = APIKeyManager.decryptKey(
        selectedKey.encryptedKey,
        metadata.iv,
        metadata.tag
      );

      return {
        apiKey: decryptedKey,
        keyType: 'user_owned',
        keyId: selectedKey.id
      };
    }

    // Fallback to app-managed keys if available
    const appKey = process.env[`ANTHROPIC_API_KEY`]; // Default to Anthropic for now
    if (appKey && providerType === 'anthropic') {
      return {
        apiKey: appKey,
        keyType: 'app_managed'
      };
    }

    return null;
  }

  // Generate AI response using the best available key
  static async generateResponse(
    userId: string,
    providerType: string,
    model: string,
    prompt: string,
    options: any = {}
  ): Promise<AIResponse> {
    const keyInfo = await this.getBestAPIKey(userId, providerType);
    
    if (!keyInfo) {
      throw new Error(`No API key available for ${providerType}. Please add your own API key in settings.`);
    }

    try {
      let response: AIResponse;

      switch (providerType) {
        case 'anthropic':
          response = await this.generateAnthropicResponse(keyInfo.apiKey, model, prompt, options);
          break;
        case 'openai':
          response = await this.generateOpenAIResponse(keyInfo.apiKey, model, prompt, options);
          break;
        case 'google':
          response = await this.generateGoogleResponse(keyInfo.apiKey, model, prompt, options);
          break;
        case 'cohere':
          response = await this.generateCohereResponse(keyInfo.apiKey, model, prompt, options);
          break;
        case 'mistral':
          response = await this.generateMistralResponse(keyInfo.apiKey, model, prompt, options);
          break;
        default:
          throw new Error(`Unsupported provider: ${providerType}`);
      }

      // Update key usage
      if (keyInfo.keyType === 'user_owned' && keyInfo.keyId) {
        // Initialize Supabase client
        const cookieStore = await cookies()
        const supabase = createClient(cookieStore)
        
        await supabase
          .from('user_api_keys')
          .update({ last_used_at: new Date().toISOString() })
          .eq('id', keyInfo.keyId)
      }

      // Log usage
      await this.logUsage(userId, keyInfo, response);

      return {
        ...response,
        keyType: keyInfo.keyType
      };

    } catch (error) {
      // If user key fails, try app-managed key as fallback
      if (keyInfo.keyType === 'user_owned') {
        const appKey = await this.getBestAPIKey(userId, providerType);
        if (appKey && appKey.keyType === 'app_managed') {
          try {
            const response = await this.generateResponse(
              userId,
              providerType,
              model,
              prompt,
              options
            );
            return { ...response, keyType: 'app_managed' };
          } catch (fallbackError) {
            throw new Error(`Both user and app API keys failed for ${providerType}`);
          }
        }
      }
      throw error;
    }
  }

  private static async generateAnthropicResponse(
    apiKey: string,
    model: string,
    prompt: string,
    options: any
  ): Promise<AIResponse> {
    const startTime = Date.now();
    
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model,
        max_tokens: options.maxTokens || 4000,
        messages: [{ role: 'user', content: prompt }],
        temperature: options.temperature || 0.7
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Anthropic API error');
    }

    const data = await response.json();
    const responseTime = Date.now() - startTime;

    return {
      content: data.content[0]?.text || '',
      model,
      tokensUsed: data.usage?.input_tokens + data.usage?.output_tokens,
      provider: 'anthropic',
      keyType: 'user_owned'
    };
  }

  private static async generateOpenAIResponse(
    apiKey: string,
    model: string,
    prompt: string,
    options: any
  ): Promise<AIResponse> {
    const startTime = Date.now();
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        max_tokens: options.maxTokens || 4000,
        messages: [{ role: 'user', content: prompt }],
        temperature: options.temperature || 0.7
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'OpenAI API error');
    }

    const data = await response.json();
    const responseTime = Date.now() - startTime;

    return {
      content: data.choices[0]?.message?.content || '',
      model,
      tokensUsed: data.usage?.total_tokens,
      provider: 'openai',
      keyType: 'user_owned'
    };
  }

  private static async generateGoogleResponse(
    apiKey: string,
    model: string,
    prompt: string,
    options: any
  ): Promise<AIResponse> {
    const startTime = Date.now();
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: options.maxTokens || 4000,
          temperature: options.temperature || 0.7
        }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Google AI API error');
    }

    const data = await response.json();
    const responseTime = Date.now() - startTime;

    return {
      content: data.candidates[0]?.content?.parts[0]?.text || '',
      model,
      provider: 'google',
      keyType: 'user_owned'
    };
  }

  private static async generateCohereResponse(
    apiKey: string,
    model: string,
    prompt: string,
    options: any
  ): Promise<AIResponse> {
    const startTime = Date.now();
    
    const response = await fetch('https://api.cohere.ai/v1/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        prompt,
        max_tokens: options.maxTokens || 4000,
        temperature: options.temperature || 0.7
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Cohere API error');
    }

    const data = await response.json();
    const responseTime = Date.now() - startTime;

    return {
      content: data.generations[0]?.text || '',
      model,
      provider: 'cohere',
      keyType: 'user_owned'
    };
  }

  private static async generateMistralResponse(
    apiKey: string,
    model: string,
    prompt: string,
    options: any
  ): Promise<AIResponse> {
    const startTime = Date.now();
    
    const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        max_tokens: options.maxTokens || 4000,
        messages: [{ role: 'user', content: prompt }],
        temperature: options.temperature || 0.7
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Mistral API error');
    }

    const data = await response.json();
    const responseTime = Date.now() - startTime;

    return {
      content: data.choices[0]?.message?.content || '',
      model,
      tokensUsed: data.usage?.total_tokens,
      provider: 'mistral',
      keyType: 'user_owned'
    };
  }

  // Log usage for tracking and billing
  private static async logUsage(
    userId: string,
    keyInfo: { apiKey: string; keyType: 'app_managed' | 'user_owned'; keyId?: string },
    response: AIResponse
  ) {
    try {
      // Initialize Supabase client
      const cookieStore = await cookies()
      const supabase = createClient(cookieStore)

      // Create usage log
      await supabase
        .from('usage_logs')
        .insert({
          user_id: userId,
          user_key_id: keyInfo.keyId,
          tokens_used: response.tokensUsed || 0,
          model: response.model,
          metadata: {
            provider: response.provider,
            keyType: keyInfo.keyType
          }
        })

      // Create request log
      await supabase
        .from('request_logs')
        .insert({
          user_id: userId,
          provider_id: response.provider,
          key_id: keyInfo.keyId,
          key_type: keyInfo.keyType,
          requestId: `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          model: response.model,
          tokensUsed: response.tokensUsed,
          status: 'success',
          metadata: {
            provider: response.provider,
            keyType: keyInfo.keyType
          }
        })

    } catch (error) {
      console.error('Error logging usage:', error);
      // Don't throw here - logging failure shouldn't break the main flow
    }
  }

  // Get available models for a provider
  static getAvailableModels(providerType: string): string[] {
    const models = {
      anthropic: [
        'claude-3-5-sonnet-20241022',
        'claude-3-opus-20240229',
        'claude-3-sonnet-20240229',
        'claude-3-haiku-20240307'
      ],
      openai: [
        'gpt-4',
        'gpt-4-turbo',
        'gpt-3.5-turbo',
        'gpt-4o'
      ],
      google: [
        'gemini-1.5-pro',
        'gemini-1.5-flash',
        'gemini-pro'
      ],
      cohere: [
        'command',
        'command-nightly',
        'command-light',
        'command-light-nightly'
      ],
      mistral: [
        'mistral-large-latest',
        'mistral-medium-latest',
        'mistral-small-latest',
        'codestral-latest'
      ]
    };

    return models[providerType as keyof typeof models] || [];
  }

  // Check if user has API keys for a provider
  static async hasUserAPIKeys(userId: string, providerType: string): Promise<boolean> {
    // Initialize Supabase client
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    const { count } = await supabase
      .from('user_api_keys')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('provider_type', providerType)
      .eq('is_active', true)
    
    return (count || 0) > 0
  }
}

export default AIProviderManager;
