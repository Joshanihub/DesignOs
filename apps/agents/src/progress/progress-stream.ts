/**
 * DesignOS Agent Streaming Progress System
 * 
 * This file implements the streaming progress reporting system that provides
 * real-time updates to the UI during agent execution.
 */

import { z } from 'zod';
import { AgentMessage, AgentContext } from '../core/agent';

// Progress Types
export interface ProgressStream {
  id: string;
  session_id: string;
  user_id: string;
  status: 'idle' | 'starting' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled';
  start_time: Date;
  current_step?: number;
  total_steps?: number;
  current_phase?: string;
  progress_percentage: number;
  messages: ProgressMessage[];
  metadata: Record<string, any>;
}

export interface ProgressMessage {
  id: string;
  type: AgentMessage['type'];
  content: string;
  timestamp: Date;
  step_name?: string;
  step_number?: number;
  phase?: string;
  progress?: number;
  metadata?: Record<string, any>;
  severity?: 'info' | 'warning' | 'error' | 'success';
}

interface QueuedMessage extends ProgressMessage {
  streamId: string;
}

export interface ProgressUpdate {
  stream_id: string;
  type: 'status' | 'message' | 'step' | 'phase' | 'progress' | 'completion';
  data: any;
  timestamp: Date;
}

export interface ProgressSubscription {
  id: string;
  stream_id: string;
  callback: (message: ProgressMessage) => void;
  filter?: (message: ProgressMessage) => boolean;
  created_at: Date;
  active: boolean;
}

