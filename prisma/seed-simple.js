const { PrismaClient } = require('@prisma/client')
const { createHash } = require('crypto')

const prisma = new PrismaClient()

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
        }
      }
    }
  ]

  for (const providerData of providers) {
    try {
      // First check if provider exists
      const existingProvider = await prisma.aIProvider.findFirst({
        where: { type: providerData.type }
      })

      let provider;
      if (existingProvider) {
        // Update existing
        provider = await prisma.aIProvider.update({
          where: { id: existingProvider.id },
          data: {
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
          }
        })
      } else {
        // Create new
        provider = await prisma.aIProvider.create({
          data: {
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
      }

      console.log(`✅ Created/updated provider: ${provider.name}`)
    } catch (error) {
      console.error(`❌ Failed to create provider ${providerData.name}:`, error)
    }
  }

  console.log('🎉 AI Provider System seeded successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding AI Provider System:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
