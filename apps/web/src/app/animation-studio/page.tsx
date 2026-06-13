import AnimationStudio from '@/components/animation/animation-studio'
import { headers } from 'next/headers'
import { SkipLink } from '@/components/accessibility/skip-link'
import { Navigation } from '@/components/navigation'

export const metadata = {
  title: 'Animation Studio | DesignOS',
  description: 'Professional animation studio with timeline, keyframes, and advanced motion graphics',
  keywords: ['animation', 'motion graphics', 'timeline', 'keyframes', 'animation studio'],
}

export default async function AnimationStudioPage({
  searchParams
}: {
  searchParams: Promise<{ id?: string }>
}) {
  const resolvedParams = await searchParams;
  let projectData = undefined;

  if (resolvedParams.id) {
     try {
       // Using absolute URL base for server-side fetches or relative if we were strictly client side
       // However, Server Components should fetch natively or use Prisma directly.
       // Since we have a modular /api/ route, let's call it via absolute URL
       const headersList = await headers();
       const host = headersList.get('host') || 'localhost:3000';
       const protocol = host.includes('localhost') ? 'http' : 'https';
       const cookie = headersList.get('cookie') || '';
       const res = await fetch(`${protocol}://${host}/api/animation/load?id=${resolvedParams.id}`, {
         cache: 'no-store',
         headers: cookie ? { cookie } : undefined,
       });
       
       if (res.ok) {
          const data = await res.json();
          if (data.success) {
            projectData = data.project;
          }
       }
     } catch (e) {
       console.error("Failed to load animation project Server Side");
     }
  }

  return (
    <>
      <SkipLink />
      <Navigation />
      <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
        <AnimationStudio project={projectData} />
      </div>
    </>
  )
}

