import { APIKeyManager } from './api-key-manager';
import { APIKeyCrypto } from './api-key-crypto';
import APIKeyStatusManager from './api-key-status';
// Supabase server import removed - using database directly
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';

export interface AIProviderConfig {
  type: 'anthropic' | 'openai' | 'google' | 'cohere' | 'mistral' | 'replicate';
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
  static async getUserAPIKeys(userId: string, providerType: string): Promise<Array<{
    id: string;
    encryptedKey: string;
    provider: string;
    metadata: {
      iv: string;
      tag: string;
    };
  }>> {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    
    const { data, error } = await supabase
      .from('user_api_keys')
      .select('id, encrypted_key, metadata')
      .eq('user_id', userId)
      .eq('provider_type', providerType)
      .eq('is_active', true)
    
    if (error) {
      console.error('Error fetching user API keys:', error)
      return []
    }
    
    return data?.map((key: any) => ({
      id: key.id,
      encryptedKey: key.encrypted_key,
      provider: providerType,
      metadata: key.metadata || { iv: '', tag: '' }
    })) || []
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
      const decryptedKey = APIKeyCrypto.decryptKey(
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

  // Generate AI response with intelligent fallback and status monitoring
  static async generateResponse(
    userId: string,
    providerType: string,
    model: string,
    prompt: string,
    options: any = {}
  ): Promise<AIResponse> {
    // Get provider ranking based on performance
    const providerRanking = APIKeyStatusManager.getProviderRanking();
    const allProviders = ['anthropic', 'openai', 'google', 'cohere', 'mistral', 'replicate'];
    
    // Create ordered list: preferred provider first, then by performance ranking
    const preferredOrder = providerType 
      ? [providerType, ...allProviders.filter(p => p !== providerType)]
      : providerRanking.map(r => r.provider).concat(allProviders.filter(p => !providerRanking.find(r => r.provider === p)));
    
    let lastError: Error | null = null;

    // Try each provider in order
    for (const provider of preferredOrder) {
      try {
        // Get user keys for this provider
        const userKeys = await this.getUserAPIKeys(userId, provider);
        const appKeyAvailable = !!process.env[`${provider.toUpperCase()}_API_KEY`];
        
        // Get best key based on status monitoring
        const bestKey = APIKeyStatusManager.getBestKey(provider, userKeys, appKeyAvailable);
        
        if (!bestKey) {
          continue; // No available keys for this provider
        }

        try {
          let response: AIResponse;
          let apiKey: string;
          
          if (bestKey.keyType === 'user_owned') {
            const userKey = userKeys.find(k => k.id === bestKey.keyId);
            if (!userKey) continue;
            
            // Decrypt the key
            const metadata = userKey.metadata as any;
            apiKey = APIKeyCrypto.decryptKey(
              userKey.encryptedKey,
              metadata.iv,
              metadata.tag
            );
          } else {
            apiKey = process.env[`${provider.toUpperCase()}_API_KEY`]!;
          }

          const providerModel = model || this.getDefaultModel(provider);

          // Generate response
          switch (provider) {
            case 'anthropic':
              response = await this.generateAnthropicResponse(apiKey, providerModel, prompt, options);
              break;
            case 'openai':
              response = await this.generateOpenAIResponse(apiKey, providerModel, prompt, options);
              break;
            case 'google':
              response = await this.generateGoogleResponse(apiKey, providerModel, prompt, options);
              break;
            case 'cohere':
              response = await this.generateCohereResponse(apiKey, providerModel, prompt, options);
              break;
            case 'mistral':
              response = await this.generateMistralResponse(apiKey, providerModel, prompt, options);
              break;
            case 'replicate':
              response = await this.generateReplicateResponse(apiKey, providerModel, prompt, options);
              break;
            default:
              throw new Error(`Unsupported provider: ${provider}`);
          }

          // Update key status - success
          APIKeyStatusManager.updateKeyStatus(bestKey.keyId, provider, bestKey.keyType, true);

          // Log usage
          await this.logUsage(userId, { apiKey, keyType: bestKey.keyType, keyId: bestKey.keyId }, response);

          return {
            ...response,
            keyType: bestKey.keyType,
            provider
          };

        } catch (keyError) {
          // Update key status - failure
          APIKeyStatusManager.updateKeyStatus(bestKey.keyId, provider, bestKey.keyType, false, keyError);
          
          console.warn(`Failed ${bestKey.keyType} key for ${provider}:`, keyError);
          lastError = keyError as Error;
          continue; // Try next provider
        }
      } catch (providerError) {
        console.warn(`Failed provider ${provider}:`, providerError);
        lastError = providerError as Error;
        continue; // Try next provider
      }
    }

    // If we get here, all providers and keys failed
    const errorDetails = lastError?.message || 'Unknown error';
    const suggestion = this.getFailureSuggestion(lastError);
    throw new Error(`All AI providers failed. ${errorDetails}. ${suggestion}`);
  }

  // Get helpful suggestion based on error type
  private static getFailureSuggestion(error: Error | null): string {
    if (!error) return 'Please add your own API keys in settings.';
    
    const message = error.message.toLowerCase();
    
    if (message.includes('rate limit') || message.includes('429')) {
      return 'Rate limits exceeded. Try again in a few minutes or add your own API keys.';
    }
    if (message.includes('quota') || message.includes('exceeded')) {
      return 'API quota exceeded. Please add your own API keys or upgrade your plan.';
    }
    if (message.includes('invalid') || message.includes('unauthorized')) {
      return 'Invalid API keys. Please check your API key configuration.';
    }
    
    return 'Please add your own API keys in settings for better reliability.';
  }

  // Get API key by specific type (user_owned or app_managed)
  private static async getBestAPIKeyByType(
    userId: string,
    providerType: string, 
    keyType: 'user_owned' | 'app_managed'
  ): Promise<{ apiKey: string; keyType: 'app_managed' | 'user_owned'; keyId?: string } | null> {
    if (keyType === 'user_owned') {
      const userKeys = await this.getUserAPIKeys(userId, providerType);
      
      if (userKeys.length > 0) {
        const selectedKey = userKeys[0];
        
        // Decrypt the key
        const metadata = selectedKey.metadata as any;
        const decryptedKey = APIKeyCrypto.decryptKey(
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
    } else {
      // App-managed key
      const appKey = process.env[`${providerType.toUpperCase()}_API_KEY`];
      if (appKey) {
        return {
          apiKey: appKey,
          keyType: 'app_managed'
        };
      }
    }

    return null;
  }

  // Get default model for provider
  private static getDefaultModel(providerType: string): string {
    const defaultModels = {
      anthropic: 'claude-3-5-sonnet-20241022',
      openai: 'gpt-4',
      google: 'gemini-1.5-pro',
      cohere: 'command',
      mistral: 'mistral-large-latest',
      replicate: 'stability-ai/sdxl'
    };
    return defaultModels[providerType as keyof typeof defaultModels] || 'claude-3-5-sonnet-20241022';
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

  private static async generateReplicateResponse(
    apiKey: string,
    model: string,
    prompt: string,
    options: any
  ): Promise<AIResponse> {
    const startTime = Date.now();
    
    // Import Replicate dynamically to avoid bundling issues
    const { default: Replicate } = await import('replicate');
    
    const replicate = new Replicate({
      auth: apiKey,
    });

    try {
      const output = await replicate.run(model as any, {
        input: {
          prompt: prompt,
          num_outputs: options.numOutputs || 1,
          aspect_ratio: options.aspectRatio || "1:1",
          output_format: options.outputFormat || "webp",
          output_quality: options.outputQuality || 80,
          negative_prompt: options.negativePrompt,
          seed: options.seed,
          num_inference_steps: options.numInferenceSteps || 25,
          guidance_scale: options.guidanceScale || 7.5,
          ...options.customInputs
        }
      });

      const responseTime = Date.now() - startTime;

      // Handle different output formats (URLs, base64, etc.)
      let content = '';
      if (Array.isArray(output)) {
        content = output.map(item => typeof item === 'string' ? item : JSON.stringify(item)).join('\n');
      } else if (typeof output === 'object') {
        content = JSON.stringify(output);
      } else {
        content = String(output);
      }

      return {
        content,
        model,
        provider: 'replicate',
        keyType: 'user_owned'
      };
    } catch (error) {
      throw new Error(`Replicate API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Log usage for tracking and billing
  private static async logUsage(
    userId: string,
    keyInfo: { apiKey: string; keyType: 'app_managed' | 'user_owned'; keyId?: string },
    response: AIResponse
  ) {
    try {
      const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
      
      // Log usage in database
      const { error } = await supabase
        .from('ai_usage_logs')
        .insert({
          user_id: userId,
          provider: response.provider,
          model: response.model,
          tokens_used: response.tokensUsed || 0,
          cost: response.cost || 0,
          key_type: response.keyType,
          created_at: new Date().toISOString()
        })
      
      if (error) {
        console.error('Error logging AI usage:', error)
      }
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
      ],
      replicate: [
        'stability-ai/sdxl',
        'stability-ai/stable-diffusion-3',
        'stability-ai/sdxl-turbo',
        'black-forest-labs/flux-1.1-pro',
        'black-forest-labs/flux-schnell',
        'black-forest-labs/flux-dev',
        'recraft-ai/recraft-v3',
        'recraft-ai/recraft-v3-swift',
        'ideogram-ai/ideogram-v2',
        'kandinsky-community/kandinsky-2-2',
        'lucataco/realistic-vision-v5.1',
        'stability-ai/sdxl-lightning',
        'mistralai/pixtral-12b'
      ]
    };

    return models[providerType as keyof typeof models] || [];
  }

  // Check if user has API keys for a provider
  static async hasUserAPIKeys(userId: string, providerType: string): Promise<boolean> {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    
    const { count, error } = await supabase
      .from('user_api_keys')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('provider_type', providerType)
      .eq('is_active', true)
    
    if (error) {
      console.error('Error checking user API keys:', error)
      return false
    }
    
    return (count || 0) > 0
  }
}

export default AIProviderManager;
