/**
 * Multi-turn Conversation Manager with Context Compression
 * 
 * Maintains conversation history per project with intelligent context compression
 * for long sessions to stay within token limits while preserving important context
 */

export interface ConversationMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  metadata?: {
    tokens?: number
    generationId?: string
    feedback?: string
    quality?: number
  }
}

export interface ConversationSession {
  id: string
  projectId?: string
  user_id: string
  messages: ConversationMessage[]
  contextCompression?: string
  summaryPoints: string[]
  startedAt: Date
  lastActiveAt: Date
  metadata: {
    totalTurns: number
    totalTokens: number
    averageQuality: number
    userPreferences: Record<string, any>
  }
}

export interface ContextCompressionConfig {
  maxMessages: number
  maxTokens: number
  compressionThreshold: number
  preserveLastMessages: number
  summaryPrompt: string
}

/**
 * Conversation Manager Class
 */
export class ConversationManager {
  private readonly DEFAULT_CONFIG: ContextCompressionConfig = {
    maxMessages: 20,
    maxTokens: 8000,
    compressionThreshold: 15,
    preserveLastMessages: 5,
    summaryPrompt: `Summarize the following conversation while preserving:
1. User's main goals and requirements
2. Key design decisions and preferences
3. Important feedback and iterations
4. Technical constraints and specifications
5. Any specific styling or functionality requirements

Keep the summary concise but comprehensive, focusing on information that would be needed to continue the conversation effectively.`
  }

  /**
   * Create a new conversation session
   */
  async createSession(
    user_id: string,
    projectId?: string,
    initialMessage?: ConversationMessage
  ): Promise<ConversationSession> {
    const session: ConversationSession = {
      id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      projectId,
      user_id: user_id,
      messages: initialMessage ? [initialMessage] : [],
      summaryPoints: [],
      startedAt: new Date(),
      lastActiveAt: new Date(),
      metadata: {
        totalTurns: initialMessage ? 1 : 0,
        totalTokens: initialMessage?.metadata?.tokens || 0,
        averageQuality: 0,
        userPreferences: {}
      }
    }

    // Save to database
    await this.saveSession(session)
    return session
  }

  /**
   * Add a message to the conversation
   */
  async addMessage(
    sessionId: string,
    message: Omit<ConversationMessage, 'id' | 'timestamp'>
  ): Promise<ConversationSession> {
    let session = await this.getSession(sessionId)
    if (!session) {
      throw new Error('Session not found')
    }

    const newMessage: ConversationMessage = {
      ...message,
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date()
    }

    session.messages.push(newMessage)
    session.lastActiveAt = new Date()
    session.metadata.totalTurns = Math.floor(session.messages.length / 2)

    // Update metadata
    if (newMessage.metadata?.tokens) {
      session.metadata.totalTokens += newMessage.metadata.tokens
    }

    if (newMessage.metadata?.quality) {
      const qualities = session.messages
        .filter(m => m.metadata?.quality)
        .map(m => m.metadata!.quality!)
      session.metadata.averageQuality = qualities.reduce((a, b) => a + b, 0) / qualities.length
    }

    // Check if context compression is needed
    if (this.shouldCompressContext(session)) {
      session = await this.compressContext(session)
    }

    await this.saveSession(session)
    return session
  }

  /**
   * Get conversation session
   */
  async getSession(sessionId: string): Promise<ConversationSession | null> {
    // In a real implementation, this would query the database
    // For now, return null to indicate database dependency
    return null
  }

  /**
   * Get conversation history formatted for AI
   */
  async getConversationHistory(
    sessionId: string,
    includeSystemMessages = true
  ): Promise<ConversationMessage[]> {
    const session = await this.getSession(sessionId)
    if (!session) {
      return []
    }

    let messages = [...session.messages]

    // Filter system messages if requested
    if (!includeSystemMessages) {
      messages = messages.filter(m => m.role !== 'system')
    }

    return messages
  }

  /**
   * Get compressed context for AI generation
   */
  async getCompressedContext(sessionId: string): Promise<{
    messages: ConversationMessage[]
    compression: string | null
    summary: string[]
  }> {
    const session = await this.getSession(sessionId)
    if (!session) {
      return { messages: [], compression: null, summary: [] }
    }

    const messages = [...session.messages]
    const compression = session.contextCompression || null
    const summary = session.summaryPoints

    return { messages, compression, summary }
  }

