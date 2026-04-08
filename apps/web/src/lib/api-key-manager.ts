import crypto from 'crypto';
import { createHash, randomBytes } from 'crypto';

// Encryption utilities
const ENCRYPTION_KEY = process.env.API_KEY_ENCRYPTION_KEY || randomBytes(32).toString('hex');
const ALGORITHM = 'aes-256-gcm';

export interface APIKeyProvider {
  id: string;
  name: string;
  type: 'anthropic' | 'openai' | 'google' | 'cohere' | 'mistral';
  displayName: string;
  keyPrefix: string;
  validationPattern: RegExp;
  models: string[];
  documentation: string;
}

export const API_PROVIDERS: APIKeyProvider[] = [
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    type: 'anthropic',
    displayName: 'Claude API',
    keyPrefix: 'sk-ant-',
    validationPattern: /^sk-ant-api03-[A-Za-z0-9_-]{95,}$/i,
    models: ['claude-3-5-sonnet-20241022', 'claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307'],
    documentation: 'https://docs.anthropic.com/claude/reference/getting-started'
  },
  {
    id: 'openai',
    name: 'OpenAI',
    type: 'openai',
    displayName: 'OpenAI API',
    keyPrefix: 'sk-',
    validationPattern: /^sk-[A-Za-z0-9]{48}$/i,
    models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo', 'gpt-4o'],
    documentation: 'https://platform.openai.com/docs/api-reference/authentication'
  },
  {
    id: 'google',
    name: 'Google AI',
    type: 'google',
    displayName: 'Google AI Studio',
    keyPrefix: '',
    validationPattern: /^[A-Za-z0-9_-]{39}$/i,
    models: ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-pro'],
    documentation: 'https://ai.google.dev/docs/authentication'
  },
  {
    id: 'cohere',
    name: 'Cohere',
    type: 'cohere',
    displayName: 'Cohere API',
    keyPrefix: '',
    validationPattern: /^[A-Za-z0-9]{40}$/i,
    models: ['command', 'command-nightly', 'command-light', 'command-light-nightly'],
    documentation: 'https://docs.cohere.com/docs/authentication'
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    type: 'mistral',
    displayName: 'Mistral API',
    keyPrefix: '',
    validationPattern: /^[A-Za-z0-9_-]{32}$/i,
    models: ['mistral-large-latest', 'mistral-medium-latest', 'mistral-small-latest', 'codestral-latest'],
    documentation: 'https://docs.mistral.ai/docs/api-keys'
  }
];

export class APIKeyManager {
  private static encryptionKey = Buffer.from(ENCRYPTION_KEY, 'hex');

  // Encrypt API key for storage
  static encryptKey(key: string): { encrypted: string; iv: string; tag: string } {
    const iv = randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, this.encryptionKey, iv);
    
