import { NextRequest } from 'next/server'
import { withAPI, createSuccessResponse, createErrorResponse } from '@/lib/api-wrapper'
import Replicate from 'replicate'
import { REPLICATE_MODELS } from '@/lib/flow-system'

export const POST = withAPI(async (req: NextRequest, context) => {
  if (!context.user?.id) {
    return createErrorResponse('User authentication required', 401)
  }

  const { model, prompt, options } = await req.json()

  if (!prompt) {
    return createErrorResponse('Prompt is required', 400)
  }

  // Initialize Replicate client
  const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN,
  })

  if (!process.env.REPLICATE_API_TOKEN) {
    return createErrorResponse('Replicate API token not configured', 500)
  }

  // Get model configuration from centralized flow-system
  const modelConfig = REPLICATE_MODELS.find(m => m.id === model)
  if (!modelConfig) {
    return createErrorResponse('Model not supported', 400)
  }

  try {
    // Merge default inputs with user options
    const inputs = {
      ...modelConfig.defaultInputs,
      prompt: prompt.trim(),
      ...options
    }

    // Remove undefined values
    Object.keys(inputs).forEach(key => {
      if (inputs[key as keyof typeof inputs] === undefined) {
        delete inputs[key as keyof typeof inputs]
      }
    })

    console.log(`[DesignOS] Generating image with ${model}:`, {
      prompt: prompt.substring(0, 50) + '...',
      user: context.user.id
    })

    // Run the model
    const startTime = Date.now()
    const output = await replicate.run(model as any, {
      input: inputs
    })
    const duration = Date.now() - startTime

    // Handle different output formats
    let result
    if (Array.isArray(output)) {
      result = {
        type: 'array',
        data: output,
        count: output.length
      }
    } else if (typeof output === 'object' && output !== null) {
      result = {
        type: 'object',
        data: output
      }
    } else {
      result = {
        type: 'string',
        data: output
      }
    }

    return createSuccessResponse({
      model,
      output: result,
      duration,
      metadata: {
        modelConfig: {
          name: modelConfig.name,
          provider: modelConfig.provider
        },
        inputs: Object.keys(inputs)
      }
    })
  } catch (error: any) {
    console.error('Replicate API error:', error)
    
    // Handle specific Replicate errors
    const errorMessage = error.message || 'Failed to generate image'
    let status = 500

    if (errorMessage.includes('401') || errorMessage.includes('unauthorized')) {
      status = 401
    } else if (errorMessage.includes('429') || errorMessage.includes('rate limit')) {
      status = 429
    } else if (errorMessage.includes('quota')) {
      status = 402
    }

    return createErrorResponse(errorMessage, status, error)
  }
}, {
  flowType: 'ai-generator',
  requireAuth: true,
  rateLimit: { max: 20, windowMs: 60000 }
})

export const GET = withAPI(async () => {
  return createSuccessResponse({
    models: REPLICATE_MODELS.map(m => ({
      id: m.id,
      name: m.name,
      description: m.description,
      pricing: m.pricing
    }))
  })
}, {
  requireAuth: true
})
