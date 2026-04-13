import { z } from 'zod';

// A/B Test Schemas
export const ABTestConfigSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  variants: z.array(z.object({
    id: z.string(),
    name: z.string(),
    designId: z.string(),
    trafficPercentage: z.number().min(0).max(100),
  })).min(2),
  trafficSplit: z.array(z.number().min(0).max(100)).min(2),
  metrics: z.array(z.object({
    name: z.string(),
    type: z.enum(['conversion', 'click', 'view', 'engagement']),
    weight: z.number().min(0).max(1),
    value: z.number(),
  })),
  targetAudience: z.object({
    userType: z.enum(['all', 'free', 'pro', 'enterprise']).optional(),
    industry: z.string().optional(),
    region: z.string().optional(),
  }).optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
});

export type ABTestConfig = z.infer<typeof ABTestConfigSchema>;

export interface TestVariant {
  id: string;
  name: string;
  designId: string;
  trafficPercentage: number;
  conversions: number;
  visitors: number;
  conversionRate: number;
  confidence: number;
  isWinner?: boolean;
}

export interface ABTest {
  id: string;
  name: string;
  description?: string;
  variants: TestVariant[];
  trafficSplit: number[];
  metrics: TestMetric[];
  status: 'draft' | 'running' | 'completed' | 'paused';
  startDate?: Date;
  endDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  targetAudience?: {
    userType?: string;
    industry?: string;
    region?: string;
  };
  winner?: {
    variantId: string;
    confidence: number;
    improvement: number;
  };
}

export interface TestMetric {
  name: string;
  type: 'conversion' | 'click' | 'view' | 'engagement';
  weight: number;
  value: number;
}

export interface TestResults {
  testId: string;
  totalVisitors: number;
  totalConversions: number;
  variantResults: {
    variantId: string;
    visitors: number;
    conversions: number;
    conversionRate: number;
    confidence: number;
    significance: boolean;
  }[];
  statisticalSignificance: boolean;
  recommendedWinner: string;
  testDuration: number;
}

export class ABTestEngine {
  private static instance: ABTestEngine;
  private activeTests: Map<string, ABTest> = new Map();
  private userAssignments: Map<string, Map<string, string>> = new Map(); // userId -> testId -> variantId

  static getInstance(): ABTestEngine {
    if (!ABTestEngine.instance) {
      ABTestEngine.instance = new ABTestEngine();
    }
    return ABTestEngine.instance;
  }

  async createTest(config: ABTestConfig): Promise<ABTest> {
    const test: ABTest = {
      id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: config.name,
      description: config.description,
      variants: config.variants.map(variant => ({
        ...variant,
        conversions: 0,
        visitors: 0,
        conversionRate: 0,
        confidence: 0,
      })),
      trafficSplit: config.trafficSplit,
      metrics: config.metrics,
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date(),
      targetAudience: config.targetAudience,
    };

    // Validate traffic split sums to 100
    const totalSplit = test.trafficSplit.reduce((sum, split) => sum + split, 0);
    if (Math.abs(totalSplit - 100) > 0.01) {
      throw new Error(`Traffic split must sum to 100%, got ${totalSplit}%`);
    }

    this.activeTests.set(test.id, test);
    await this.saveTest(test);
    
    return test;
  }

  async runTest(testId: string): Promise<void> {
    const test = this.activeTests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    if (test.status !== 'draft') {
      throw new Error(`Test ${testId} is not in draft status`);
    }

    test.status = 'running';
    test.startDate = new Date();
    test.updatedAt = new Date();

    await this.saveTest(test);
  }

  async pauseTest(testId: string): Promise<void> {
    const test = this.activeTests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    test.status = 'paused';
    test.updatedAt = new Date();

    await this.saveTest(test);
  }

