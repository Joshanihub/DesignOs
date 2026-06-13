import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ type: string }> }
) {
  try {
    const { type } = await params
    console.log(`[Config API] Fetching type: ${type}`);

    const { createAdminClient } = await import('@/utils/supabase/server');
    const supabase = createAdminClient();

    // Map types to Supabase tables
    const tableMap: Record<string, string> = {
      'frameworks': 'design_frameworks',
      'styles': 'design_styles',
      'modes': 'design_modes',
      'industries': 'industries',
      'color-themes': 'color_themes',
      'device-presets': 'device_presets',
      'quick-prompts': 'quick_prompts',
      'export-options': 'export_options',
      'design-tools': 'design_tools',
      'features': 'features',
      'pricing': 'pricing_plans',
      'testimonials': 'testimonials',
      'faq': 'faqs'
    };

    const tableName = tableMap[type];
    if (!tableName) {
      return NextResponse.json({ error: 'Invalid config type' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .eq('is_active', true);

    if (error) {
      console.error(`Error fetching config ${type}:`, error);
      // Return empty array instead of 500 to keep the app running if table doesn't exist
      if (error.code === 'PGRST204' || error.code === '42P01') {
        return NextResponse.json({ [type.replace(/-./g, x => x[1].toUpperCase())]: [] });
      }
      throw error;
    }

    // Key name transformation (e.g. design-tools -> designTools)
    const keyName = type.replace(/-./g, x => x[1].toUpperCase());
    // Also handle plurals for some types
    const finalKey = keyName.endsWith('s') ? keyName : `${keyName}s`;

    return NextResponse.json({ [finalKey]: data || [] });
  } catch (error) {
    console.error(`Error fetching config:`, error);
    // Return empty array instead of 500 to keep the app running
    return NextResponse.json({ [type.replace(/-./g, x => x[1].toUpperCase())]: [] });
  }
}
