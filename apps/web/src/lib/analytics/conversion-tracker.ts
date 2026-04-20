import { z } from 'zod';

// Conversion Event Schema
export const ConversionEventSchema = z.object({
  id: z.string(),
  userId: z.string(),
  sessionId: z.string(),
  event: z.string(),
  properties: z.record(z.string(), z.any()),
  value: z.number().optional(),
  currency: z.string().optional(),
  timestamp: z.date(),
  designId: z.string().optional(),
  source: z.string(),
  funnelId: z.string().optional(),
  funnelStep: z.number().optional(),
});

export type ConversionEvent = z.infer<typeof ConversionEventSchema>;

// Funnel Schema
export const FunnelSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  steps: z.array(z.object({
    id: z.string(),
    name: z.string(),
    description: z.string().optional(),
    event: z.string(),
    required: z.boolean(),
    order: z.number(),
  })),
  targetAudience: z.object({
    userType: z.enum(['all', 'free', 'pro', 'enterprise']).optional(),
    industry: z.string().optional(),
    region: z.string().optional(),
  }).optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Funnel = z.infer<typeof FunnelSchema>;

// Funnel Analysis Schema
export interface FunnelAnalysis {
  funnelId: string;
  totalUsers: number;
  stepAnalysis: {
    stepId: string;
    stepName: string;
    users: number;
    conversionRate: number;
    dropOffRate: number;
    avgTimeToComplete: number;
    abandonmentRate: number;
  }[];
  overallConversionRate: number;
  bottlenecks: {
    stepId: string;
    issue: string;
    severity: 'low' | 'medium' | 'high';
    recommendation: string;
  }[];
  trends: {
    date: string;
    users: number;
    conversions: number;
    rate: number;
  }[];
  segments: {
    segmentName: string;
    users: number;
    conversionRate: number;
    performance: 'above' | 'below' | 'average';
  }[];
}

// User Journey Schema
export interface UserJourney {
  userId: string;
  sessionId: string;
  events: ConversionEvent[];
  funnels: string[];
  totalValue: number;
  conversionEvents: number;
  path: string[];
  duration: number;
  firstTouch: string;
  lastTouch: string;
  segments: string[];
}

export class ConversionTracker {
  private static instance: ConversionTracker;
  private events: Map<string, ConversionEvent[]> = new Map();
  private funnels: Map<string, Funnel> = new Map();
  private userJourneys: Map<string, UserJourney> = new Map();

  static getInstance(): ConversionTracker {
    if (!ConversionTracker.instance) {
      ConversionTracker.instance = new ConversionTracker();
    }
    return ConversionTracker.instance;
  }

  async trackEvent(event: Omit<ConversionEvent, 'id' | 'timestamp'>): Promise<void> {
    const conversionEvent: ConversionEvent = {
      ...event,
      id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
    };

    // Store event
    if (!this.events.has(event.userId)) {
      this.events.set(event.userId, []);
    }
    this.events.get(event.userId)!.push(conversionEvent);

    // Update user journey
    await this.updateUserJourney(conversionEvent);

    // Check if event belongs to any funnel
    if (event.funnelId) {
      await this.updateFunnelProgress(conversionEvent);
    }

    // Save to storage
    await this.saveEvent(conversionEvent);
  }

  async trackFunnelStep(userId: string, funnelId: string, stepId: string, properties?: Record<string, any>): Promise<void> {
    const funnel = this.funnels.get(funnelId);
    if (!funnel) {
      throw new Error(`Funnel ${funnelId} not found`);
    }

    const step = funnel.steps.find(s => s.id === stepId);
    if (!step) {
      throw new Error(`Step ${stepId} not found in funnel ${funnelId}`);
    }

    await this.trackEvent({
      userId,
      sessionId: this.getSessionId(userId),
      event: step.event,
      properties: {
        ...properties,
        funnelId,
        stepId,
        stepName: step.name,
      },
      source: 'funnel',
      funnelId,
      funnelStep: funnel.steps.findIndex(s => s.id === stepId) + 1,
    });
  }

