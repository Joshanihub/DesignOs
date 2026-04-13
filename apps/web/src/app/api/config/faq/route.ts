import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/utils/supabase/server'

// GET /api/config/faq - Get FAQ from database or config
export async function GET() {
  try {
    const supabase = createAdminClient()
    
    // Try to get FAQ from database first
    const { data: dbFAQ, error } = await supabase
      .from('faq')
      .select('*')
      .eq('active', true)
      .order('order_index', { ascending: true })
    
    let faq = []
    
    if (!error && dbFAQ && dbFAQ.length > 0) {
      // Use database values
      faq = dbFAQ.map(item => ({
        id: item.id,
        question: item.question,
        answer: item.answer,
        category: item.category
      }))
    } else {
      // Fallback to configuration-based FAQ
      faq = [
        {
          id: 'faq-1',
          question: 'How does the AI generation work?',
          answer: 'Our AI uses advanced machine learning models trained on millions of designs. Simply describe what you want, and the AI creates a unique design based on your specifications, style preferences, and industry best practices.',
          category: 'ai'
        },
        {
          id: 'faq-2',
          question: 'Can I export my designs to code?',
          answer: 'Yes! DesignOS supports exporting to multiple frameworks including React, Next.js, Vue, and plain HTML. The generated code is clean, production-ready, and follows best practices.',
          category: 'export'
        },
        {
          id: 'faq-3',
          question: 'Is there a limit to how many designs I can create?',
          answer: 'Free users can create up to 5 designs per month. Pro users have unlimited designs, and Enterprise users have unlimited designs with additional team features.',
          category: 'pricing'
        },
        {
          id: 'faq-4',
          question: 'Can I collaborate with my team?',
          answer: 'Pro and Enterprise plans include real-time collaboration features. You can share designs, leave comments, and work together in real-time.',
          category: 'collaboration'
        },
        {
          id: 'faq-5',
          question: 'What happens to my designs if I cancel?',
          answer: 'Your designs are always accessible and you can export them at any time. However, you won\'t be able to create new designs or use premium features after cancellation.',
          category: 'billing'
        }
      ]
    }

    return NextResponse.json({
      success: true,
      faq
    })

  } catch (error) {
    console.error('Error fetching FAQ:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch FAQ',
      faq: []
    }, { status: 500 })
  }
}
