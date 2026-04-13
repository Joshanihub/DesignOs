import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/utils/supabase/server'

// GET /api/config/pricing - Get pricing plans from database or config
export async function GET() {
  try {
    const supabase = createAdminClient()
    
    // Try to get pricing plans from database first
    const { data: dbPlans, error } = await supabase
      .from('pricing_plans')
      .select('*')
      .eq('active', true)
      .order('price_order', { ascending: true })
    
    let pricingPlans = []
    
    if (!error && dbPlans && dbPlans.length > 0) {
      // Use database values
      pricingPlans = dbPlans.map(plan => ({
        id: plan.id,
        name: plan.name,
        price: plan.price,
        period: plan.period,
        description: plan.description,
        features: plan.features || [],
        limitations: plan.limitations || [],
        cta: plan.cta,
        popular: plan.popular
      }))
    } else {
      // Fallback to configuration-based pricing
      pricingPlans = [
        {
          id: 'free',
          name: 'Free',
          price: '$0',
          period: 'month',
          description: 'Perfect for trying out DesignOS',
          features: [
            '5 designs per month',
            'Basic templates',
            'Community support',
            'Export to HTML',
            'Basic AI generation'
          ],
          limitations: [
            'Limited to 5 designs/month',
            'Basic templates only',
            'Community support'
          ],
          cta: 'Start Free',
          popular: false
        },
        {
          id: 'pro',
          name: 'Pro',
          price: '$29',
          period: 'month',
          description: 'For professional designers and teams',
          features: [
            'Unlimited designs',
            'Premium templates',
            'Priority support',
            'Export to all formats',
            'Advanced AI features',
            'Collaboration tools',
            'Custom branding',
            'Version history'
          ],
          limitations: [],
          cta: 'Start Pro Trial',
          popular: true
        },
        {
          id: 'enterprise',
          name: 'Enterprise',
          price: 'Custom',
          period: 'month',
          description: 'For large teams and organizations',
          features: [
            'Everything in Pro',
            'Unlimited team members',
            'SSO & advanced security',
            'Dedicated support',
            'Custom integrations',
            'On-premise option',
            'SLA guarantee',
            'Custom training'
          ],
          limitations: [],
          cta: 'Contact Sales',
          popular: false
        }
      ]
    }

    return NextResponse.json({
      success: true,
      pricingPlans
    })

  } catch (error) {
    console.error('Error fetching pricing plans:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch pricing plans',
      pricingPlans: []
    }, { status: 500 })
  }
}
