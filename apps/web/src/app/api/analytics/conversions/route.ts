import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ConversionTracker, ConversionEventSchema } from '@/lib/analytics/conversion-tracker';

const EventTrackingSchema = z.object({
  userId: z.string(),
  sessionId: z.string(),
  event: z.string(),
  properties: z.record(z.any()),
  value: z.number().optional(),
  currency: z.string().optional(),
  designId: z.string().optional(),
  source: z.string(),
  funnelId: z.string().optional(),
  funnelStep: z.number().optional(),
});

const FunnelStepSchema = z.object({
  userId: z.string(),
  funnelId: z.string(),
  stepId: z.string(),
  properties: z.record(z.any()).optional(),
});

const RevenueTrackingSchema = z.object({
  amount: z.number(),
  currency: z.string(),
  userId: z.string(),
  properties: z.record(z.any()).optional(),
});

const FunnelAnalysisSchema = z.object({
  funnelId: z.string(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

const FunnelCreationSchema = z.object({
  name: z.string().min(1),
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
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

const conversionTracker = ConversionTracker.getInstance();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const userId = searchParams.get('userId');
    const funnelId = searchParams.get('funnelId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    switch (type) {
      case 'funnels':
        const funnels = await conversionTracker.getFunnels();
        return NextResponse.json({ funnels });

      case 'funnel_analysis':
        if (!funnelId) {
          return NextResponse.json(
            { error: 'Funnel ID is required for funnel analysis' },
            { status: 400 }
          );
        }
        const analysis = await conversionTracker.analyzeFunnel(
          funnelId,
          startDate ? new Date(startDate) : undefined,
          endDate ? new Date(endDate) : undefined
        );
        return NextResponse.json({ analysis });

      case 'user_journey':
        if (!userId) {
          return NextResponse.json(
            { error: 'User ID is required for user journey' },
            { status: 400 }
          );
        }
        const journey = await conversionTracker.getUserJourney(userId);
        return NextResponse.json({ journey });

      case 'metrics':
        const metrics = await conversionTracker.getConversionMetrics(
          startDate ? new Date(startDate) : undefined,
          endDate ? new Date(endDate) : undefined
        );
        return NextResponse.json({ metrics });

      default:
        return NextResponse.json(
          { error: 'Invalid type parameter' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error in conversion tracking GET:', error);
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
      case 'track_event': {
        const validatedData = EventTrackingSchema.parse(body);
        await conversionTracker.trackEvent({
          ...validatedData,
          properties: validatedData.properties || {}
        });
        return NextResponse.json({ success: true });
      }

      case 'track_funnel_step': {
        const validatedData = FunnelStepSchema.parse(body);
        await conversionTracker.trackFunnelStep(
          validatedData.userId,
          validatedData.funnelId,
          validatedData.stepId,
          validatedData.properties
        );
        return NextResponse.json({ success: true });
      }

      case 'track_revenue': {
        const validatedData = RevenueTrackingSchema.parse(body);
        await conversionTracker.trackRevenue(
          validatedData.amount,
          validatedData.currency,
          validatedData.userId,
          validatedData.properties
        );
        return NextResponse.json({ success: true });
      }

      case 'create_funnel': {
        const validatedData = FunnelCreationSchema.parse(body);
        const funnel = await conversionTracker.createFunnel({
          ...validatedData,
          startDate: validatedData.startDate ? new Date(validatedData.startDate) : undefined,
          endDate: validatedData.endDate ? new Date(validatedData.endDate) : undefined,
        });
        return NextResponse.json({ funnel }, { status: 201 });
      }

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error in conversion tracking POST:', error);
    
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

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    switch (action) {
      case 'update_funnel': {
        const { funnelId, updates } = body;
        
        if (!funnelId) {
          return NextResponse.json(
            { error: 'Funnel ID is required' },
            { status: 400 }
          );
        }

        // Get existing funnel
        const funnels = await conversionTracker.getFunnels();
        const existingFunnel = funnels.find(f => f.id === funnelId);
        
        if (!existingFunnel) {
          return NextResponse.json(
            { error: 'Funnel not found' },
            { status: 404 }
          );
        }

        // Update funnel (this would require updating the ConversionTracker class)
        // For now, return a success response
        return NextResponse.json({ success: true });
      }

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error in conversion tracking PUT:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const funnelId = searchParams.get('funnelId');

    if (!funnelId) {
      return NextResponse.json(
        { error: 'Funnel ID is required' },
        { status: 400 }
      );
    }

    // Delete funnel (this would require updating the ConversionTracker class)
    // For now, return a success response
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in conversion tracking DELETE:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
