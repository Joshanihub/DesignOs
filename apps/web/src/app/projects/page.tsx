import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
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

  return <ProjectsClient />
}