  async completeTest(testId: string): Promise<ABTest> {
    const test = this.activeTests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    test.status = 'completed';
    test.endDate = new Date();
    test.updatedAt = new Date();

    // Calculate winner
    const results = await this.getResults(testId);
    if (results.statisticalSignificance) {
      const winner = results.variantResults.reduce((best, current) => 
        current.conversionRate > best.conversionRate ? current : best
      );
      
      test.winner = {
        variantId: winner.variantId,
        confidence: winner.confidence,
        improvement: this.calculateImprovement(results.variantResults, winner.variantId),
      };

      // Mark winner variant
      const winnerVariant = test.variants.find(v => v.id === winner.variantId);
      if (winnerVariant) {
        winnerVariant.isWinner = true;
      }
    }

    await this.saveTest(test);
    return test;
  }

  async assignVariant(testId: string, userId: string, userProfile?: any): Promise<string> {
    const test = this.activeTests.get(testId);
    if (!test || test.status !== 'running') {
      throw new Error(`Test ${testId} is not running`);
    }

    // Check if user is already assigned
    if (!this.userAssignments.has(userId)) {
      this.userAssignments.set(userId, new Map());
    }
    const userTests = this.userAssignments.get(userId)!;
    
    if (userTests.has(testId)) {
      return userTests.get(testId)!;
    }

    // Check if user qualifies for target audience
    if (!this.isUserInTargetAudience(test, userProfile)) {
      throw new Error('User does not qualify for this test');
    }

    // Assign variant based on traffic split
    const variantId = this.selectVariant(test);
    userTests.set(testId, variantId);

    // Track assignment
    await this.trackAssignment(testId, variantId, userId);

    return variantId;
  }

  async trackConversion(testId: string, variantId: string, userId: string, metricName?: string): Promise<void> {
    const test = this.activeTests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    const variant = test.variants.find(v => v.id === variantId);
    if (!variant) {
      throw new Error(`Variant ${variantId} not found in test ${testId}`);
    }

    // Increment conversion count
    variant.conversions++;
    variant.visitors++;
    variant.conversionRate = variant.conversions / variant.visitors;

    // Calculate confidence
    variant.confidence = this.calculateConfidence(variant);

    await this.saveTest(test);
  }

  async trackView(testId: string, variantId: string, userId: string): Promise<void> {
    const test = this.activeTests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    const variant = test.variants.find(v => v.id === variantId);
    if (!variant) {
      throw new Error(`Variant ${variantId} not found in test ${testId}`);
    }

    // Only increment visitor count if not already counted
    if (!this.userAssignments.get(userId)?.get(testId)) {
      variant.visitors++;
      variant.conversionRate = variant.conversions / variant.visitors;
    }

    await this.saveTest(test);
  }

  async getResults(testId: string): Promise<TestResults> {
    const test = this.activeTests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    const totalVisitors = test.variants.reduce((sum, v) => sum + v.visitors, 0);
    const totalConversions = test.variants.reduce((sum, v) => sum + v.conversions, 0);

    const variantResults = test.variants.map(variant => ({
      variantId: variant.id,
      visitors: variant.visitors,
      conversions: variant.conversions,
      conversionRate: variant.conversionRate,
      confidence: this.calculateConfidence(variant),
      significance: this.isStatisticallySignificant(variant, test.variants),
    }));

    const statisticalSignificance = variantResults.some(r => r.significance);
    const recommendedWinner = this.getRecommendedWinner(variantResults);

    const testDuration = test.startDate && test.endDate 
      ? test.endDate.getTime() - test.startDate.getTime()
      : Date.now() - (test.startDate?.getTime() || Date.now());

    return {
      testId,
      totalVisitors,
      totalConversions,
      variantResults,
      statisticalSignificance,
      recommendedWinner,
      testDuration,
    };
  }

  async getActiveTests(): Promise<ABTest[]> {
    return Array.from(this.activeTests.values()).filter(test => test.status === 'running');
  }

  async getTest(testId: string): Promise<ABTest | undefined> {
    return this.activeTests.get(testId);
  }

  async deleteTest(testId: string): Promise<void> {
    this.activeTests.delete(testId);
    
    // Clean up user assignments
    for (const userTests of this.userAssignments.values()) {
      userTests.delete(testId);
    }

    await this.deleteTestFromStorage(testId);
  }