  /**
   * Generate conversation diff summary
   */
  async generateDiffSummary(
    sessionId: string,
    fromTurn: number,
    toTurn: number
  ): Promise<string> {
    const session = await this.getSession(sessionId)
    if (!session) {
      return ''
    }

    const relevantMessages = session.messages.slice(fromTurn * 2, toTurn * 2)
    
    if (relevantMessages.length === 0) {
      return 'No changes found in this period.'
    }

    const userMessages = relevantMessages.filter(m => m.role === 'user')
    const assistantMessages = relevantMessages.filter(m => m.role === 'assistant')

    let summary = `Changes from turn ${fromTurn} to ${toTurn}:\n\n`

    if (userMessages.length > 0) {
      summary += 'User requests:\n'
      userMessages.forEach((msg, i) => {
        summary += `${i + 1}. ${this.truncateText(msg.content, 100)}\n`
      })
      summary += '\n'
    }

    if (assistantMessages.length > 0) {
      summary += 'Generated responses:\n'
      assistantMessages.forEach((msg, i) => {
        summary += `${i + 1}. ${this.truncateText(msg.content, 100)}\n`
      })
    }

    return summary
  }

  /**
   * Extract user preferences from conversation
   */
  async extractUserPreferences(sessionId: string): Promise<Record<string, any>> {
    const session = await this.getSession(sessionId)
    if (!session) {
      return {}
    }

    const preferences: Record<string, any> = {}

    // Analyze user messages for preferences
    const userMessages = session.messages.filter(m => m.role === 'user')
    
    // Extract color preferences
    const colorKeywords = ['blue', 'red', 'green', 'dark', 'light', 'gold', 'black', 'white']
    const mentionedColors = colorKeywords.filter(color =>
      userMessages.some(msg => msg.content.toLowerCase().includes(color))
    )
    if (mentionedColors.length > 0) {
      preferences.colors = mentionedColors
    }

    // Extract style preferences
    const styleKeywords = ['modern', 'minimal', 'bold', 'elegant', 'clean', 'professional']
    const mentionedStyles = styleKeywords.filter(style =>
      userMessages.some(msg => msg.content.toLowerCase().includes(style))
    )
    if (mentionedStyles.length > 0) {
      preferences.styles = mentionedStyles
    }

    // Extract framework preferences
    const frameworks = ['html', 'react', 'vue', 'nextjs']
    const mentionedFrameworks = frameworks.filter(framework =>
      userMessages.some(msg => msg.content.toLowerCase().includes(framework))
    )
    if (mentionedFrameworks.length > 0) {
      preferences.frameworks = mentionedFrameworks
    }

    // Extract feedback patterns
    const negativeKeywords = ['too', 'not enough', 'remove', 'fix', 'wrong', 'bad']
    const positiveKeywords = ['good', 'great', 'perfect', 'love', 'excellent', 'nice']
    
    const negativeFeedback = userMessages.filter(msg =>
      negativeKeywords.some(keyword => msg.content.toLowerCase().includes(keyword))
    ).length
    
    const positiveFeedback = userMessages.filter(msg =>
      positiveKeywords.some(keyword => msg.content.toLowerCase().includes(keyword))
    ).length

    if (negativeFeedback > 0 || positiveFeedback > 0) {
      preferences.feedbackRatio = positiveFeedback / (negativeFeedback + positiveFeedback)
    }

    return preferences
  }

  /**
   * Check if context compression is needed
   */
  private shouldCompressContext(session: ConversationSession): boolean {
    return (
      session.messages.length > this.DEFAULT_CONFIG.maxMessages ||
      session.metadata.totalTokens > this.DEFAULT_CONFIG.maxTokens
    )
  }

  /**
   * Compress conversation context
   */
  private async compressContext(session: ConversationSession): Promise<ConversationSession> {
    const config = this.DEFAULT_CONFIG
    
    // Keep the last N messages
    const recentMessages = session.messages.slice(-config.preserveLastMessages)
    
    // Get messages to compress
    const messagesToCompress = session.messages.slice(0, -config.preserveLastMessages)
    
    if (messagesToCompress.length === 0) {
      return session
    }

    // Create compression text
    const compressionText = await this.createCompression(messagesToCompress)
    
    // Extract summary points
    const summaryPoints = await this.extractSummaryPoints(messagesToCompress)
    
    // Update session
    session.messages = recentMessages
    session.contextCompression = compressionText
    session.summaryPoints = summaryPoints
    
    return session
  }

  /**
   * Create compression from messages
   */
  private async createCompression(messages: ConversationMessage[]): Promise<string> {
    // In a real implementation, this would use AI to summarize
    // For now, create a simple summary
    const userMessages = messages.filter(m => m.role === 'user')
    const assistantMessages = messages.filter(m => m.role === 'assistant')

    let compression = `Conversation Summary (${messages.length} messages):\n\n`
    
    if (userMessages.length > 0) {
      compression += 'User Requirements:\n'
      userMessages.forEach((msg, i) => {
        compression += `${i + 1}. ${this.truncateText(msg.content, 80)}\n`
      })
      compression += '\n'
    }

    if (assistantMessages.length > 0) {
      compression += 'Generated Solutions:\n'
      assistantMessages.forEach((msg, i) => {
        compression += `${i + 1}. ${this.truncateText(msg.content, 80)}\n`
      })
    }

    return compression
  }

