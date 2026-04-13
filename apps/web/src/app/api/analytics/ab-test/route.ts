import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ABTestEngine, ABTestConfigSchema } from '@/lib/analytics/ab-testing';
import type { ABTestConfig } from '@/lib/analytics/ab-testing';

const CreateTestSchema = z.object({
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
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

const TestActionSchema = z.object({
  testId: z.string(),
  action: z.enum(['run', 'pause', 'complete']),
});

const VariantAssignmentSchema = z.object({
  testId: z.string(),
  userId: z.string(),
  userProfile: z.object({
    userType: z.string().optional(),
    industry: z.string().optional(),
    region: z.string().optional(),
  }).optional(),
});

const ConversionTrackingSchema = z.object({
  testId: z.string(),
  variantId: z.string(),
  userId: z.string(),
  metricName: z.string().optional(),
});

const abTestEngine = ABTestEngine.getInstance();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const testId = searchParams.get('testId');

    if (testId) {
      // Get specific test
      const test = await abTestEngine.getTest(testId);
      if (!test) {
        return NextResponse.json({ error: 'Test not found' }, { status: 404 });
      }

      // Get results for this test
      const results = await abTestEngine.getResults(testId);
      return NextResponse.json({ test, results });
    } else {
      // Get all active tests
      const activeTests = await abTestEngine.getActiveTests();
      return NextResponse.json({ tests: activeTests });
    }
  } catch (error) {
    console.error('Error in A/B test GET:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    switch (action) {
      case 'create': {
        const validatedData = CreateTestSchema.parse(body);
        const config: ABTestConfig = {
          ...validatedData,
          startDate: validatedData.startDate ? new Date(validatedData.startDate) : undefined,
          endDate: validatedData.endDate ? new Date(validatedData.endDate) : undefined,
        };

        const test = await abTestEngine.createTest(config);
        return NextResponse.json({ test }, { status: 201 });
      }

      case 'assign_variant': {
        const validatedData = VariantAssignmentSchema.parse(body);
        const variantId = await abTestEngine.assignVariant(
          validatedData.testId,
          validatedData.userId,
          validatedData.userProfile
        );
        return NextResponse.json({ variantId });
      }

      case 'track_conversion': {
        const validatedData = ConversionTrackingSchema.parse(body);
        await abTestEngine.trackConversion(
          validatedData.testId,
          validatedData.variantId,
          validatedData.userId,
          validatedData.metricName
        );
        return NextResponse.json({ success: true });
      }

      case 'track_view': {
        const validatedData = ConversionTrackingSchema.parse(body);
        await abTestEngine.trackView(
          validatedData.testId,
          validatedData.variantId,
          validatedData.userId
        );
        return NextResponse.json({ success: true });
      }

      case 'test_action': {
        const validatedData = TestActionSchema.parse(body);
        
        switch (validatedData.action) {
          case 'run':
            await abTestEngine.runTest(validatedData.testId);
            break;
          case 'pause':
            await abTestEngine.pauseTest(validatedData.testId);
            break;
          case 'complete':
            const completedTest = await abTestEngine.completeTest(validatedData.testId);
            return NextResponse.json({ test: completedTest });
        }
        
        return NextResponse.json({ success: true });
      }

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error in A/B test POST:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const testId = searchParams.get('testId');

    if (!testId) {
      return NextResponse.json(
        { error: 'Test ID is required' },
        { status: 400 }
      );
    }

    await abTestEngine.deleteTest(testId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in A/B test DELETE:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
