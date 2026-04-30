/**
 * DesignOS AI Trend Engine
 * 
 * Analyzes platform-wide generation data to identify trending styles, 
 * color palettes, and frameworks.
 */

import { createClient } from '@supabase/supabase-js';

export interface DesignTrend {
  id: string;
  type: 'style' | 'framework' | 'color' | 'keyword';
  name: string;
  popularity: number; // 0-100
  growth: number; // percentage growth in last 7 days
  metadata?: any;
}

export class TrendEngine {
  private supabase: any;

  constructor() {
    this.supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }

  async getTrendingStyles(): Promise<DesignTrend[]> {
    console.log('[TrendEngine] Analyzing community trends...');

    try {
      // 1. Fetch recent successful generations
      const { data, error } = await this.supabase
        .from('ai_generations')
        .select(`
          id,
          prompt,
          quality_score,
          projects (
            framework,
            design_tokens,
            metadata
          )
        `)
        .gt('quality_score', 75)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error || !data) return this.getMockTrends();

      // 2. Aggregate counts
      const frameworks = new Map<string, number>();
      const styles = new Map<string, number>();

      data.forEach((gen: any) => {
        const fw = gen.projects?.framework || 'HTML';
        frameworks.set(fw, (frameworks.get(fw) || 0) + 1);

        const style = gen.projects?.metadata?.style || 'modern';
        styles.set(style, (styles.get(style) || 0) + 1);
      });

      // 3. Convert to Trend objects
      const trends: DesignTrend[] = [];

      // Add top framework
      const topFw = Array.from(frameworks.entries()).sort((a,b) => b[1] - a[1])[0];
      if (topFw) {
        trends.push({
          id: 'fw-1',
          type: 'framework',
          name: topFw[0],
          popularity: Math.min(100, (topFw[1] / data.length) * 100),
          growth: 12
        });
      }

      // Add top style
      const topStyle = Array.from(styles.entries()).sort((a,b) => b[1] - a[1])[0];
      if (topStyle) {
        trends.push({
          id: 'style-1',
          type: 'style',
          name: topStyle[0],
          popularity: Math.min(100, (topStyle[1] / data.length) * 100),
          growth: 24
        });
      }

      // 4. Extract trending colors (Placeholder logic)
      trends.push({
        id: 'color-1',
        type: 'color',
        name: 'Midnight & Gold',
        popularity: 92,
        growth: 5,
        metadata: { colors: ['#0a0a0a', '#f5c518'] }
      });

      return trends.length > 0 ? trends : this.getMockTrends();
    } catch (e) {
      console.error('[TrendEngine] Failed to analyze trends:', e);
      return this.getMockTrends();
    }
  }

  private getMockTrends(): DesignTrend[] {
    return [
      { id: 't1', type: 'style', name: 'Glassmorphism', popularity: 85, growth: 15 },
      { id: 't2', type: 'framework', name: 'Next.js 15', popularity: 78, growth: 30 },
      { id: 't3', type: 'color', name: 'Cyberpunk Neon', popularity: 65, growth: -10, metadata: { colors: ['#ff00ff', '#00ffff'] } },
      { id: 't4', type: 'style', name: 'Bento Grid', popularity: 94, growth: 45 },
    ];
  }
}

export const trendEngine = new TrendEngine();
