import { db } from '@designos/db';
import { MemoryTier, IMemoryTier, ReasoningMemoryEntry } from './types';

/**
 * Tier 4: Reasoning Memory (Trace)
 * 
 * Handles trace logs and chain-of-thought persistence.
 * Allows the system to review past decisions and improve over time.
 */
export class ReasoningMemory implements IMemoryTier {
  public tier = MemoryTier.REASONING;

  /**
   * Log a new reasoning step
   * data: { sessionId: string, step: string, reasoning: string, outcome?: string, metadata?: Record<string, any> }
   */
  async set(userId: string, data: { 
    sessionId: string; 
    step: string; 
    reasoning: string; 
    outcome?: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    const { sessionId, step, reasoning, outcome, metadata } = data;

    await db.reasoningMemory.create({
      data: {
        sessionId,
        step,
        reasoning,
        outcome,
        createdAt: new Date()
      }
    });

    // Note: In a future phase, we might want to evaluate this reasoning 
    // against the final outcome to "learn" from it.
  }

  /**
   * Get reasoning history for a specific session
   */
  async get(userId: string, sessionId: string): Promise<ReasoningMemoryEntry[]> {
    const entries = await db.reasoningMemory.findMany({
      where: {
        sessionId
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    return entries.map(e => ({
      id: e.id,
      userId, // userId isn't strictly in the current schema for reasoning_memory but sessionId identifies it
      sessionId: e.sessionId,
      step: e.step,
      reasoning: e.reasoning,
      outcome: e.outcome || undefined,
      createdAt: e.createdAt
    }));
  }

  /**
   * Get reasoning context as formatted text
   */
  async getTrace(sessionId: string): Promise<string> {
    const entries = await db.reasoningMemory.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' }
    });

    if (entries.length === 0) return '';

    return entries
      .map(e => `[Step: ${e.step}]\nReasoning: ${e.reasoning}${e.outcome ? `\nOutcome: ${e.outcome}` : ''}`)
      .join('\n\n');
  }
}

export default new ReasoningMemory();
