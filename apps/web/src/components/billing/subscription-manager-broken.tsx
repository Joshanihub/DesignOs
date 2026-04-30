"use client"

import { useState, useEffect } from 'react'
// Using custom useAuth hook
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { useBillingData } from '@/hooks/use-billing-data'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import { 
  Crown,
  CreditCard,
  Calendar,
  Download,
  ExternalLink,
  AlertCircle,
  CheckCircle,
  XCircle,
  RefreshCw,
  AlertTriangle
} from 'lucide-react'

interface Subscription {
  id: string
  status: string
  current_period_start: number
  current_period_end: number
  cancel_at_period_end: boolean
  items: {
    data: Array<{
      price: {
        id: string
        unit_amount: number
        currency: string
        product: {
          name: string
        }
      }
    }>
  }
}

interface Invoice {
  id: string
  status: string
  total: number
  currency: string
  created: number
  due_date: number | null
  hosted_invoice_url: string
  invoice_pdf: string
}

export function SubscriptionManager() {
  const { user, isSignedIn } = useUnifiedAuth()
  const { currentPlan, config } = useBillingData()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])

  useEffect(() => {
    if (isSignedIn) {
      fetchSubscriptionData()
    }
  }, [isSignedIn])

  const fetchSubscriptionData = async () => {
    try {
      // Only fetch if Stripe is configured
      if (!config.stripeConfigured) {
        console.log('Stripe not configured, using default values')
        setSubscriptions([])
        setInvoices([])
        return
      }

      // Add better error handling for the fetch itself
      let response
      try {
        response = await fetch('/api/stripe/subscriptions', {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'x-user-id': user?.id || ''
          }
        })
      } catch (fetchError) {
        console.error('Network fetch error in subscriptions:', fetchError)
        console.log('Network error in subscriptions, using default values')
        setSubscriptions([])
        setInvoices([])
        return
      }
      
      // Always try to get the response data
      const data = await response.json().catch(() => ({}))
      
      // Handle various error conditions gracefully
      if (!response.ok || data.error === 'Stripe not configured' || data.error === 'Failed to fetch subscriptions') {
        console.log('Stripe not configured or API error, using default values')
        setSubscriptions([])
        setInvoices([])
        return
      }
      
      if (response.status === 404) {
        // User not found or no Stripe customer ID - use defaults
        setSubscriptions([])
        setInvoices([])
        return
      }
      
      setSubscriptions(data.subscriptions || [])
      setInvoices(data.invoices || [])
    } catch (error) {
      console.error('Failed to fetch subscription data:', error)
      // Set default values when API fails
      setSubscriptions([])
      setInvoices([])
    }
  }

  const handleManageBilling = async () => {
    setLoading(true)
    try {
      // Only proceed if Stripe is configured
      if (!config.stripeConfigured) {
        toast({
          title: "Billing Not Available",
          description: "Billing management is not configured. Please contact support.",
          variant: "destructive",
        })
        return
      }

      const response = await fetch('/api/stripe/portal', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user?.id || ''
        }
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      
      if (data.url) {
        window.location.href = data.url
      } else {
        throw new Error('Failed to create billing portal session')
      }
    } catch (error) {
      console.error('Billing portal error:', error)
      toast({
        title: "Billing Portal Error",
        description: "Unable to access billing management. Please try again later.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-500/20 text-green-400 border-green-500/50'
      case 'past_due':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50'
      case 'canceled':
        return 'bg-red-500/20 text-red-400 border-red-500/50'
      case 'incomplete':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/50'
      default:
        return 'bg-gray-500/20 text-[var(--text-muted)] border-gray-500/50'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return <CheckCircle className="w-4 h-4" />
      case 'past_due':
        return <AlertCircle className="w-4 h-4" />
      case 'canceled':
        return <XCircle className="w-4 h-4" />
      default:
        return <RefreshCw className="w-4 h-4" />
    }
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString()
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100)
  }

  if (!isSignedIn) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Crown className="w-5 h-5 mr-2 text-[var(--gold)]" />
            Current Plan
          </CardTitle>
          <CardDescription>
            Manage your subscription and billing preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-[var(--text)] capitalize">
                {currentPlan?.name || 'Free'} Plan
              </h3>
              <p className="text-sm text-[var(--text-muted)]">
                {subscriptions.length > 0 
                  ? `Active since ${formatDate(subscriptions[0].current_period_start)}`
                  : currentPlan?.id === 'free' 
                    ? 'Free plan - perfect for getting started'
                    : 'No active subscription'
                }
              </p>
              {currentPlan?.id === 'free' && (
                <div className="mt-2 p-2 bg-green-900/20 border border-green-800/50 rounded text-sm text-green-300">
                  <CheckCircle className="w-3 h-3 inline mr-1" />
                  3 projects, 10 AI generations/month
                </div>
              )}
              {currentPlan?.id === 'pro' && (
                <div className="mt-2 p-2 bg-blue-900/20 border border-blue-800/50 rounded text-sm text-blue-300">
                  <CheckCircle className="w-3 h-3 inline mr-1" />
                  Unlimited projects, 200 AI generations/month
                </div>
              )}
              {currentPlan?.id === 'team' && (
                <div className="mt-2 p-2 bg-purple-900/20 border border-purple-800/50 rounded text-sm text-purple-300">
                  <CheckCircle className="w-3 h-3 inline mr-1" />
                  Team collaboration, 500 AI generations/month
                </div>
              )}
            </div>
            <Button
              onClick={handleManageBilling}
              disabled={loading || !config.stripeConfigured || subscriptions.length === 0}
              className={!config.stripeConfigured || subscriptions.length === 0 ? "bg-[var(--mid)] text-[var(--text-muted)] border-[var(--border)] cursor-not-allowed" : "bg-[var(--gold)] text-[var(--dark)] hover:bg-[var(--gold-light)]"}
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : !config.stripeConfigured || subscriptions.length === 0 ? (
                <>
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  {!config.stripeConfigured ? 'Billing Unavailable' : 'Upgrade to Manage'}
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Manage Billing
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Active Subscriptions */}
      {subscriptions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Active Subscriptions</CardTitle>
            <CardDescription>
              Your current subscription details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {subscriptions.map((subscription) => (
              <div key={subscription.id} className="border border-[var(--border)] rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(subscription.status)}>
                      {getStatusIcon(subscription.status)}
                      <span className="ml-1 capitalize">{subscription.status}</span>
                    </Badge>
                    {subscription.cancel_at_period_end && (
                      <Badge variant="outline" className="border-yellow-500/50 text-yellow-400">
                        Cancels at period end
                      </Badge>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-[var(--text)]">
                      {formatCurrency(
                        subscription.items.data[0]?.price?.unit_amount || 0,
                        subscription.items.data[0]?.price?.currency || 'USD'
                      )} / month
                    </div>
                    <div className="text-sm text-[var(--text-muted)]">
                      {subscription.items.data[0]?.price?.product?.name}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center text-sm text-[var(--text-muted)]">
                  <Calendar className="w-4 h-4 mr-2" />
                  <span>
                    Current period: {formatDate(subscription.current_period_start)} - {formatDate(subscription.current_period_end)}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Invoice History */}
      {invoices.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Invoice History</CardTitle>
            <CardDescription>
              Download your past invoices and receipts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {invoices.map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between p-3 border border-[var(--border)] rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Badge className={getStatusColor(invoice.status)}>
                      {getStatusIcon(invoice.status)}
                      <span className="ml-1 capitalize">{invoice.status}</span>
                    </Badge>
                    <div>
                      <div className="font-medium text-[var(--text)]">
                        {formatCurrency(invoice.total, invoice.currency)}
                      </div>
                      <div className="text-sm text-[var(--text-muted)]">
                        {formatDate(invoice.created)}
                        {invoice.due_date && ` • Due ${formatDate(invoice.due_date)}`}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {invoice.hosted_invoice_url && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(invoice.hosted_invoice_url, '_blank')}
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        View
                      </Button>
                    )}
                    {invoice.invoice_pdf && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(invoice.invoice_pdf, '_blank')}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        PDF
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