  async trackRevenue(amount: number, currency: string, userId: string, properties?: Record<string, any>): Promise<void> {
    await this.trackEvent({
      userId,
      sessionId: this.getSessionId(userId),
      event: 'purchase',
      properties: {
        ...properties,
        amount,
        currency,
      },
      value: amount,
      currency,
      source: 'revenue',
    });
  }

  async analyzeFunnel(funnelId: string, startDate?: Date, endDate?: Date): Promise<FunnelAnalysis> {
    const funnel = this.funnels.get(funnelId);
    if (!funnel) {
      throw new Error(`Funnel ${funnelId} not found`);
    }

    // Get all users who entered the funnel
    const allEvents = Array.from(this.events.values()).flat();
    const funnelEvents = allEvents.filter(event => 
      event.funnelId === funnelId &&
      (!startDate || event.timestamp >= startDate) &&
      (!endDate || event.timestamp <= endDate)
    );

    const users = new Set(funnelEvents.map(e => e.userId));
    const totalUsers = users.size;

    // Analyze each step
    const stepAnalysis = funnel.steps.map(step => {
      const stepEvents = funnelEvents.filter(e => e.funnelStep === funnel.steps.findIndex(s => s.id === step.id) + 1);
      const stepUsers = new Set(stepEvents.map(e => e.userId));
      const usersAtStep = stepUsers.size;

      const previousStepIndex = funnel.steps.findIndex(s => s.id === step.id) - 1;
      let previousUsers = totalUsers;
      
      if (previousStepIndex >= 0) {
        const previousStep = funnel.steps[previousStepIndex];
        const previousStepEvents = funnelEvents.filter(e => e.funnelStep === previousStepIndex + 1);
        previousUsers = new Set(previousStepEvents.map(e => e.userId)).size;
      }

      const conversionRate = previousUsers > 0 ? usersAtStep / previousUsers : 0;
      const dropOffRate = 1 - conversionRate;

      // Calculate average time to complete step
      const stepTimes = Array.from(stepUsers).map(userId => {
        const userEvents = funnelEvents.filter(e => e.userId === userId && e.funnelStep === funnel.steps.findIndex(s => s.id === step.id) + 1);
        if (userEvents.length === 0) return 0;
        
        const firstEvent = userEvents[0];
        const previousEventIndex = funnel.steps.findIndex(s => s.id === step.id) - 1;
        
        if (previousEventIndex >= 0) {
          const previousEvents = funnelEvents.filter(e => 
            e.userId === userId && e.funnelStep === previousEventIndex + 1
          );
          if (previousEvents.length > 0) {
            const previousEvent = previousEvents[previousEvents.length - 1];
            return firstEvent.timestamp.getTime() - previousEvent.timestamp.getTime();
          }
        }
        
        return 0;
      }).filter(time => time > 0);

      const avgTimeToComplete = stepTimes.length > 0 
        ? stepTimes.reduce((sum, time) => sum + time, 0) / stepTimes.length 
        : 0;

      // Calculate abandonment rate (users who entered step but didn't complete it)
      const abandonmentRate = usersAtStep > 0 
        ? (usersAtStep - stepEvents.filter(e => e.event === step.event).length) / usersAtStep 
        : 0;

      return {
        stepId: step.id,
        stepName: step.name,
        users: usersAtStep,
        conversionRate,
        dropOffRate,
        avgTimeToComplete,
        abandonmentRate,
      };
    });

    // Calculate overall conversion rate
    const lastStep = stepAnalysis[stepAnalysis.length - 1];
    const overallConversionRate = lastStep ? lastStep.conversionRate : 0;

    // Identify bottlenecks
    const bottlenecks = stepAnalysis
      .filter(step => step.dropOffRate > 0.3) // More than 30% drop-off
      .map(step => ({
        stepId: step.stepId,
        issue: `High drop-off rate (${(step.dropOffRate * 100).toFixed(1)}%)`,
        severity: (step.dropOffRate > 0.5 ? 'high' : (step.dropOffRate > 0.3 ? 'medium' : 'low')) as 'low' | 'medium' | 'high',
        recommendation: this.getBottleneckRecommendation(step),
      }));

    // Generate trends (mock data - in real implementation, this would query historical data)
    const trends = this.generateTrends(funnelId, startDate, endDate);

    // Analyze segments
    const segments = await this.analyzeSegments(funnelId, funnelEvents);

    return {
      funnelId,
      totalUsers,
      stepAnalysis,
      overallConversionRate,
      bottlenecks,
      trends,
      segments,
    };
  }

