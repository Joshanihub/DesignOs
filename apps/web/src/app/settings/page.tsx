"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { SkipLink } from '@/components/accessibility/skip-link'
import { SettingsNavigation } from '@/components/navigation/SettingsNavigation'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { Switch } from '@/components/ui/switch'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { 
  User, 
  Bell, 
  Shield, 
  Palette,
  CreditCard,
  Download,
  Trash2,
  Save,
  LogOut,
  Key,
  Check
} from 'lucide-react'
import APIKeyManager from '@/components/settings/api-key-manager'

export default function SettingsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  
  // Use unified auth system - no hardcoded fallbacks
  const { user, isSignedIn, isLoading, needsOnboarding } = useUnifiedAuth()
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    emailNotifications: user?.publicMetadata?.emailNotifications ?? true,
    projectUpdates: user?.publicMetadata?.projectUpdates ?? true,
    marketingEmails: user?.publicMetadata?.marketingEmails ?? false,
    darkMode: user?.publicMetadata?.darkMode ?? false,
    compactMode: user?.publicMetadata?.compactMode ?? false
  })

  // Update form data when user data changes - use real database values
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        emailNotifications: user.publicMetadata?.emailNotifications ?? true,
        projectUpdates: user.publicMetadata?.projectUpdates ?? true,
        marketingEmails: user.publicMetadata?.marketingEmails ?? false,
        darkMode: user.publicMetadata?.darkMode ?? false,
        compactMode: user.publicMetadata?.compactMode ?? false
      })
    }
  }, [user])

  // Check authentication and loading state - use unified auth
  if (isLoading) {
    return (
      <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <SkipLink />
        <div className="flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--gold)] mx-auto mb-4"></div>
            <p>Loading authentication...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!isSignedIn) {
    return (
      <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <SkipLink />
        <div className="flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-[var(--gold)] mb-4">Authentication Required</h1>
            <p className="mb-4">Please sign in to access settings.</p>
            <button 
              onClick={() => router.push('/sign-in')}
              className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] rounded hover:bg-[var(--gold-light)]"
            >
              Go to Sign-in
            </button>
          </div>
        </div>
      </div>
    )
  }

  const handleSaveProfile = async () => {
    setLoading(true)
    try {
      // Update user profile via API
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update profile')
      }
      
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully"
      })
    } catch {
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      try {
        // Delete user account via API
        const response = await fetch('/api/auth/account', {
          method: 'DELETE',
        })

        if (!response.ok) {
          throw new Error('Failed to delete account')
        }

        router.push('/')
      } catch {
        toast({
          title: "Error",
          description: "Failed to delete account",
          variant: "destructive"
        })
      }
    }
  }

  return (
    <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <SettingsNavigation />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--text)]">Settings</h1>
          <p className="text-[var(--text-muted)] mt-2">Manage your account and preferences</p>
        </div>

        <div className="space-y-6">
          {/* Profile Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="w-5 h-5 mr-2 text-[var(--gold)]" />
                Profile Information
              </CardTitle>
              <CardDescription>
                Update your personal information and profile details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input 
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Enter your full name"
                  className="bg-[var(--dark2)] border-[var(--border)] text-[var(--text)] placeholder-[var(--text-muted)] focus:border-[var(--gold)] focus:ring-[var(--gold)]"
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email"
                  type="email"
                  defaultValue={user?.email || ''}
                  disabled
                  className="bg-[var(--dark2)]/50 border-[var(--border)] text-[var(--text-muted)] cursor-not-allowed"
                />
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  Email cannot be changed here. Contact support if needed.
                </p>
              </div>
              <div className="flex justify-end">
                <Button onClick={handleSaveProfile} disabled={loading} className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] border-0">
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notifications Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="w-5 h-5 mr-2 text-[var(--gold)]" />
                Notifications
              </CardTitle>
              <CardDescription>
                Configure your notification preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="emailNotifications">Email Notifications</Label>
                  <p className="text-sm text-[var(--text-muted)]">
                    Receive updates about your projects and account activity
                  </p>
                </div>
                <Switch 
                  id="emailNotifications" 
                  checked={formData.emailNotifications || false}
                  onCheckedChange={(checked) => setFormData({...formData, emailNotifications: checked})}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="projectUpdates">Project Updates</Label>
                  <p className="text-sm text-[var(--text-muted)]">
                    Get notified when AI generation completes
                  </p>
                </div>
                <Switch 
                  id="projectUpdates" 
                  checked={formData.projectUpdates || false}
                  onCheckedChange={(checked) => setFormData({...formData, projectUpdates: checked})}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="marketingEmails">Marketing Emails</Label>
                  <p className="text-sm text-[var(--text-muted)]">
                    Receive product updates and announcements
                  </p>
                </div>
                <Switch 
                  id="marketingEmails" 
                  checked={formData.marketingEmails || false}
                  onCheckedChange={(checked) => setFormData({...formData, marketingEmails: checked})}
                />
              </div>
            </CardContent>
          </Card>

          {/* Appearance Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Palette className="w-5 h-5 mr-2 text-[var(--gold)]" />
                Appearance
              </CardTitle>
              <CardDescription>
                Customize your interface preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="darkMode">Dark Mode</Label>
                  <p className="text-sm text-[var(--text-muted)]">
                    Use dark theme across the application
                  </p>
                </div>
                <Switch 
                  id="darkMode" 
                  checked={formData.darkMode || false}
                  onCheckedChange={(checked) => setFormData({...formData, darkMode: checked})}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="compactMode">Compact View</Label>
                  <p className="text-sm text-[var(--text-muted)]">
                    Use more compact interface layout
                  </p>
                </div>
                <Switch 
                  id="compactMode" 
                  checked={formData.compactMode || false}
                  onCheckedChange={(checked) => setFormData({...formData, compactMode: checked})}
                />
              </div>
            </CardContent>
          </Card>

          {/* API Keys Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Key className="w-5 h-5 mr-2 text-[var(--gold)]" />
                API Keys
              </CardTitle>
              <CardDescription>
                Manage your own AI provider API keys for unlimited usage
              </CardDescription>
            </CardHeader>
            <CardContent>
              <APIKeyManager />
            </CardContent>
          </Card>

          {/* AI Usage Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CreditCard className="w-5 h-5 mr-2 text-[var(--gold)]" />
                AI Usage & Billing
              </CardTitle>
              <CardDescription>
                Unlimited AI generations with your own API keys
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
                  <div className="text-3xl font-bold text-green-500">
                    â
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Unlimited Generations</div>
                </div>
                <div className="text-center p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
                  <div className="text-2xl font-bold text-[var(--gold)]">
                    UNLIMITED
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Current Plan</div>
                </div>
                <div className="text-center p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
                  <div className="text-2xl font-bold text-blue-400">
                    â
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">No Limits</div>
                </div>
              </div>
              <div className="p-4 bg-green-500/10 rounded-lg border border-green-500/30">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-medium text-[var(--text)]">Unlimited AI Generation Enabled</h4>
                    <p className="text-sm text-[var(--text-muted)]">
                      Generate as many designs as you want with no usage restrictions. Add your own API keys for better performance and reliability.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 border-[var(--border)] bg-[var(--dark2)]/50 text-[var(--text)] hover:bg-[var(--mid)] hover:text-[var(--text)]" onClick={() => router.push('/billing')}>
                  <Download className="w-4 h-4 mr-2" />
                  Usage History
                </Button>
                <Button className="flex-1 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] border-0" onClick={() => router.push('/settings')}>
                  <Key className="w-4 h-4 mr-2" />
                  Manage API Keys
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-red-800/50 bg-red-900/20">
            <CardHeader>
              <CardTitle className="flex items-center text-red-600">
                <Shield className="w-5 h-5 mr-2" />
                Danger Zone
              </CardTitle>
              <CardDescription>
                Irreversible actions for your account
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-red-900/30 rounded-lg">
                <div>
                  <h4 className="font-medium text-red-300">Sign Out</h4>
                  <p className="text-sm text-red-400">
                    Sign out of your account and return to homepage
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => window.location.href = '/api/auth/logout'}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>
              <div className="flex items-center justify-between p-4 bg-red-900/30 rounded-lg">
                <div>
                  <h4 className="font-medium text-red-300">Delete Account</h4>
                  <p className="text-sm text-red-400">
                    Permanently delete your account and all data
                  </p>
                </div>
                <Button variant="destructive" size="sm" onClick={handleDeleteAccount}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