    let encrypted = cipher.update(key, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const tag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      tag: tag.toString('hex')
    };
  }

  // Decrypt API key for use
  static decryptKey(encryptedKey: string, iv: string, tag: string): string {
    const decipher = crypto.createDecipheriv(ALGORITHM, this.encryptionKey, Buffer.from(iv, 'hex'));
    decipher.setAuthTag(Buffer.from(tag, 'hex'));
    
    let decrypted = decipher.update(encryptedKey, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }

  // Create hash for key lookup
  static hashKey(key: string): string {
    return createHash('sha256').update(key).digest('hex');
  }

  // Validate API key format
  static validateKeyFormat(key: string, providerType: string): { valid: boolean; error?: string } {
    const provider = API_PROVIDERS.find(p => p.type === providerType);
    if (!provider) {
      return { valid: false, error: 'Unknown provider type' };
    }

    if (!key.startsWith(provider.keyPrefix) && provider.keyPrefix !== '') {
      return { 
        valid: false, 
        error: `Invalid key format. Expected to start with "${provider.keyPrefix}"` 
      };
    }

    if (!provider.validationPattern.test(key)) {
      return { 
        valid: false, 
        error: `Invalid ${provider.name} API key format` 
      };
    }

    return { valid: true };
  }

  // Test API key validity
  static async testKey(key: string, providerType: string): Promise<{ valid: boolean; error?: string; model?: string }> {
    try {
      switch (providerType) {
        case 'anthropic':
          return await this.testAnthropicKey(key);
        case 'openai':
          return await this.testOpenAIKey(key);
        case 'google':
          return await this.testGoogleKey(key);
        case 'cohere':
          return await this.testCohereKey(key);
        case 'mistral':
          return await this.testMistralKey(key);
        default:
          return { valid: false, error: 'Unsupported provider' };
      }
    } catch (error) {
      return { 
        valid: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  private static async testAnthropicKey(key: string): Promise<{ valid: boolean; error?: string; model?: string }> {
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 10,
          messages: [{ role: 'user', content: 'Hi' }]
        })
      });

      if (response.ok) {
        return { valid: true, model: 'claude-3-haiku-20240307' };
      } else if (response.status === 401) {
        return { valid: false, error: 'Invalid API key' };
      } else {
        const error = await response.json();
        return { valid: false, error: error.error?.message || 'Authentication failed' };
      }
    } catch (error) {
      return { valid: false, error: 'Network error while testing key' };
    }
  }

  private static async testOpenAIKey(key: string): Promise<{ valid: boolean; error?: string; model?: string }> {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          max_tokens: 10,
          messages: [{ role: 'user', content: 'Hi' }]
        })
      });

      if (response.ok) {
        return { valid: true, model: 'gpt-3.5-turbo' };
      } else if (response.status === 401) {
        return { valid: false, error: 'Invalid API key' };
      } else {
        const error = await response.json();
        return { valid: false, error: error.error?.message || 'Authentication failed' };
      }
    } catch (error) {
      return { valid: false, error: 'Network error while testing key' };
    }
  }

  private static async testGoogleKey(key: string): Promise<{ valid: boolean; error?: string; model?: string }> {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'Hi' }] }]
        })
      });

      if (response.ok) {
        return { valid: true, model: 'gemini-1.5-flash' };
      } else if (response.status === 403) {
        return { valid: false, error: 'Invalid API key' };
      } else {
        const error = await response.json();
        return { valid: false, error: error.error?.message || 'Authentication failed' };
      }
    } catch (error) {
      return { valid: false, error: 'Network error while testing key' };
    }
  }

  private static async testCohereKey(key: string): Promise<{ valid: boolean; error?: string; model?: string }> {
    try {
      const response = await fetch('https://api.cohere.ai/v1/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model: 'command-light',
          prompt: 'Hi',
          max_tokens: 10
        })
      });

      if (response.ok) {
        return { valid: true, model: 'command-light' };
      } else if (response.status === 401) {
        return { valid: false, error: 'Invalid API key' };
      } else {
        const error = await response.json();
        return { valid: false, error: error.message || 'Authentication failed' };
      }
    } catch (error) {
      return { valid: false, error: 'Network error while testing key' };
    }
  }

  private static async testMistralKey(key: string): Promise<{ valid: boolean; error?: string; model?: string }> {
    try {
      const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model: 'mistral-tiny',
          max_tokens: 10,
          messages: [{ role: 'user', content: 'Hi' }]
        })
      });

      if (response.ok) {
        return { valid: true, model: 'mistral-tiny' };
      } else if (response.status === 401) {
        return { valid: false, error: 'Invalid API key' };
      } else {
        const error = await response.json();
        return { valid: false, error: error.error?.message || 'Authentication failed' };
      }
    } catch (error) {
      return { valid: false, error: 'Network error while testing key' };
    }
  }

  // Get provider info
  static getProviderInfo(providerType: string): APIKeyProvider | null {
    return API_PROVIDERS.find(p => p.type === providerType) || null;
  }

  // Mask API key for display
  static maskKey(key: string): string {
    if (key.length <= 8) return '****';
    return key.substring(0, 4) + '*'.repeat(key.length - 8) + key.substring(key.length - 4);
  }

  // Check if key matches stored hash
  static keyMatchesHash(key: string, storedHash: string): boolean {
    return this.hashKey(key) === storedHash;
  }
}

export default APIKeyManager;