  private selectVariant(test: ABTest): string {
    const random = Math.random() * 100;
    let cumulative = 0;
    
    for (let i = 0; i < test.variants.length; i++) {
      cumulative += test.trafficSplit[i];
      if (random <= cumulative) {
        return test.variants[i].id;
      }
    }
    
    // Fallback to last variant
    return test.variants[test.variants.length - 1].id;
  }

  private isUserInTargetAudience(test: ABTest, userProfile?: any): boolean {
    if (!test.targetAudience) return true;
    if (!userProfile) return true;

    const { userType, industry, region } = test.targetAudience;
    
    if (userType && userProfile.userType !== userType) return false;
    if (industry && userProfile.industry !== industry) return false;
    if (region && userProfile.region !== region) return false;
    
    return true;
  }

  private calculateConfidence(variant: TestVariant): number {
    if (variant.visitors === 0) return 0;
    
    // Calculate confidence interval using normal approximation
    const p = variant.conversionRate;
    const n = variant.visitors;
    const marginOfError = 1.96 * Math.sqrt((p * (1 - p)) / n);
    
    // Return confidence as 1 - margin of error (simplified)
    return Math.max(0, Math.min(1, 1 - marginOfError));
  }

  private isStatisticallySignificant(variant: TestVariant, allVariants: TestVariant[]): boolean {
    if (variant.visitors < 100) return false; // Minimum sample size
    
    // Two-proportion z-test
    const otherVariants = allVariants.filter(v => v.id !== variant.id);
    for (const other of otherVariants) {
      if (other.visitors < 100) continue;
      
      const p1 = variant.conversionRate;
      const p2 = other.conversionRate;
      const n1 = variant.visitors;
      const n2 = other.visitors;
      
      const pooledP = (variant.conversions + other.conversions) / (n1 + n2);
      const standardError = Math.sqrt(pooledP * (1 - pooledP) * (1/n1 + 1/n2));
      const zScore = Math.abs(p1 - p2) / standardError;
      
      // 95% confidence level (z > 1.96)
      if (zScore > 1.96) {
        return true;
      }
    }
    
    return false;
  }

  private calculateImprovement(results: TestResults['variantResults'], winnerId: string): number {
    const winner = results.find(r => r.variantId === winnerId);
    const baseline = results.find(r => r.variantId !== winnerId);
    
    if (!winner || !baseline) return 0;
    
    return ((winner.conversionRate - baseline.conversionRate) / baseline.conversionRate) * 100;
  }

  private getRecommendedWinner(results: TestResults['variantResults']): string {
    if (results.length === 0) return '';
    
    return results.reduce((best, current) => 
      current.conversionRate > best.conversionRate ? current : best
    ).variantId;
  }

  private async saveTest(test: ABTest): Promise<void> {
    // In a real implementation, this would save to database
    // For now, just keep in memory
    this.activeTests.set(test.id, test);
  }

  private async deleteTestFromStorage(testId: string): Promise<void> {
    // In a real implementation, this would delete from database
  }

  private async trackAssignment(testId: string, variantId: string, userId: string): Promise<void> {
    // In a real implementation, this would track assignment in analytics
  }
}

// React Hook for A/B Testing
export function useABTesting() {
  const engine = ABTestEngine.getInstance();

  return {
    createTest: engine.createTest.bind(engine),
    runTest: engine.runTest.bind(engine),
    pauseTest: engine.pauseTest.bind(engine),
    completeTest: engine.completeTest.bind(engine),
    assignVariant: engine.assignVariant.bind(engine),
    trackConversion: engine.trackConversion.bind(engine),
    trackView: engine.trackView.bind(engine),
    getResults: engine.getResults.bind(engine),
    getActiveTests: engine.getActiveTests.bind(engine),
    getTest: engine.getTest.bind(engine),
    deleteTest: engine.deleteTest.bind(engine),
  };
}
