import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Folder, Search, Filter, Grid, List, MoreVertical, Sparkles } from 'lucide-react'
import { ProjectsClient } from './projects-client'


export default async function ProjectsPage() {
  const user = await currentUser()
  
  if (!user) {
    redirect('/sign-in')
  }

  // Check if user has completed onboarding
  const hasCompletedOnboarding = user.publicMetadata?.onboardingCompleted
  if (!hasCompletedOnboarding) {
    redirect('/onboarding')
  }

  return <ProjectsClient user={user} />
}
