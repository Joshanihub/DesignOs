import { NextRequest, NextResponse } from 'next/server'
import { withAPI, createSuccessResponse, createErrorResponse } from '@/lib/api-wrapper'
import { styleLearningEngine } from '@/lib/ai/style-learning-engine'

export const GET = withAPI(async (req: NextRequest, context) => {
  if (!context.user?.id) {
    return createErrorResponse('Unauthorized', 401)
  }

  try {
    const promptInstructions = await styleLearningEngine.getPersonalizedInstructions(context.user.id)
    return createSuccessResponse({
      personalizedInstructions: promptInstructions,
      userId: context.user.id
    })
  } catch (error) {
    console.error('Error fetching style profile:', error)
    return createErrorResponse('Failed to fetch style profile', 500)
  }
}, {
  flowType: 'ai-generator',
  requireAuth: true
})

export const POST = withAPI(async (req: NextRequest, context) => {
  if (!context.user?.id) {
    return createErrorResponse('Unauthorized', 401)
  }

  const { type, data } = await req.json()

  try {
    if (type === 'learning_signal') {
      const profile = await styleLearningEngine.processLearningSignal(context.user.id, data)
      return createSuccessResponse({
        profile,
        message: 'Style DNA updated successfully'
      })
    }

    if (type === 'clone_style') {
      const { sourceProfileId, mode } = data
      const result = await styleLearningEngine.cloneStyleDNA(context.user.id, sourceProfileId, mode)
      return createSuccessResponse({
        result,
        message: 'Style DNA cloned successfully'
      })
    }

    return createErrorResponse('Invalid action type', 400)
  } catch (error: any) {
    console.error('Error processing style action:', error)
    return createErrorResponse(error.message || 'Action failed', 500)
  }
}, {
  flowType: 'ai-generator',
  requireAuth: true
})
