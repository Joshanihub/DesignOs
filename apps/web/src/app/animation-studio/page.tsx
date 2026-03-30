import AnimationStudio from '@/components/animation/animation-studio'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Animation Studio | DesignOS',
  description: 'Professional animation studio with timeline editor, keyframe management, and real-time preview',
  keywords: ['animation', 'timeline', 'keyframe', 'motion design', 'animation editor'],
}

export default function AnimationStudioPage() {
  return <AnimationStudio />
}
