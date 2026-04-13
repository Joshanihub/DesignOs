import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/utils/supabase/server'

// GET /api/config/features - Get features from database or config
export async function GET() {
  try {
    const supabase = createAdminClient()
    
    // Try to get features from database first
    const { data: dbFeatures, error } = await supabase
      .from('features')
      .select('*')
      .eq('enabled', true)
      .order('order_index', { ascending: true })
    
    let features = []
    
    if (!error && dbFeatures && dbFeatures.length > 0) {
      // Use database values
      features = dbFeatures.map(feature => ({
        id: feature.id,
        title: feature.title,
        description: feature.description,
        icon: feature.icon,
        features: feature.features_list || [],
        highlight: feature.highlight,
        category: feature.category
      }))
    } else {
      // Fallback to configuration-based features
      features = [
        {
          id: 'ai-powered',
          title: 'AI-Powered Generation',
          description: 'Transform your ideas into stunning designs with our advanced AI technology. Simply describe what you want, and watch as our AI creates professional-grade designs in seconds.',
          icon: '🤖',
          features: ['Text-to-design conversion', 'Multiple style options', 'Instant iterations', 'Smart suggestions'],
          highlight: true,
          category: 'core'
        },
        {
          id: 'real-time-collaboration',
          title: 'Real-Time Collaboration',
          description: 'Work together seamlessly with your team in real-time. Share designs, get feedback, and iterate together no matter where you are in world.',
          icon: '👥',
          features: ['Live editing', 'Comment system', 'Version history', 'Share links'],
          highlight: false,
          category: 'collaboration'
        },
        {
          id: 'code-export',
          title: 'Code Export',
          description: 'Export your designs as clean, production-ready code. Choose from multiple frameworks and get pixel-perfect implementations every time.',
          icon: '💻',
          features: ['React/Next.js', 'Vue/Nuxt', 'HTML/CSS', 'Component libraries'],
          highlight: false,
          category: 'export'
        },
        {
          id: 'design-system',
          title: 'Design System',
          description: 'Maintain consistency across all your projects with our comprehensive design system. Reusable components, brand guidelines, and more.',
          icon: '🎨',
          features: ['Component library', 'Style guides', 'Brand tokens', 'Typography system'],
          highlight: false,
          category: 'design'
        },
        {
          id: 'cloud-storage',
          title: 'Cloud Storage',
          description: 'All your designs safely stored in cloud with automatic backups. Access your work from anywhere and never lose your progress.',
          icon: '☁️',
          features: ['Auto-save', 'Version control', 'Unlimited storage', 'Offline mode'],
          highlight: false,
          category: 'storage'
        },
        {
          id: 'analytics',
          title: 'Analytics & Insights',
          description: 'Get detailed insights about your designs and user interactions. Make data-driven decisions to improve your design outcomes.',
          icon: '📊',
          features: ['Usage analytics', 'Performance metrics', 'User feedback', 'A/B testing'],
          highlight: false,
          category: 'analytics'
        }
      ]
    }

    return NextResponse.json({
      success: true,
      features
    })

  } catch (error) {
    console.error('Error fetching features:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch features',
      features: []
    }, { status: 500 })
  }
}
