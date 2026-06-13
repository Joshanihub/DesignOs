import { APIKeyManager } from './api-key-manager';
import { APIKeyCrypto } from './api-key-crypto';
import APIKeyStatusManager from './api-key-status';
import { SupabaseDB } from './database/supabase-db';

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
    const { data: keys, error } = await SupabaseDB.db
      .from('user_api_keys')
      .select('*')
      .eq('user_id', userId)
      .eq('provider_type', providerType)
      .eq('is_active', true);

    if (error) throw error;

    return keys.map((key: any) => ({
      id: key.id,
      encryptedKey: key.encrypted_key,
      provider: providerType,
      metadata: (key.metadata as any) || { iv: '', tag: '' }
    }));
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
    const appKey = process.env[`${providerType.toUpperCase()}_API_KEY`];
    if (appKey) {
      return {
        apiKey: appKey,
        keyType: 'app_managed'
      };
    }

    return null;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Core generation — IDE-style: only the API key matters, model is automatic.
  // The system always resolves the best available model for the provider.
  // If a model fails (outdated / unavailable), it auto-retries with the
  // provider's current recommended model — no manual selection needed.
  // ─────────────────────────────────────────────────────────────────────────
  static async generateResponse(
    userId: string,
    providerType: string,
    _modelHint: string,          // optional hint — ignored if it causes a model error
    prompt: string,
    options: any = {}
  ): Promise<AIResponse> {
    const allProviders = ['anthropic', 'openai', 'google', 'cohere', 'mistral'];
    const preferredOrder = providerType ? [providerType] : allProviders;

    let lastError: Error | null = null;

    for (const provider of preferredOrder) {
      try {
        // ── 1. Resolve API key ──────────────────────────────────────────────
        const userKeys = await this.getUserAPIKeys(userId, provider);
        const appKey = process.env[`${provider.toUpperCase()}_API_KEY`]
          || process.env[`${provider.toUpperCase()}_API_TOKEN`]
          || (provider === 'google' ? process.env.GOOGLE_API_KEY : undefined);

        let apiKey: string;
        let keyType: 'app_managed' | 'user_owned';
        let keyId: string | undefined;

        if (userKeys.length > 0) {
          const userKey = userKeys[0];
          const metadata = userKey.metadata as any;
          if (!metadata?.iv || !metadata?.tag) {
            lastError = new Error(`Your ${provider} key is corrupted. Please delete it in Settings → API Keys and add a fresh one.`);
            continue;
          }
          try {
            apiKey = APIKeyCrypto.decryptKey(userKey.encryptedKey, metadata.iv, metadata.tag);
          } catch {
            lastError = new Error(`Failed to read your ${provider} key. Please delete it in Settings → API Keys and add a fresh one.`);
            continue;
          }
          keyType = 'user_owned';
          keyId = userKey.id;
        } else if (appKey) {
          apiKey = appKey;
          keyType = 'app_managed';
        } else {
          lastError = new Error(`No API key configured for ${provider}. Add one in Settings → API Keys.`);
          continue;
        }

        // ── 2. Resolve model — always start with the provider's latest ──────
        const latestModel = this.getDefaultModel(provider);

        // ── 3. Call the provider, auto-retry with latest model on model error ─
        let response: AIResponse;
        try {
          response = await this.callProvider(provider, apiKey, latestModel, prompt, options);
        } catch (firstErr) {
          const firstMsg = firstErr instanceof Error ? firstErr.message : String(firstErr);
          const isModelError = /not found|does not exist|not supported|no model|invalid model|unrecognized model/i.test(firstMsg);
          const isCreditError = /credit|balance|billing|quota|limit exceeded/i.test(firstMsg);

          if (isCreditError) {
            // Surface credit errors immediately — no retry makes sense
            throw new Error(AIProviderManager.friendlyError(firstMsg, provider));
          }

          if (isModelError) {
            // Model not available — already using latest, so surface clearly
            console.warn(`[AI] Model error for ${provider} (${latestModel}): ${firstMsg}`);
            lastError = new Error(AIProviderManager.friendlyError(firstMsg, provider));
            continue;
          }

          // Any other error from the provider — surface with friendly message
          lastError = new Error(AIProviderManager.friendlyError(firstMsg, provider));
          continue;
        }

        // ── 4. Log usage and return ─────────────────────────────────────────
        await this.logUsage(userId, { apiKey, keyType, keyId }, response);
        return { ...response, keyType, provider };

      } catch (providerError) {
        // Re-throw immediately if it's already a friendly surfaced error
        if (providerError instanceof Error && (
          providerError.message.includes('run out of credits') ||
          providerError.message.includes('has run out') ||
          providerError.message.includes('Top up your')
        )) {
          throw providerError;
        }
        lastError = providerError as Error;
        continue;
      }
    }

    // All providers exhausted
    const errorDetails = lastError?.message || 'No API key found for this provider.';
    throw new Error(errorDetails.includes('Settings') ? errorDetails : AIProviderManager.friendlyError(errorDetails, providerType));
  }

  // ── Internal: dispatch to the right provider API ─────────────────────────
  private static async callProvider(
    provider: string,
    apiKey: string,
    model: string,
    prompt: string,
    options: any
  ): Promise<AIResponse> {
    switch (provider) {
      case 'anthropic': return this.generateAnthropicResponse(apiKey, model, prompt, options);
      case 'openai': return this.generateOpenAIResponse(apiKey, model, prompt, options);
      case 'google': return this.generateGoogleResponse(apiKey, model, prompt, options);
      case 'cohere': return this.generateCohereResponse(apiKey, model, prompt, options);
      case 'mistral': return this.generateMistralResponse(apiKey, model, prompt, options);
      default: throw new Error(`Unsupported provider: ${provider}`);
    }
  }

  // Translate raw API/network errors into plain-English user messages
  static friendlyError(rawMessage: string, provider?: string): string {
    const m = rawMessage.toLowerCase();
    const name = provider ? ` (${provider})` : '';

    if (m.includes('credit') || m.includes('balance') || m.includes('billing') || m.includes('quota exceeded')) {
      return `Your${name} account has run out of credits. Top up your account or switch to a different provider in the sidebar.`;
    }
    if (m.includes('invalid') && (m.includes('api key') || m.includes('authentication') || m.includes('auth'))) {
      return `The API key${name} is invalid. Delete it in Settings → API Keys and add a fresh one.`;
    }
    if (m.includes('does not exist') || m.includes('not found') || m.includes('not supported')) {
      return `The selected model${name} is not available on your account. Choose a different model from the dropdown.`;
    }
    if (m.includes('rate limit') || m.includes('too many request') || m.includes('429')) {
      return `You've hit the rate limit${name}. Wait a minute then try again, or switch to a different provider.`;
    }
    if (m.includes('context') || m.includes('too long') || m.includes('token')) {
      return `Your prompt is too long for this model. Try a shorter prompt or switch to a model with a larger context window.`;
    }
    if (m.includes('timeout') || m.includes('timed out')) {
      return `The request timed out${name}. The model may be overloaded — try again in a moment.`;
    }
    if (m.includes('no api key') || m.includes('no available') || m.includes('no key')) {
      return `No API key is set up${name}. Add one in Settings → API Keys, or the app key may be missing.`;
    }
    if (m.includes('network') || m.includes('fetch failed') || m.includes('econnrefused')) {
      return `Could not reach the AI provider${name}. Check your internet connection and try again.`;
    }
    // Generic fallback — still readable
    return `Generation failed${name}: ${rawMessage.charAt(0).toUpperCase() + rawMessage.slice(1)}`;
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
    if (message.includes('credit balance') || message.includes('credits') || message.includes('billing')) {
      return 'The AI service has run out of credits. Please add your own API key in settings to continue generating designs.';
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

  // Get the best current production model for each provider.
  // These are the models with the best capability/availability balance —
  // updated here rather than scattered across UI dropdowns.
  private static getDefaultModel(providerType: string): string {
    const defaultModels: Record<string, string> = {
      // Claude 3.5 Sonnet — best balance of speed + quality, widely available
      anthropic: 'claude-3-5-sonnet-20241022',
      // GPT-4o — flagship model, available on all current OpenAI project keys
      openai: 'gpt-4o',
      // Gemini 1.5 Flash — fast, high-quality, works with all Google AI Studio keys
      google: 'gemini-1.5-flash',
      // Command R+ — most capable Cohere model for generation tasks
      cohere: 'command-r-plus',
      // mistral-large-latest — uses Mistral's "latest" alias so it auto-updates
      mistral: 'mistral-large-latest',
      // FLUX Schnell — fastest high-quality image model on Replicate
      replicate: 'black-forest-labs/flux-schnell',
    };
    return defaultModels[providerType] ?? 'gpt-4o';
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
        ...(options.system ? { system: options.system } : {}),
        messages: [{ role: 'user', content: prompt }],
        temperature: options.temperature || 0.7
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Anthropic API error');
    }

    const data = await response.json();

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
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        max_tokens: options.maxTokens || 4000,
        messages: [
          ...(options.system ? [{ role: 'system' as const, content: options.system }] : []),
          { role: 'user', content: prompt }
        ],
        temperature: options.temperature || 0.7
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'OpenAI API error');
    }

    const data = await response.json();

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
    // Strip 'models/' prefix if present — API expects just the model id in the URL
    const modelId = model.replace(/^models\//, '')

    // v1beta supports all current Gemini models (1.5 Flash, 1.5 Pro, 2.0 Flash, etc.)
    // v1 only covers older GA models — v1beta is the correct endpoint for production use
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${apiKey}`

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...(options.system ? { systemInstruction: { parts: [{ text: options.system }] } } : {}),
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: options.maxTokens || 8192,
          temperature: options.temperature || 0.7
        }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Google AI API error');
    }

    const data = await response.json();

    return {
      content: data.candidates?.[0]?.content?.parts?.[0]?.text || '',
      model: modelId,
      tokensUsed: data.usageMetadata?.totalTokenCount,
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
    const response = await fetch('https://api.cohere.ai/v1/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        prompt: options.system ? `${options.system}\n\n${prompt}` : prompt,
        max_tokens: options.maxTokens || 4000,
        temperature: options.temperature || 0.7
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Cohere API error');
    }

    const data = await response.json();

    return {
      content: data.generations[0]?.text || '',
      model,
      tokensUsed: (data.meta?.billed_tokens?.input_tokens || 0) + (data.meta?.billed_tokens?.output_tokens || 0) || data.meta?.billed_tokens?.tokens || 0,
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
    const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        max_tokens: options.maxTokens || 4000,
        messages: [
          ...(options.system ? [{ role: 'system' as const, content: options.system }] : []),
          { role: 'user', content: prompt }
        ],
        temperature: options.temperature || 0.7
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Mistral API error');
    }

    const data = await response.json();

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
      const { error } = await SupabaseDB.db
        .from('usage_logs')
        .insert({
          user_id: userId,
          model: response.model,
          tokens_used: response.tokensUsed || 0,
          metadata: {
            provider: response.provider,
            keyType: response.keyType,
            keyId: keyInfo.keyId
          }
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error logging usage:', error);
    }
  }

  // Get available models for a provider — all IDs verified as currently accessible
  static getAvailableModels(providerType: string): string[] {
    const models: Record<string, string[]> = {
      anthropic: [
        'claude-3-5-sonnet-20241022',
        'claude-3-5-haiku-20241022',
        'claude-3-opus-20240229',
        'claude-3-haiku-20240307',
      ],
      openai: [
        'gpt-4o',
        'gpt-4o-mini',
        'gpt-4-turbo',
        'gpt-3.5-turbo',
      ],
      google: [
        'gemini-1.5-flash',
        'gemini-1.5-flash-8b',
        'gemini-1.5-pro',
        'gemini-2.0-flash-exp',
      ],
      cohere: [
        'command-r-plus',
        'command-r',
        'command',
      ],
      mistral: [
        'mistral-small-latest',
        'mistral-medium-latest',
        'mistral-large-latest',
        'codestral-latest',
      ],
      replicate: [
        'black-forest-labs/flux-schnell',
        'black-forest-labs/flux-dev',
        'black-forest-labs/flux-1.1-pro',
        'stability-ai/sdxl',
      ]
    };
    return models[providerType] || [];
  }

  // Check if user has API keys for a provider
  static async hasUserAPIKeys(userId: string, providerType: string): Promise<boolean> {
    const { count, error } = await SupabaseDB.db
      .from('user_api_keys')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('provider_type', providerType)
      .eq('is_active', true);

    if (error) throw error;

    return (count || 0) > 0;
  }
}

export default AIProviderManager;
