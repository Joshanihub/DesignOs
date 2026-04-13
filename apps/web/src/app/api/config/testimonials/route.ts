import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/utils/supabase/server'

// GET /api/config/testimonials - Get testimonials from database or config
export async function GET() {
  try {
    const supabase = createAdminClient()
    
    // Try to get testimonials from database first
    const { data: dbTestimonials, error } = await supabase
      .from('testimonials')
      .select('*')
      .eq('active', true)
      .order('order_index', { ascending: true })
    
    let testimonials = []
    
    if (!error && dbTestimonials && dbTestimonials.length > 0) {
      // Use database values
      testimonials = dbTestimonials.map(testimonial => ({
        id: testimonial.id,
        name: testimonial.name,
        role: testimonial.role,
        company: testimonial.company,
        content: testimonial.content,
        avatar: testimonial.avatar,
        rating: testimonial.rating
      }))
    } else {
      // Fallback to configuration-based testimonials
      testimonials = [
        {
          id: 'testimonial-1',
          name: 'Alex Chen',
          role: 'Product Designer',
          company: 'Tech Company',
          content: 'DesignOS has revolutionized our design workflow. What used to take days now takes hours, and quality is exceptional.',
          avatar: '/api/placeholder/avatar/alex',
          rating: 5
        },
        {
          id: 'testimonial-2',
          name: 'Jordan Rodriguez',
          role: 'Frontend Developer',
          company: 'Startup',
          content: 'The code export feature is a game-changer. I get pixel-perfect implementations every time, which saves me countless hours.',
          avatar: '/api/placeholder/avatar/jordan',
          rating: 5
        },
        {
          id: 'testimonial-3',
          name: 'Taylor Watson',
          role: 'Marketing Manager',
          company: 'Growth Co',
          content: 'Our landing pages have never looked better. The AI understands our brand and creates designs that convert.',
          avatar: '/api/placeholder/avatar/taylor',
          rating: 5
        }
      ]
    }

    return NextResponse.json({
      success: true,
      testimonials
    })

  } catch (error) {
    console.error('Error fetching testimonials:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch testimonials',
      testimonials: []
    }, { status: 500 })
  }
}