  async getUserJourney(userId: string): Promise<UserJourney> {
    const journey = this.userJourneys.get(userId);
    if (!journey) {
      throw new Error(`User journey for ${userId} not found`);
    }
    return journey;
  }

  async createFunnel(config: Omit<Funnel, 'id' | 'createdAt' | 'updatedAt'>): Promise<Funnel> {
    const funnel: Funnel = {
      ...config,
      id: `funnel_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.funnels.set(funnel.id, funnel);
    await this.saveFunnel(funnel);
    
    return funnel;
  }

  async getFunnels(): Promise<Funnel[]> {
    return Array.from(this.funnels.values());
  }

  async getConversionMetrics(startDate?: Date, endDate?: Date): Promise<{
    totalEvents: number;
    totalConversions: number;
    totalRevenue: number;
    conversionRate: number;
    topEvents: Array<{ event: string; count: number; rate: number }>;
    revenueBySource: Array<{ source: string; revenue: number; count: number }>;
  }> {
    const allEvents = Array.from(this.events.values()).flat();
    const filteredEvents = allEvents.filter(event => 
      (!startDate || event.timestamp >= startDate) &&
      (!endDate || event.timestamp <= endDate)
    );

    const totalEvents = filteredEvents.length;
    const conversionEvents = filteredEvents.filter(e => e.value && e.value > 0);
    const totalConversions = conversionEvents.length;
    const totalRevenue = conversionEvents.reduce((sum, e) => sum + (e.value || 0), 0);
    const conversionRate = totalEvents > 0 ? totalConversions / totalEvents : 0;

    // Top events
    const eventCounts = new Map<string, number>();
    filteredEvents.forEach(event => {
      eventCounts.set(event.event, (eventCounts.get(event.event) || 0) + 1);
    });

    const topEvents = Array.from(eventCounts.entries())
      .map(([event, count]) => ({
        event,
        count,
        rate: totalEvents > 0 ? count / totalEvents : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Revenue by source
    const revenueBySource = new Map<string, { revenue: number; count: number }>();
    conversionEvents.forEach(event => {
      const source = event.source || 'unknown';
      const current = revenueBySource.get(source) || { revenue: 0, count: 0 };
      revenueBySource.set(source, {
        revenue: current.revenue + (event.value || 0),
        count: current.count + 1,
      });
    });

    const revenueBySourceArray = Array.from(revenueBySource.entries())
      .map(([source, data]) => ({ source, ...data }))
      .sort((a, b) => b.revenue - a.revenue);

    return {
      totalEvents,
      totalConversions,
      totalRevenue,
      conversionRate,
      topEvents,
      revenueBySource: revenueBySourceArray,
    };
  }

  private getSessionId(userId: string): string {
    // In a real implementation, this would get the actual session ID
    return `session_${userId}_${Date.now()}`;
  }

  private async updateUserJourney(event: ConversionEvent): Promise<void> {
    if (!this.userJourneys.has(event.userId)) {
      this.userJourneys.set(event.userId, {
        userId: event.userId,
        sessionId: event.sessionId,
        events: [],
        funnels: [],
        totalValue: 0,
        conversionEvents: 0,
        path: [],
        duration: 0,
        firstTouch: event.source,
        lastTouch: event.source,
        segments: [],
      });
    }

    const journey = this.userJourneys.get(event.userId)!;
    journey.events.push(event);
    journey.lastTouch = event.source;
    journey.path.push(event.event);

    if (event.value && event.value > 0) {
      journey.totalValue += event.value;
      journey.conversionEvents++;
    }

    if (event.funnelId && !journey.funnels.includes(event.funnelId)) {
      journey.funnels.push(event.funnelId);
    }

    // Calculate duration
    if (journey.events.length > 1) {
      const firstEvent = journey.events[0];
      journey.duration = event.timestamp.getTime() - firstEvent.timestamp.getTime();
    }

    // Update segments based on properties
    this.updateUserSegments(journey, event);
  }

  private async updateFunnelProgress(event: ConversionEvent): Promise<void> {
    // This would update funnel-specific metrics
    // Implementation depends on requirements
  }

  private updateUserSegments(journey: UserJourney, event: ConversionEvent): void {
    // Update user segments based on event properties
    if (event.properties.userType) {
      journey.segments.push(`userType:${event.properties.userType}`);
    }
    if (event.properties.industry) {
      journey.segments.push(`industry:${event.properties.industry}`);
    }
    if (event.properties.region) {
      journey.segments.push(`region:${event.properties.region}`);
    }
  }

  private getBottleneckRecommendation(step: any): string {
    if (step.avgTimeToComplete > 60000) { // More than 1 minute
      return 'Consider simplifying this step or providing better guidance';
    }
    if (step.abandonmentRate > 0.5) {
      return 'Review the user experience and remove unnecessary friction';
    }
    if (step.dropOffRate > 0.4) {
      return 'Add more context or incentives to complete this step';
    }
    return 'Monitor this step for further optimization';
  }

  private generateTrends(funnelId: string, startDate?: Date, endDate?: Date): any[] {
    // Mock trend data - in real implementation, this would query historical data
    const trends = [];
    const now = new Date();
    const days = 30;
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      trends.push({
        date: date.toISOString().split('T')[0],
        users: Math.floor(Math.random() * 100) + 50,
        conversions: Math.floor(Math.random() * 20) + 5,
        rate: Math.random() * 0.3 + 0.1,
      });
    }
    
    return trends;
  }

  private async analyzeSegments(funnelId: string, events: ConversionEvent[]): Promise<any[]> {
    // Mock segment analysis - in real implementation, this would analyze actual user segments
    const segments = [
      { segmentName: 'New Users', users: 150, conversionRate: 0.25, performance: 'below' },
      { segmentName: 'Returning Users', users: 80, conversionRate: 0.45, performance: 'above' },
      { segmentName: 'Pro Users', users: 45, conversionRate: 0.65, performance: 'above' },
      { segmentName: 'Free Users', users: 200, conversionRate: 0.15, performance: 'average' },
    ];
    
    return segments;
  }

  private async saveEvent(event: ConversionEvent): Promise<void> {
    // In a real implementation, this would save to database
  }

  private async saveFunnel(funnel: Funnel): Promise<void> {
    // In a real implementation, this would save to database
  }
}

// React Hook for Conversion Tracking
export function useConversionTracking() {
  const tracker = ConversionTracker.getInstance();

  return {
    trackEvent: tracker.trackEvent.bind(tracker),
    trackFunnelStep: tracker.trackFunnelStep.bind(tracker),
    trackRevenue: tracker.trackRevenue.bind(tracker),
    analyzeFunnel: tracker.analyzeFunnel.bind(tracker),
    getUserJourney: tracker.getUserJourney.bind(tracker),
    createFunnel: tracker.createFunnel.bind(tracker),
    getFunnels: tracker.getFunnels.bind(tracker),
    getConversionMetrics: tracker.getConversionMetrics.bind(tracker),
  };
}
