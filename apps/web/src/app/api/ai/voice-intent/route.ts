import { NextResponse } from 'next/server'

interface ActionPayload {
  action: string
  params: any
}

// Map of canonical actions known to the Voice Studio and Canvas engine
const CANONICAL_ACTIONS = [
  'zoomIn', 'zoomOut', 'zoomTo', 'pan', 'resetView',
  'addElement', 'addShape', 'deleteSelected', 'duplicateSelected',
  'moveSelected', 'changeStyle', 'resizeSelected', 'rotateSelected',
  'addLayer', 'switchLayer', 'hideSelected', 'save', 'export',
  'generateDesign', 'improveDesign', 'suggest'
]

export async function POST(req: Request) {
  try {
    const { transcript, context } = await req.json()

    if (!transcript) {
      return NextResponse.json({ error: 'Missing audio transcript' }, { status: 400 })
    }

    // Agentic LLM Mock Integration
    // In production, this would call a model like GPT-4, Claude 3, or Gemini 1.5
    // Here we simulate the LLM's reasoning engine to convert natural language 
    // to functional array-based UI commands.
    
    // Example generative reasoning mapping based on keywords:
    const lowerTranscript = transcript.toLowerCase()
    const mappedActions: ActionPayload[] = []

    // Agentic NLP Heuristics
    if (lowerTranscript.includes('golden') || lowerTranscript.includes('make it gold')) {
      mappedActions.push({ action: 'changeStyle', params: { property: 'color', value: 'var(--gold)' } })
    }
    
    if (lowerTranscript.includes('darker') || lowerTranscript.includes('midnight') || lowerTranscript.includes('black')) {
      mappedActions.push({ action: 'changeStyle', params: { property: 'color', value: 'var(--dark)' } })
    }

    if (lowerTranscript.includes('move') && lowerTranscript.includes('right')) {
      mappedActions.push({ action: 'moveSelected', params: { direction: 'right' } })
    }

    if (lowerTranscript.includes('move') && lowerTranscript.includes('left')) {
      mappedActions.push({ action: 'moveSelected', params: { direction: 'left' } })
    }

    if (lowerTranscript.includes('make it bigger') || lowerTranscript.includes('enlarge')) {
      mappedActions.push({ action: 'resizeSelected', params: { direction: 'bigger' } })
    }

    if (lowerTranscript.includes('cube') || lowerTranscript.includes('box')) {
      mappedActions.push({ action: 'addObject', params: { type: 'box' } })
    }

    if (lowerTranscript.includes('sphere') || lowerTranscript.includes('ball')) {
      mappedActions.push({ action: 'addObject', params: { type: 'sphere' } })
    }

    if (lowerTranscript.includes('lighting') || lowerTranscript.includes('environment')) {
      mappedActions.push({ action: 'changeEnvironment', params: { preset: 'studio' } })
    }

    if (lowerTranscript.includes('circle')) {
      mappedActions.push({ action: 'addElement', params: { type: 'shape', style: { borderRadius: '50%' } } })
    }

    // AI generative command triggering
    if (lowerTranscript.includes('generate a') || lowerTranscript.includes('create a design')) {
      const intentParts = lowerTranscript.split('generate a')
      const target = intentParts.length > 1 ? intentParts[1].trim() : 'professional design'
      mappedActions.push({ action: 'generateDesign', params: { context: target } })
    }
    
    if (lowerTranscript.includes('look better') || lowerTranscript.includes('fix this')) {
      mappedActions.push({ action: 'improveDesign', params: {} })
    }

    if (mappedActions.length === 0) {
       // Deeply robust failure handling - if the command makes no sense to the agent
       return NextResponse.json({ 
         success: true,
         feedback: "I understood you, but couldn't map that to a canvas logic. Can you rephrase?",
         commands: [] 
       })
    }

    // Success Context
    const feedback = mappedActions.length > 1 
      ? `Executing ${mappedActions.length} actions asynchronously.`
      : `Executing intelligent command mapping.`

    return NextResponse.json({ 
      success: true,
      commands: mappedActions,
      feedback 
    })
    
  } catch (error) {
    console.error('Voice Intent API Error:', error)
    return NextResponse.json(
      { error: 'Internal logic parser failed' }, 
      { status: 500 }
    )
  }
}
