"use client"

import { useEffect, useState } from 'react'
import { useUser, SignOutButton } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { SkipLink } from '@/components/accessibility/skip-link'
import { SettingsNavigation } from '@/components/navigation/SettingsNavigation'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { Switch } from '@/components/ui/switch'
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
  Key
} from 'lucide-react'
import APIKeyManager from '@/components/settings/api-key-manager'

export default function SettingsPage() {
  const { user, isSignedIn } = useUser()
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    emailNotifications: (user?.publicMetadata?.emailNotifications as boolean) ?? true,
    projectUpdates: (user?.publicMetadata?.projectUpdates as boolean) ?? true,
    marketingEmails: (user?.publicMetadata?.marketingEmails as boolean) ?? false,
    darkMode: (user?.publicMetadata?.darkMode as boolean) ?? false,
    compactMode: (user?.publicMetadata?.compactMode as boolean) ?? false
  })

  useEffect(() => {
    if (isSignedIn === false) {
      router.replace('/sign-in')
    }
  }, [isSignedIn, router])

  useEffect(() => {
    setFormData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      emailNotifications: (user?.publicMetadata?.emailNotifications as boolean) ?? true,
      projectUpdates: (user?.publicMetadata?.projectUpdates as boolean) ?? true,
      marketingEmails: (user?.publicMetadata?.marketingEmails as boolean) ?? false,
      darkMode: (user?.publicMetadata?.darkMode as boolean) ?? false,
      compactMode: (user?.publicMetadata?.compactMode as boolean) ?? false
    })
  }, [user])

  if (isSignedIn === false) {
    return null
  }


  const handleSaveProfile = async () => {
    setLoading(true)
    try {
      // Update user profile via Clerk API
      await user?.update({
        firstName: formData.firstName,
        lastName: formData.lastName
      })
      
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
        // Delete user account via Clerk API
        await user?.delete()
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
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name</Label>
                  <Input 
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    placeholder="Enter your first name"
                    className="bg-[var(--dark2)] border-[var(--border)] text-[var(--text)] placeholder-[var(--text-muted)] focus:border-[var(--gold)] focus:ring-[var(--gold)]"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input 
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    placeholder="Enter your last name"
                    className="bg-[var(--dark2)] border-[var(--border)] text-[var(--text)] placeholder-[var(--text-muted)] focus:border-[var(--gold)] focus:ring-[var(--gold)]"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email"
                  type="email"
                  defaultValue={user?.primaryEmailAddress?.emailAddress || ''}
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
                Manage your AI generation credits and subscription
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
                  <div className="text-2xl font-bold text-[var(--gold)]">
                    {Math.max(0, (user?.publicMetadata?.aiGenerationsLimit as number || 10) - (user?.publicMetadata?.aiGenerationsUsed as number || 0))}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Generations Left</div>
                </div>
                <div className="text-center p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
                  <div className="text-2xl font-bold text-blue-400">
                    {user?.publicMetadata?.plan as string || 'Free'}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Current Plan</div>
                </div>
                <div className="text-center p-4 bg-[var(--mid)] rounded-lg border border-[var(--border)]">
                  <div className="text-2xl font-bold text-green-400">
                    {(() => {
                      const now = new Date();
                      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
                      return daysInMonth - now.getDate() + 1;
                    })()}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">Days Until Reset</div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 border-[var(--border)] bg-[var(--dark2)]/50 text-[var(--text)] hover:bg-[var(--mid)] hover:text-[var(--text)]" onClick={() => router.push('/billing')}>
                  <Download className="w-4 h-4 mr-2" />
                  Usage History
                </Button>
                <Button className="flex-1 bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)] border-0" onClick={() => router.push('/billing')}>
                  Upgrade Plan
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
                <SignOutButton>
                  <Button variant="outline" size="sm" className="border-red-800/50 text-red-400 hover:bg-red-900/50">
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </SignOutButton>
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
