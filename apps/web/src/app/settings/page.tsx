"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { Switch } from '@/components/ui/switch'
import { useUnifiedAuth } from '@/hooks/use-unified-auth'
import { RouteGuard } from '@/components/auth/route-guard'
import { 
  User, 
  Bell, 
  Shield, 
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
  const { user, isSignedIn, isLoading, needsOnboarding, refreshUser } = useUnifiedAuth()
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    emailNotifications: user?.publicMetadata?.emailNotifications ?? true,
    projectUpdates: user?.publicMetadata?.projectUpdates ?? true,
    marketingEmails: user?.publicMetadata?.marketingEmails ?? false,
  })

  // Update form data when user data changes - use real database values
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        emailNotifications: user.publicMetadata?.emailNotifications ?? true,
        projectUpdates: user.publicMetadata?.projectUpdates ?? true,
        marketingEmails: user.publicMetadata?.marketingEmails ?? false,
      })
    }
  }, [user])

  const handleSaveProfile = async () => {
    setLoading(true)
    try {
      // Update user profile via API
      const response = await fetch('/api/profile', {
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
      
      // Refresh global auth state to propagate changes
      await refreshUser();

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

  const handleSaveNotifications = async () => {
    setLoading(true)
    try {
      // Update notification preferences via API
      const response = await fetch('/api/user/preferences', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emailNotifications: formData.emailNotifications,
          projectUpdates: formData.projectUpdates,
          marketingEmails: formData.marketingEmails,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update preferences')
      }
      
      // Refresh global auth state to propagate changes
      await refreshUser();

      toast({
        title: "Preferences Updated",
        description: "Your notification preferences have been updated successfully"
      })
    } catch {
      toast({
        title: "Error",
        description: "Failed to update preferences",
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
    <RouteGuard>
      <div className="pt-24 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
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
              <div className="flex justify-end pt-4 border-t border-[var(--border)]">
                <Button onClick={handleSaveNotifications} disabled={loading} className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] border-0">
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Preferences
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* API Keys Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Key className="w-5 h-5 mr-2 text-[var(--gold)]" />
                AI Provider Keys
              </CardTitle>
              <CardDescription>
                Configure API keys for unlimited AI generation and custom providers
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
                Track your AI generation usage and manage billing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-[var(--dark2)] rounded-lg border border-[var(--border)]">
                  <div className="text-3xl font-bold text-[var(--gold)]">
                    {user?.publicMetadata?.aiGenerationsUsed || 0}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Generations Used</div>
                </div>
                <div className="text-center p-4 bg-[var(--dark2)] rounded-lg border border-[var(--border)]">
                  <div className="text-2xl font-bold text-green-500">
                    {user?.publicMetadata?.aiGenerationsLimit || '∞'}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Plan Limit</div>
                </div>
                <div className="text-center p-4 bg-[var(--dark2)] rounded-lg border border-[var(--border)]">
                  <div className="text-2xl font-bold text-blue-400">
                    {user?.publicMetadata?.aiGenerationsLimit === 'unlimited' ? '∞' : 
                     Math.max(0, Number(user?.publicMetadata?.aiGenerationsLimit || 0) - Number(user?.publicMetadata?.aiGenerationsUsed || 0))}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Remaining</div>
                </div>
              </div>
               <div className="p-4 bg-[var(--gold)]/5 rounded-lg border border-[var(--gold)]/20">
                 <div className="flex items-center gap-3">
                   <div className="w-8 h-8 bg-[var(--gold)] rounded-full flex items-center justify-center">
                     <Check className="w-5 h-5 text-[var(--dark)]" />
                   </div>
                   <div>
                     <h4 className="font-medium text-[var(--text)]">
                       {user?.publicMetadata?.aiGenerationsLimit === 'unlimited' ? 'Unlimited Plan' : 'Usage-Based Plan'}
                     </h4>
                     <p className="text-sm text-[var(--text-muted)]">
                       {user?.publicMetadata?.aiGenerationsLimit === 'unlimited' 
                         ? 'Generate unlimited designs with your current plan'
                         : `You have ${Math.max(0, Number(user?.publicMetadata?.aiGenerationsLimit || 0) - Number(user?.publicMetadata?.aiGenerationsUsed || 0))} generations remaining`}
                     </p>
                   </div>
                 </div>
               </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 border-[var(--border)] bg-[var(--dark2)]/50 text-[var(--text)] hover:bg-[var(--dark)] hover:text-[var(--text)]" onClick={() => router.push('/billing')}>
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
           <Card className="border-rose-900/40 bg-rose-900/10">
             <CardHeader>
               <CardTitle className="flex items-center text-rose-500">
                 <Shield className="w-5 h-5 mr-2" />
                 Danger Zone
               </CardTitle>
               <CardDescription className="text-rose-400/70">
                 Irreversible actions for your account
               </CardDescription>
             </CardHeader>
             <CardContent className="space-y-4">
               <div className="flex items-center justify-between p-4 bg-rose-950/20 rounded-lg border border-rose-900/20">
                 <div>
                   <h4 className="font-medium text-rose-300">Sign Out</h4>
                   <p className="text-sm text-rose-400/80">
                     Sign out of your account and return to homepage
                   </p>
                 </div>
                 <Button variant="outline" size="sm" className="border-rose-900/30 text-rose-400 hover:bg-rose-900/20" onClick={() => window.location.href = '/api/auth/logout'}>
                   <LogOut className="w-4 h-4 mr-2" />
                   Sign Out
                 </Button>
               </div>
               <div className="flex items-center justify-between p-4 bg-rose-950/20 rounded-lg border border-rose-900/20">
                 <div>
                   <h4 className="font-medium text-rose-300">Delete Account</h4>
                   <p className="text-sm text-rose-400/80">
                     Permanently delete your account and all data
                   </p>
                 </div>
                 <Button variant="destructive" size="sm" className="bg-rose-600 hover:bg-rose-700" onClick={handleDeleteAccount}>
                   <Trash2 className="w-4 h-4 mr-2" />
                   Delete Account
                 </Button>
               </div>
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
    </RouteGuard>
  )
}