// Progress Stream Manager Class
export class ProgressStreamManager {
  private streams: Map<string, ProgressStream> = new Map();
  private subscriptions: Map<string, ProgressSubscription[]> = new Map();
  private messageQueue: QueuedMessage[] = [];
  private isProcessing = false;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.startCleanupInterval();
  }

  /**
   * Create a new progress stream
   */
  createStream(
    sessionId: string,
    user_id: string,
    totalSteps?: number
  ): ProgressStream {
    const streamId = `stream_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const stream: ProgressStream = {
      id: streamId,
      session_id: sessionId,
      user_id: user_id,
      status: 'idle',
      start_time: new Date(),
      total_steps: totalSteps,
      current_step: 0,
      progress_percentage: 0,
      messages: [],
      metadata: {}
    };

    this.streams.set(streamId, stream);
    
    // Send initial message
    this.addMessage(streamId, {
      type: 'system',
      content: 'Progress stream created',
      timestamp: new Date(),
      metadata: { streamId, totalSteps }
    });

    return stream;
  }

  /**
   * Start execution
   */
  startExecution(streamId: string, phase?: string): void {
    const stream = this.streams.get(streamId);
    if (!stream) return;

    stream.status = 'running';
    stream.current_phase = phase;
    stream.progress_percentage = 0;
    
    this.addMessage(streamId, {
      type: 'system',
      content: phase ? `Starting ${phase} phase` : 'Starting execution',
      timestamp: new Date(),
      phase,
      severity: 'info'
    });

    this.notifySubscribers(streamId, 'status', { status: 'running', phase });
  }

  /**
   * Update step progress
   */
  updateStep(
    streamId: string,
    stepNumber: number,
    stepName: string,
    progress?: number
  ): void {
    const stream = this.streams.get(streamId);
    if (!stream) return;

    stream.current_step = stepNumber;
    
    if (progress !== undefined) {
      stream.progress_percentage = Math.round((stepNumber / (stream.total_steps || 1)) * 100);
    }

    this.addMessage(streamId, {
      type: 'progress',
      content: `Executing step ${stepNumber}: ${stepName}`,
      timestamp: new Date(),
      step_name: stepName,
      step_number: stepNumber,
      progress,
      severity: 'info'
    });

    this.notifySubscribers(streamId, 'step', {
      stepNumber,
      stepName,
      progress: stream.progress_percentage
    });
  }

  /**
   * Add a message to the stream
   */
  addMessage(
    streamId: string,
    message: Omit<ProgressMessage, 'id'>
  ): void {
    const stream = this.streams.get(streamId);
    if (!stream) return;

    const fullMessage: ProgressMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...message
    };

    stream.messages.push(fullMessage);
    
    // Keep only last 100 messages to prevent memory bloat
    if (stream.messages.length > 100) {
      stream.messages = stream.messages.slice(-100);
    }

    // Add to queue for processing
    this.messageQueue.push({ ...fullMessage, streamId });
    this.processMessageQueue();
  }

  /**
   * Add tool execution message
   */
  addToolMessage(
    streamId: string,
    toolName: string,
    action: string,
    result?: any,
    error?: Error
  ): void {
    const content = error 
      ? `Tool ${toolName} failed: ${error.message}`
      : `Tool ${toolName} ${action}`;
    
    this.addMessage(streamId, {
      type: 'tool',
      content,
      timestamp: new Date(),
      metadata: { toolName, action, result: result ? 'success' : 'failed' },
      severity: error ? 'error' : 'info'
    });
  }

  /**
   * Add phase change message
   */
  updatePhase(streamId: string, phase: string, description?: string): void {
    const stream = this.streams.get(streamId);
    if (!stream) return;

    stream.current_phase = phase;
    
    this.addMessage(streamId, {
      type: 'system',
      content: description || `Entering ${phase} phase`,
      timestamp: new Date(),
      phase,
      severity: 'info'
    });

    this.notifySubscribers(streamId, 'phase', { phase, description });
  }

  /**
   * Update overall progress
   */
  updateProgress(streamId: string, percentage: number, description?: string): void {
    const stream = this.streams.get(streamId);
    if (!stream) return;

    stream.progress_percentage = Math.max(0, Math.min(100, percentage));
    
    this.addMessage(streamId, {
      type: 'progress',
      content: description || `Progress: ${percentage}%`,
      timestamp: new Date(),
      progress: percentage,
      severity: 'info'
    });

    this.notifySubscribers(streamId, 'progress', { percentage, description });
  }

  /**
   * Complete execution
   */
  completeExecution(streamId: string, result?: any): void {
    const stream = this.streams.get(streamId);
    if (!stream) return;

    stream.status = 'completed';
    stream.progress_percentage = 100;
    
    this.addMessage(streamId, {
      type: 'system',
      content: 'Execution completed successfully',
      timestamp: new Date(),
      severity: 'success',
      metadata: { result }
    });

    this.notifySubscribers(streamId, 'completion', { status: 'completed', result });
  }

  /**
   * Fail execution
   */
  failExecution(streamId: string, error: Error | string): void {
    const stream = this.streams.get(streamId);
    if (!stream) return;

    stream.status = 'failed';
    
    const errorMessage = error instanceof Error ? error.message : error;
    
    this.addMessage(streamId, {
      type: 'system',
      content: `Execution failed: ${errorMessage}`,
      timestamp: new Date(),
      severity: 'error',
      metadata: { error: errorMessage }
    });

    this.notifySubscribers(streamId, 'completion', { status: 'failed', error: errorMessage });
  }

  /**
   * Pause execution
   */
  pauseExecution(streamId: string, reason?: string): void {
    const stream = this.streams.get(streamId);
    if (!stream) return;

    stream.status = 'paused';
    
    this.addMessage(streamId, {
      type: 'system',
      content: reason || `Execution paused`,
      timestamp: new Date(),
      severity: 'warning'
    });

    this.notifySubscribers(streamId, 'status', { status: 'paused', reason });
  }

  /**
   * Resume execution
   */
  resumeExecution(streamId: string): void {
    const stream = this.streams.get(streamId);
    if (!stream) return;

    stream.status = 'running';
    
    this.addMessage(streamId, {
      type: 'system',
      content: 'Execution resumed',
      timestamp: new Date(),
      severity: 'info'
    });

    this.notifySubscribers(streamId, 'status', { status: 'running' });
  }

  /**
   * Subscribe to progress updates
   */
  subscribe(
    streamId: string,
    callback: (message: ProgressMessage) => void,
    filter?: (message: ProgressMessage) => boolean
  ): string {
    const subscriptionId = `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const subscription: ProgressSubscription = {
      id: subscriptionId,
      stream_id: streamId,
      callback,
      filter,
      created_at: new Date(),
      active: true
    };

    if (!this.subscriptions.has(streamId)) {
      this.subscriptions.set(streamId, []);
    }
    
    this.subscriptions.get(streamId)!.push(subscription);
    
    // Send recent messages to new subscriber
    const stream = this.streams.get(streamId);
    if (stream) {
      stream.messages
        .filter(msg => !filter || filter(msg))
        .forEach(msg => callback(msg));
    }

    return subscriptionId;
  }

  /**
   * Unsubscribe from progress updates
   */
  unsubscribe(streamId: string, subscriptionId: string): void {
    const subscriptions = this.subscriptions.get(streamId);
    if (!subscriptions) return;

    const index = subscriptions.findIndex(sub => sub.id === subscriptionId);
    if (index !== -1) {
      subscriptions[index].active = false;
      subscriptions.splice(index, 1);
    }
  }

  /**
   * Get stream by ID
   */
  getStream(streamId: string): ProgressStream | null {
    return this.streams.get(streamId) || null;
  }

  /**
   * Get all active streams
   */
  getActiveStreams(): ProgressStream[] {
    return Array.from(this.streams.values())
      .filter(stream => stream.status === 'running');
  }

  /**
   * Get stream statistics
   */
  getStreamStats(streamId: string): any {
    const stream = this.streams.get(streamId);
    if (!stream) return null;

    const duration = Date.now() - stream.start_time.getTime();
    const messagesByType = stream.messages.reduce((acc, msg) => {
      acc[msg.type] = (acc[msg.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      stream_id: streamId,
      status: stream.status,
      duration_ms: duration,
      current_step: stream.current_step,
      total_steps: stream.total_steps,
      progress_percentage: stream.progress_percentage,
      current_phase: stream.current_phase,
      total_messages: stream.messages.length,
      messages_by_type: messagesByType,
      average_message_frequency: stream.messages.length / (duration / 1000), // messages per second
      start_time: stream.start_time,
      last_message: stream.messages[stream.messages.length - 1]?.timestamp
    };
  }

  /**
   * Process message queue
   */
  private processMessageQueue(): void {
    if (this.isProcessing || this.messageQueue.length === 0) return;

    this.isProcessing = true;

    while (this.messageQueue.length > 0) {
      const queuedMessage = this.messageQueue.shift()!;
      const { streamId, ...message } = queuedMessage;
      this.notifySubscribers(streamId, 'message', message);
    }

    this.isProcessing = false;
  }

  /**
   * Notify subscribers
   */
  private notifySubscribers(
    streamId: string,
    updateType: ProgressUpdate['type'],
    data: any
  ): void {
    const subscriptions = this.subscriptions.get(streamId);
    if (!subscriptions) return;

    const update: ProgressUpdate = {
      stream_id: streamId,
      type: updateType,
      data,
      timestamp: new Date()
    };

    subscriptions
      .filter(sub => sub.active)
      .forEach(sub => {
        const message: ProgressMessage = {
          id: `update_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: 'system',
          content: JSON.stringify(update),
          timestamp: new Date(),
          metadata: { updateType, ...data }
        };

        if (!sub.filter || sub.filter(message)) {
          sub.callback(message);
        }
      });
  }

  /**
   * Start cleanup interval
   */
  private startCleanupInterval(): void {
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 5 * 60 * 1000); // Every 5 minutes
  }

  /**
   * Cleanup old streams and subscriptions
   */
  private cleanup(): void {
    const cutoff = Date.now() - (24 * 60 * 60 * 1000); // 24 hours ago
    
    // Clean up old streams
    for (const [streamId, stream] of this.streams.entries()) {
      if (stream.start_time.getTime() < cutoff && 
          (stream.status === 'completed' || stream.status === 'failed')) {
        this.streams.delete(streamId);
        this.subscriptions.delete(streamId);
      }
    }

    // Clean up inactive subscriptions
    for (const [streamId, subscriptions] of this.subscriptions.entries()) {
      const activeSubscriptions = subscriptions.filter(sub => sub.active);
      if (activeSubscriptions.length !== subscriptions.length) {
        this.subscriptions.set(streamId, activeSubscriptions);
      }
    }
  }

  /**
   * Destroy the progress manager
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    
    this.streams.clear();
    this.subscriptions.clear();
    this.messageQueue = [];
    this.isProcessing = false;
  }
}

// Progress Reporter Utility
export class ProgressReporter {
  private streamManager: ProgressStreamManager;
  private streamId: string | null = null;

  constructor(streamManager: ProgressStreamManager) {
    this.streamManager = streamManager;
  }

  /**
   * Start reporting for a new execution
   */
  startReporting(
    sessionId: string,
    user_id: string,
    totalSteps?: number,
    phase?: string
  ): void {
    this.streamId = this.streamManager.createStream(sessionId, user_id, totalSteps).id;
    this.streamManager.startExecution(this.streamId, phase);
  }

  /**
   * Report step start
   */
  reportStepStart(stepNumber: number, stepName: string): void {
    if (!this.streamId) return;
    this.streamManager.updateStep(this.streamId, stepNumber, stepName, 0);
  }

  /**
   * Report step progress
   */
  reportStepProgress(stepNumber: number, stepName: string, progress: number): void {
    if (!this.streamId) return;
    this.streamManager.updateStep(this.streamId, stepNumber, stepName, progress);
  }

  /**
   * Report step completion
   */
  reportStepComplete(stepNumber: number, stepName: string, result?: any): void {
    if (!this.streamId) return;
    this.streamManager.updateStep(this.streamId, stepNumber, stepName, 100);
    
    this.streamManager.addMessage(this.streamId, {
      type: 'system',
      content: `Step ${stepNumber} (${stepName}) completed`,
      timestamp: new Date(),
      step_name: stepName,
      step_number: stepNumber,
      severity: 'success',
      metadata: { result }
    });
  }

  /**
   * Report tool execution
   */
  reportToolExecution(toolName: string, action: string, result?: any): void {
    if (!this.streamId) return;
    this.streamManager.addToolMessage(this.streamId, toolName, action, result);
  }

  /**
   * Report tool error
   */
  reportToolError(toolName: string, action: string, error: Error): void {
    if (!this.streamId) return;
    this.streamManager.addToolMessage(this.streamId, toolName, action, undefined, error);
  }

  /**
   * Report phase change
   */
  reportPhaseChange(phase: string, description?: string): void {
    if (!this.streamId) return;
    this.streamManager.updatePhase(this.streamId, phase, description);
  }

  /**
   * Report progress
   */
  reportProgress(percentage: number, description?: string): void {
    if (!this.streamId) return;
    this.streamManager.updateProgress(this.streamId, percentage, description);
  }

  /**
   * Report completion
   */
  reportCompletion(result?: any): void {
    if (!this.streamId) return;
    this.streamManager.completeExecution(this.streamId, result);
  }

  /**
   * Report failure
   */
  reportFailure(error: Error | string): void {
    if (!this.streamId) return;
    this.streamManager.failExecution(this.streamId, error);
  }

  /**
   * Get subscription ID for current stream
   */
  subscribe(callback: (message: ProgressMessage) => void): string | null {
    if (!this.streamId) return null;
    return this.streamManager.subscribe(this.streamId, callback);
  }

  /**
   * Unsubscribe from current stream
   */
  unsubscribe(subscriptionId: string): void {
    if (!this.streamId) return;
    this.streamManager.unsubscribe(this.streamId, subscriptionId);
  }
}

export default ProgressStreamManager;
