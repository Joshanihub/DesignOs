import { db as prisma } from '../packages/db/src/index';
// import { PrismaClient } from '@prisma/client'
import { createHash } from 'crypto'

// const prisma = new PrismaClient()

// Helper function to encrypt API keys
function encryptKey(key: string): string {
  const crypto = require('crypto')
  const algorithm = 'aes-256-gcm'
  const keyBuffer = Buffer.from(process.env.ENCRYPTION_KEY || 'default-key-32-chars-long-enough', 'utf8')
  const iv = Buffer.from('initialization-vector-16', 'utf8')
  
  const cipher = crypto.createCipher(algorithm, keyBuffer)
  
  let encrypted = cipher.update(key, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  
  return iv.toString('hex') + ':' + encrypted
}

// Helper function to hash API keys for lookup
function hashKey(key: string): string {
  return createHash('sha256').update(key).digest('hex')
}

async function main() {
  console.log('🌱 Seeding AI Provider System...')

  // Create AI Providers
  const providers = [
    {
      name: 'Anthropic Claude',
      type: 'anthropic',
      priority: 1,
      config: {
        baseUrl: 'https://api.anthropic.com',
        timeout: 30000,
        retryAttempts: 3,
        retryDelay: 1000,
        circuitBreakerThreshold: 5,
        rateLimits: {
          requestsPerMinute: 50,
          tokensPerMinute: 40000
        }
      },
      models: {
        'claude-3-haiku-20240307': {
          name: 'Claude 3 Haiku',
          tier: 'fast',
          maxTokens: 100000,
          supportsStreaming: true,
          supportsTools: false,
          supportsStructuredOutput: false,
          costPerToken: 0.00025,
          contextWindow: 200000
        },
        'claude-3-sonnet-20240229': {
          name: 'Claude 3 Sonnet',
          tier: 'balanced',
          maxTokens: 100000,
          supportsStreaming: true,
          supportsTools: true,
          supportsStructuredOutput: false,
          costPerToken: 0.003,
          contextWindow: 200000
        },
        'claude-3-opus-20240229': {
          name: 'Claude 3 Opus',
          tier: 'quality',
          maxTokens: 100000,
          supportsStreaming: true,
          supportsTools: true,
          supportsStructuredOutput: false,
          costPerToken: 0.015,
          contextWindow: 200000
        }
      }
    },
    {
      name: 'OpenAI GPT',
      type: 'openai',
      priority: 2,
      config: {
        baseUrl: 'https://api.openai.com/v1',
        timeout: 30000,
        retryAttempts: 3,
        retryDelay: 1000,
        circuitBreakerThreshold: 5,
        rateLimits: {
          requestsPerMinute: 3500,
          tokensPerMinute: 90000
        }
      },
      models: {
        'gpt-3.5-turbo': {
          name: 'GPT-3.5 Turbo',
          tier: 'fast',
          maxTokens: 4096,
          supportsStreaming: true,
          supportsTools: false,
          supportsStructuredOutput: false,
          costPerToken: 0.0005,
          contextWindow: 16384
        },
        'gpt-4': {
          name: 'GPT-4',
          tier: 'quality',
          maxTokens: 8192,
          supportsStreaming: true,
          supportsTools: true,
          supportsStructuredOutput: false,
          costPerToken: 0.03,
          contextWindow: 8192
        },
        'gpt-4-turbo': {
          name: 'GPT-4 Turbo',
          tier: 'balanced',
          maxTokens: 128000,
          supportsStreaming: true,
          supportsTools: true,
          supportsStructuredOutput: false,
          costPerToken: 0.01,
          contextWindow: 128000
        }
      }
    },
    {
      name: 'Google Gemini',
      type: 'google',
      priority: 3,
      config: {
        baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
        timeout: 30000,
        retryAttempts: 3,
        retryDelay: 1000,
        circuitBreakerThreshold: 5,
        rateLimits: {
          requestsPerMinute: 60,
          tokensPerMinute: 32000
        }
      },
      models: {
        'gemini-pro': {
          name: 'Gemini Pro',
          tier: 'balanced',
          maxTokens: 8192,
          supportsStreaming: true,
          supportsTools: false,
          supportsStructuredOutput: false,
          costPerToken: 0.0005,
          contextWindow: 32768
        },
        'gemini-1.5-pro': {
          name: 'Gemini 1.5 Pro',
          tier: 'quality',
          maxTokens: 32768,
          supportsStreaming: true,
          supportsTools: false,
          supportsStructuredOutput: false,
          costPerToken: 0.0035,
          contextWindow: 1048576
        }
      }
    }
  ]

  for (const providerData of providers) {
    const provider = await prisma.aIProvider.upsert({
      where: { type: providerData.type },
      update: {
        name: providerData.name,
        priority: providerData.priority,
        config: providerData.config,
        models: providerData.models,
        healthStatus: {
          status: 'healthy',
          consecutiveFailures: 0,
          averageResponseTime: 200,
          errorRate: 0
        },
        lastHealthCheck: new Date()
      },
      create: {
        name: providerData.name,
        type: providerData.type,
        priority: providerData.priority,
        config: providerData.config,
        models: providerData.models,
        healthStatus: {
          status: 'healthy',
          consecutiveFailures: 0,
          averageResponseTime: 200,
          errorRate: 0
        },
        lastHealthCheck: new Date()
      }
    })

    console.log(`✅ Created/updated provider: ${provider.name}`)
  }

  // Create sample provider keys (in production, these would be real encrypted keys)
  const sampleKeys = [
    {
      providerId: 'anthropic',
      name: 'Anthropic Primary Key',
      tier: 'primary',
      encryptedKey: encryptKey('sk-ant-demo-key-1'),
      limits: {
        requestsPerDay: 1000,
        tokensPerDay: 100000,
        costPerDay: 50
      }
    },
    {
      providerId: 'openai',
      name: 'OpenAI Primary Key',
      tier: 'primary',
      encryptedKey: encryptKey('sk-openai-demo-key-1'),
      limits: {
        requestsPerDay: 2000,
        tokensPerDay: 200000,
        costPerDay: 100
      }
    },
    {
      providerId: 'google',
      name: 'Google Primary Key',
      tier: 'primary',
      encryptedKey: encryptKey('AIza-demo-key-1'),
      limits: {
        requestsPerDay: 500,
        tokensPerDay: 50000,
        costPerDay: 25
      }
    }
  ]

  for (const keyData of sampleKeys) {
    const key = await prisma.aIProviderKey.create({
      data: {
        providerId: keyData.providerId,
        name: keyData.name,
        keyHash: hashKey(keyData.encryptedKey),
        encryptedKey: keyData.encryptedKey,
        tier: keyData.tier,
        limits: keyData.limits,
        isActive: true
      }
    })

    console.log(`🔑 Created provider key: ${key.name}`)
  }

  console.log('🎉 AI Provider System seeded successfully!')
  console.log('\n📊 Summary:')
  console.log(`- ${providers.length} AI providers configured`)
  console.log(`- ${sampleKeys.length} provider keys added`)
  console.log(`- Circuit breakers enabled`)
  console.log(`- Health monitoring active`)
  console.log('\n🚀 Next steps:')
  console.log('1. Add real API keys to .env file')
  console.log('2. Test provider connections')
  console.log('3. Start using the AI generation system')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding AI Provider System:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
