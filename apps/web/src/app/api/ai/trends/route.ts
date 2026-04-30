import { NextRequest } from 'next/server';
import { withAPI, createSuccessResponse, createErrorResponse } from '@/lib/api-wrapper';
import { trendEngine } from '@/lib/ai/trend-engine';

export const GET = withAPI(async (req: NextRequest) => {
  try {
    const trends = await trendEngine.getTrendingStyles();
    return createSuccessResponse({
      trends,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error fetching trends:', error);
    return createErrorResponse('Failed to fetch design trends', 500);
  }
}, {
  flowType: 'ai-generator',
  requireAuth: true
});