  /**
   * Extract summary points from messages
   */
  private async extractSummaryPoints(messages: ConversationMessage[]): Promise<string[]> {
    const points: string[] = []
    
    // Extract key requirements from user messages
    const userMessages = messages.filter(m => m.role === 'user')
    userMessages.forEach(msg => {
      // Look for requirement indicators
      if (msg.content.toLowerCase().includes('i want')) {
        const requirement = msg.content.match(/i want[^.!?]+/i)?.[0]
        if (requirement) points.push(`Requirement: ${requirement}`)
      }
      
      if (msg.content.toLowerCase().includes('make it')) {
        const instruction = msg.content.match(/make it[^.!?]+/i)?.[0]
        if (instruction) points.push(`Instruction: ${instruction}`)
      }
    })

    // Extract feedback patterns
    const feedbackMessages = messages.filter(m => 
      m.content.toLowerCase().includes('change') ||
      m.content.toLowerCase().includes('fix') ||
      m.content.toLowerCase().includes('add')
    )
    
    if (feedbackMessages.length > 0) {
      points.push(`User provided ${feedbackMessages.length} feedback requests`)
    }

    return points
  }

  /**
   * Save session to database
   */
  private async saveSession(session: ConversationSession): Promise<void> {
    // In a real implementation, this would save to database
    // For now, this is a placeholder
    console.log('Saving session:', session.id)
  }

  /**
   * Truncate text to specified length
   */
  private truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength - 3) + '...'
  }

  /**
   * Get conversation statistics
   */
  async getConversationStats(sessionId: string): Promise<{
    totalMessages: number
    totalTurns: number
    totalTokens: number
    averageQuality: number
    sessionDuration: number
    messagesPerTurn: number
  }> {
    const session = await this.getSession(sessionId)
    if (!session) {
      return {
        totalMessages: 0,
        totalTurns: 0,
        totalTokens: 0,
        averageQuality: 0,
        sessionDuration: 0,
        messagesPerTurn: 0
      }
    }

    const sessionDuration = session.lastActiveAt.getTime() - session.startedAt.getTime()
    const messagesPerTurn = session.metadata.totalTurns > 0 
      ? session.messages.length / session.metadata.totalTurns 
      : 0

    return {
      totalMessages: session.messages.length,
      totalTurns: session.metadata.totalTurns,
      totalTokens: session.metadata.totalTokens,
      averageQuality: session.metadata.averageQuality,
      sessionDuration,
      messagesPerTurn
    }
  }
}

/**
 * Conversation Context Builder
 */
export class ConversationContextBuilder {
  private conversationManager: ConversationManager

  constructor() {
    this.conversationManager = new ConversationManager()
  }

  /**
   * Build context for AI generation including conversation history
   */
  async buildGenerationContext(
    sessionId: string,
    currentPrompt: string
  ): Promise<{
    systemPrompt: string
    messages: ConversationMessage[]
    contextSummary: string
    userPreferences: Record<string, any>
  }> {
    const compressed = await this.conversationManager.getCompressedContext(sessionId)
    const preferences = await this.conversationManager.extractUserPreferences(sessionId)

    let systemPrompt = 'You are continuing a conversation with the user.\n\n'
    
    if (compressed.compression) {
      systemPrompt += `PREVIOUS CONVERSATION CONTEXT:\n${compressed.compression}\n\n`
    }

    if (compressed.summary.length > 0) {
      systemPrompt += `KEY POINTS FROM CONVERSATION:\n${compressed.summary.join('\n')}\n\n`
    }

    if (Object.keys(preferences).length > 0) {
      systemPrompt += `USER PREFERENCES DETECTED:\n${JSON.stringify(preferences, null, 2)}\n\n`
    }

    systemPrompt += `Current request from user: ${currentPrompt}\n\n`
    systemPrompt += 'Please respond to the current request while considering the conversation history and user preferences.'

    return {
      systemPrompt,
      messages: compressed.messages,
      contextSummary: compressed.compression || '',
      userPreferences: preferences
    }
  }

  /**
   * Generate "what changed" summary between turns
   */
  async generateChangeSummary(
    sessionId: string,
    previousTurn: number,
    currentTurn: number
  ): Promise<string> {
    return await this.conversationManager.generateDiffSummary(
      sessionId,
      previousTurn,
      currentTurn
    )
  }
}

export default {
  ConversationManager,
  ConversationContextBuilder
}
