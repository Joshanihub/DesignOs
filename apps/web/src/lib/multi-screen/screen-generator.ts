import { AIProvider } from '@prisma/client'
import Anthropic from '@anthropic-ai/sdk'
import OpenAI from 'openai'

export interface ScreenDefinition {
  id: string
  name: string
  type: 'mobile' | 'tablet' | 'desktop' | 'wearable'
  description: string
  elements: ScreenElement[]
  flow: string[]
  interactions: Interaction[]
}

export interface ScreenElement {
  id: string
  type: 'component' | 'text' | 'image' | 'button' | 'input' | 'navigation'
  content: string
  style: Record<string, any>
  position: { x: number; y: number }
  size: { width: number; height: number }
}

export interface Interaction {
  id: string
  trigger: 'click' | 'hover' | 'scroll' | 'swipe'
  action: string
  targetScreen: string
  animation: string
}

export interface UserJourney {
  id: string
  name: string
  description: string
  screens: ScreenDefinition[]
  flows: FlowConnection[]
}

export interface FlowConnection {
  from: string
  to: string
  type: 'navigation' | 'action' | 'conditional'
  condition?: string
}

export class MultiScreenGenerator {
  private anthropicClient: Anthropic
  private openaiClient: OpenAI
  
  constructor() {
    this.anthropicClient = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    })
    
    this.openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  }
  
  /**
   * Generate complete user journey with multiple connected screens
   */
  async generateUserJourney(
    prompt: string,
    screenCount: number = 5,
    targetPlatform: 'mobile' | 'web' | 'desktop' = 'mobile'
  ): Promise<UserJourney> {
    const systemPrompt = `You are a world-class UX/UI designer generating a complete user journey for ${targetPlatform} applications.

Generate ${screenCount} interconnected screens that tell a cohesive story and solve real user problems.

Requirements:
1. Each screen must serve a specific purpose in the user journey
2. Maintain consistent design language across all screens
3. Include proper navigation patterns for ${targetPlatform}
4. Add micro-interactions and transitions
5. Consider accessibility and responsive design
6. Follow modern design principles (no outdated patterns)

Output Format:
- Screen 1: [Name] - [Purpose]
- Screen 2: [Name] - [Purpose] 
- Continue for all ${screenCount} screens
- Flow connections between screens
- Interaction details and animations

Focus on creating an exceptional user experience that rivals top design agencies.`

    try {
      const response = await this.anthropicClient.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4000,
        messages: [
          {
            role: 'user',
            content: `Generate a complete ${screenCount}-screen user journey for: ${prompt}`
          }
        ],
        system: systemPrompt
      })
      
      const journey = this.parseJourneyResponse(response.content[0].type === 'text' ? response.content[0].text : '', screenCount)
      return journey
      
    } catch (error) {
      console.error('Error generating user journey:', error)
      throw new Error('Failed to generate user journey')
    }
  }
  
  /**
   * Generate individual screen with specific requirements
   */
  async generateScreen(
    description: string,
    screenType: 'mobile' | 'tablet' | 'desktop' | 'web',
    context?: string,
    existingScreens?: ScreenDefinition[]
  ): Promise<ScreenDefinition> {
    const systemPrompt = `You are a senior UI/UX designer creating exceptional screen designs.

Generate a ${screenType} screen based on: ${description}

Requirements:
- Modern, clean design with excellent visual hierarchy
- Proper spacing and typography
- Interactive elements with clear affordances
- Accessibility-compliant (WCAG 2.2 AA)
- Responsive design patterns
- Micro-interactions and hover states
- Professional color scheme and consistency

${context ? `Context: ${context}` : ''}
${existingScreens ? `Maintain consistency with existing screens: ${existingScreens.map(s => s.name).join(', ')}` : ''}

Output detailed screen specification with elements, positions, and styles.`

    try {
      const response = await this.anthropicClient.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: `Generate a ${screenType} screen: ${description}`
          }
        ],
        system: systemPrompt
      })
      
      const screen = this.parseScreenResponse(response.content[0].type === 'text' ? response.content[0].text : '', screenType)
      return screen
      
    } catch (error) {
      console.error('Error generating screen:', error)
      throw new Error('Failed to generate screen')
    }
  }
  
  /**
   * Generate flow connections between screens
   */
  async generateFlows(
    screens: ScreenDefinition[],
    journeyGoal: string
  ): Promise<FlowConnection[]> {
    const systemPrompt = `You are a UX flow expert creating logical connections between app screens.

Given these screens: ${screens.map(s => `${s.name} (${s.type})`).join(', ')}

Create optimal user flows to achieve: ${journeyGoal}

Requirements:
1. Minimize steps to reach goal
2. Create intuitive navigation paths
3. Include error states and edge cases
4. Add conditional flows when needed
5. Consider user mental models
6. Optimize for ${screens[0]?.type || 'mobile'} interactions

Output flow connections with:
- From screen → To screen
- Connection type (navigation/action/conditional)
- Trigger conditions
- User interaction patterns`

    try {
      const response = await this.anthropicClient.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1500,
        messages: [
          {
            role: 'user',
            content: `Generate user flows for: ${journeyGoal}\n\nScreens: ${JSON.stringify(screens, null, 2)}`
          }
        ],
        system: systemPrompt
      })
      
      const flows = this.parseFlowsResponse(response.content[0].type === 'text' ? response.content[0].text : '')
      return flows
      
    } catch (error) {
      console.error('Error generating flows:', error)
      throw new Error('Failed to generate user flows')
    }
  }
  
  /**
   * Generate interactive prototype connections
   */
  async generateInteractions(
    screens: ScreenDefinition[],
    flows: FlowConnection[]
  ): Promise<Interaction[]> {
    const systemPrompt = `You are an interaction design expert creating micro-interactions for app prototypes.

For these screens and flows, generate detailed interactions:

Screens: ${JSON.stringify(screens, null, 2)}
Flows: ${JSON.stringify(flows, null, 2)}

Requirements:
1. Natural gesture patterns for ${screens[0]?.type || 'mobile'}
2. Smooth transitions and animations
3. Clear visual feedback
4. Loading states and micro-interactions
5. Error handling and edge cases
6. Accessibility considerations

Output interaction specifications with:
- Trigger type (click/hover/scroll/swipe)
- Target and destination
- Animation details
- Timing and easing
- Visual feedback`

    try {
      const response = await this.anthropicClient.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: `Generate interactions for screens and flows`
          }
        ],
        system: systemPrompt
      })
      
      const interactions = this.parseInteractionsResponse(response.content[0].type === 'text' ? response.content[0].text : '')
      return interactions
      
    } catch (error) {
      console.error('Error generating interactions:', error)
      throw new Error('Failed to generate interactions')
    }
  }
  
  /**
   * Generate responsive variations for different screen sizes
   */
  async generateResponsiveVariations(
    baseScreen: ScreenDefinition
  ): Promise<{ mobile: ScreenDefinition; tablet: ScreenDefinition; desktop: ScreenDefinition }> {
    const systemPrompt = `You are a responsive design expert creating adaptive layouts.

Base screen: ${JSON.stringify(baseScreen, null, 2)}

Generate responsive variations for:
1. Mobile (320px - 768px)
2. Tablet (768px - 1024px)  
3. Desktop (1024px+)

Requirements:
- Maintain design consistency across breakpoints
- Optimize content hierarchy for each size
- Adjust navigation patterns appropriately
- Consider touch vs mouse interactions
- Preserve functionality while adapting layout

Output three complete screen specifications with adapted elements and layouts.`

    try {
      const response = await this.anthropicClient.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 2500,
        messages: [
          {
            role: 'user',
            content: `Generate responsive variations for screen: ${baseScreen.name}`
          }
        ],
        system: systemPrompt
      })
      
      const variations = this.parseResponsiveResponse(response.content[0].type === 'text' ? response.content[0].text : '')
      return variations
      
    } catch (error) {
      console.error('Error generating responsive variations:', error)
      throw new Error('Failed to generate responsive variations')
    }
  }
  
  // Helper methods for parsing AI responses
  private parseJourneyResponse(response: string, screenCount: number): UserJourney {
    // Parse the structured response into UserJourney object
    const lines = response.split('\n').filter(line => line.trim())
    
    const screens: ScreenDefinition[] = []
    const flows: FlowConnection[] = []
    
    let currentScreen: Partial<ScreenDefinition> | null = null
    
    for (const line of lines) {
      if (line.includes('Screen')) {
        if (currentScreen) {
          screens.push(currentScreen as ScreenDefinition)
        }
        
        const match = line.match(/Screen \d+: (.+?) - (.+)/)
        if (match) {
          currentScreen = {
            id: `screen-${screens.length + 1}`,
            name: match[1]?.trim() || '',
            type: 'mobile', // Default, should be inferred from context
            description: match[2]?.trim() || '',
            elements: [],
            flow: [],
            interactions: []
          }
        }
      } else if (line.includes('Flow:') || line.includes('→')) {
        // Parse flow connections
        const flowMatch = line.match(/(.+?) → (.+)/)
        if (flowMatch) {
          flows.push({
            from: flowMatch[1]?.trim() || '',
            to: flowMatch[2]?.trim() || '',
            type: 'navigation'
          })
        }
      }
    }
    
    if (currentScreen) {
      screens.push(currentScreen as ScreenDefinition)
    }
    
    return {
      id: `journey-${Date.now()}`,
      name: 'Generated User Journey',
      description: `AI-generated journey with ${screenCount} screens`,
      screens,
      flows
    }
  }
  
  private parseScreenResponse(response: string, screenType: string): ScreenDefinition {
    // Parse screen definition from AI response
    return {
      id: `screen-${Date.now()}`,
      name: 'Generated Screen',
      type: screenType as 'mobile' | 'tablet' | 'desktop',
      description: response,
      elements: [],
      flow: [],
      interactions: []
    }
  }
  
  private parseFlowsResponse(response: string): FlowConnection[] {
    // Parse flow connections from AI response
    const flows: FlowConnection[] = []
    const lines = response.split('\n').filter(line => line.trim())
    
    for (const line of lines) {
      if (line.includes('→')) {
        const match = line.match(/(.+?) → (.+)/)
        if (match) {
          flows.push({
            from: match[1]?.trim() || '',
            to: match[2]?.trim() || '',
            type: 'navigation'
          })
        }
      }
    }
    
    return flows
  }
  
  private parseInteractionsResponse(response: string): Interaction[] {
    // Parse interaction specifications from AI response
    const interactions: Interaction[] = []
    const lines = response.split('\n').filter(line => line.trim())
    
    for (const line of lines) {
      if (line.includes('Interaction:')) {
        // Parse interaction details
        interactions.push({
          id: `interaction-${interactions.length + 1}`,
          trigger: 'click', // Default
          action: line,
          targetScreen: '',
          animation: 'fade'
        })
      }
    }
    
    return interactions
  }
  
  private parseResponsiveResponse(response: string): { mobile: ScreenDefinition; tablet: ScreenDefinition; desktop: ScreenDefinition } {
    // Parse responsive variations from AI response
    const lines = response.split('\n').filter(line => line.trim())
    
    const variations = {
      mobile: { id: '', name: '', type: 'mobile' as const, description: '', elements: [], flow: [], interactions: [] },
      tablet: { id: '', name: '', type: 'tablet' as const, description: '', elements: [], flow: [], interactions: [] },
      desktop: { id: '', name: '', type: 'desktop' as const, description: '', elements: [], flow: [], interactions: [] }
    }
    
    let currentType: 'mobile' | 'tablet' | 'desktop' = 'mobile'
    
    for (const line of lines) {
      if (line.includes('Mobile:')) {
        currentType = 'mobile'
      } else if (line.includes('Tablet:')) {
        currentType = 'tablet'
      } else if (line.includes('Desktop:')) {
        currentType = 'desktop'
      }
      
      // Extract screen details for current type
      if (line.includes('Screen:') && currentType) {
        const match = line.match(/Screen: (.+)/)
        if (match) {
          variations[currentType].name = match[1]?.trim() || ''
          variations[currentType].description = match[1]?.trim() || ''
        }
      }
    }
    
    return variations
  }
}
