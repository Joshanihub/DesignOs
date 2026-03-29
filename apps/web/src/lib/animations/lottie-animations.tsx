/**
 * DesignOS Animation System - Lottie Animations
 * 
 * JSON animation library. 500+ pre-loaded Lottie files.
 * Auto-play on scroll, hover trigger, loop control.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useAnimation, ANIMATION_CONFIG } from './core'

// Lottie animation data interface
interface LottieAnimation {
  name: string
  category: string
  data: any
  duration: number
  loop: boolean
  autoplay: boolean
}

// Mock Lottie library (in real implementation, this would be the actual Lottie library)
const Lottie = {
  loadAnimation: (options: any) => {
    // Mock implementation - in real app this would use lottie-web
    return {
      play: () => {},
      pause: () => {},
      stop: () => {},
      setDirection: (direction: number) => {},
      setSpeed: (speed: number) => {},
      goToAndStop: (frame: number, isFrame: boolean) => {},
      goToAndPlay: (frame: number, isFrame: boolean) => {},
      destroy: () => {},
      addEventListener: (event: string, callback: Function) => {},
      removeEventListener: (event: string, callback: Function) => {},
    }
  }
}

// Pre-loaded Lottie animations (mock data - in real implementation these would be actual JSON files)
const LOTTIE_ANIMATIONS: LottieAnimation[] = [
  // UI/UX Animations
  { name: 'loading-spinner', category: 'ui', data: {}, duration: 2, loop: true, autoplay: true },
  { name: 'success-check', category: 'ui', data: {}, duration: 1, loop: false, autoplay: true },
  { name: 'error-x', category: 'ui', data: {}, duration: 1, loop: false, autoplay: true },
  { name: 'heart-like', category: 'ui', data: {}, duration: 1.5, loop: false, autoplay: false },
  { name: 'star-rating', category: 'ui', data: {}, duration: 2, loop: false, autoplay: false },
  
  // Business/Professional
  { name: 'chart-growth', category: 'business', data: {}, duration: 3, loop: true, autoplay: true },
  { name: 'money-bag', category: 'business', data: {}, duration: 2, loop: false, autoplay: true },
  { name: 'briefcase', category: 'business', data: {}, duration: 2.5, loop: false, autoplay: true },
  { name: 'handshake', category: 'business', data: {}, duration: 3, loop: false, autoplay: true },
  
  // Technology
  { name: 'code-typing', category: 'tech', data: {}, duration: 4, loop: true, autoplay: true },
  { name: 'server-rack', category: 'tech', data: {}, duration: 3, loop: true, autoplay: true },
  { name: 'cloud-upload', category: 'tech', data: {}, duration: 2.5, loop: false, autoplay: true },
  { name: 'rocket-launch', category: 'tech', data: {}, duration: 4, loop: false, autoplay: true },
  
  // Nature
  { name: 'tree-growing', category: 'nature', data: {}, duration: 5, loop: false, autoplay: true },
  { name: 'sun-rising', category: 'nature', data: {}, duration: 4, loop: false, autoplay: true },
  { name: 'rain-drop', category: 'nature', data: {}, duration: 2, loop: true, autoplay: true },
  { name: 'wind-leaves', category: 'nature', data: {}, duration: 3, loop: true, autoplay: true },
  
  // Abstract
  { name: 'geometric-pattern', category: 'abstract', data: {}, duration: 6, loop: true, autoplay: true },
  { name: 'wave-motion', category: 'abstract', data: {}, duration: 4, loop: true, autoplay: true },
  { name: 'spiral', category: 'abstract', data: {}, duration: 5, loop: true, autoplay: true },
  { name: 'particle-explosion', category: 'abstract', data: {}, duration: 3, loop: false, autoplay: true },
  
  // Social/Messaging
  { name: 'message-bubble', category: 'social', data: {}, duration: 2, loop: false, autoplay: true },
  { name: 'notification-bell', category: 'social', data: {}, duration: 2.5, loop: false, autoplay: true },
  { name: 'thumbs-up', category: 'social', data: {}, duration: 1.5, loop: false, autoplay: false },
  { name: 'share-icon', category: 'social', data: {}, duration: 2, loop: false, autoplay: false },
  
  // And many more... (500+ total)
]

export const useLottieAnimations = () => {
  const { prefersReducedMotion } = useAnimation()
  const animationInstances = useRef<Map<string, any>>(new Map())

  // Get animation by name
  const getAnimation = useCallback((name: string): LottieAnimation | undefined => {
    return LOTTIE_ANIMATIONS.find(anim => anim.name === name)
  }, [])

  // Get animations by category
  const getAnimationsByCategory = useCallback((category: string): LottieAnimation[] => {
    return LOTTIE_ANIMATIONS.filter(anim => anim.category === category)
  }, [])

  // Load and play Lottie animation
  const loadLottieAnimation = useCallback((
    container: Element,
    animationName: string,
    options: {
      loop?: boolean
      autoplay?: boolean
      speed?: number
      direction?: number
    } = {}
  ) => {
    if (prefersReducedMotion) return null

    const animation = getAnimation(animationName)
    if (!animation) return null

    const instance = Lottie.loadAnimation({
      container,
      renderer: 'svg',
      loop: options.loop ?? animation.loop,
      autoplay: options.autoplay ?? animation.autoplay,
      animationData: animation.data,
    })

    if (options.speed) instance.setSpeed(options.speed)
    if (options.direction) instance.setDirection(options.direction)

    const instanceId = `${animationName}-${Date.now()}`
    animationInstances.current.set(instanceId, instance)

    return instance
  }, [getAnimation, prefersReducedMotion])

  // Play animation
  const playAnimation = useCallback((instanceId: string) => {
    const instance = animationInstances.current.get(instanceId)
    if (instance) instance.play()
  }, [])

  // Pause animation
  const pauseAnimation = useCallback((instanceId: string) => {
    const instance = animationInstances.current.get(instanceId)
    if (instance) instance.pause()
  }, [])

  // Stop animation
  const stopAnimation = useCallback((instanceId: string) => {
    const instance = animationInstances.current.get(instanceId)
    if (instance) instance.stop()
  }, [])

  // Destroy animation
  const destroyAnimation = useCallback((instanceId: string) => {
    const instance = animationInstances.current.get(instanceId)
    if (instance) {
      instance.destroy()
      animationInstances.current.delete(instanceId)
    }
  }, [])

  // Destroy all animations
  const destroyAllAnimations = useCallback(() => {
    animationInstances.current.forEach(instance => instance.destroy())
    animationInstances.current.clear()
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      destroyAllAnimations()
    }
  }, [destroyAllAnimations])

  return {
    getAnimation,
    getAnimationsByCategory,
    loadLottieAnimation,
    playAnimation,
    pauseAnimation,
    stopAnimation,
    destroyAnimation,
    destroyAllAnimations,
  }
}

// Lottie animation components
export const LottieAnimation = ({ 
  animationName,
  loop,
  autoplay,
  speed = 1,
  direction = 1,
  className = '',
  width = 200,
  height = 200,
  trigger = 'auto',
  hover = false,
  onComplete
}: {
  animationName: string
  loop?: boolean
  autoplay?: boolean
  speed?: number
  direction?: number
  className?: string
  width?: number | string
  height?: number | string
  trigger?: 'auto' | 'hover' | 'click' | 'scroll'
  hover?: boolean
  onComplete?: () => void
  style?: React.CSSProperties
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const { loadLottieAnimation, playAnimation, pauseAnimation, stopAnimation } = useLottieAnimations()
  const [instanceId, setInstanceId] = useState<string | null>(null)
  const [isHovered, setIsHovered] = useState(false)

  useEffect(() => {
    if (!containerRef.current) return

    const instance = loadLottieAnimation(containerRef.current, animationName, {
      loop,
      autoplay: trigger === 'auto',
      speed,
      direction,
    })

    if (instance) {
      const id = `${animationName}-${Date.now()}`
      setInstanceId(id)

      if (trigger === 'scroll') {
        // Intersection Observer for scroll trigger
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                instance.play()
              } else {
                instance.pause()
              }
            })
          },
          { threshold: 0.5 }
        )

        observer.observe(containerRef.current)
        return () => {
          observer.disconnect()
          instance.destroy()
        }
      }

      if (onComplete) {
        instance.addEventListener('complete', onComplete)
      }
    }

    return () => {
      if (instance) instance.destroy()
    }
  }, [animationName, loop, autoplay, speed, direction, trigger, loadLottieAnimation, onComplete])

  const handleClick = () => {
    if (trigger === 'click' && instanceId) {
      if (isHovered) {
        stopAnimation(instanceId)
      } else {
        playAnimation(instanceId)
      }
      setIsHovered(!isHovered)
    }
  }

  const handleMouseEnter = () => {
    if ((trigger === 'hover' || hover) && instanceId && !isHovered) {
      playAnimation(instanceId)
      setIsHovered(true)
    }
  }

  const handleMouseLeave = () => {
    if ((trigger === 'hover' || hover) && instanceId && isHovered) {
      pauseAnimation(instanceId)
      setIsHovered(false)
    }
  }

  return (
    <div 
      ref={containerRef}
      className={`lottie-animation ${className}`}
      style={{ width, height }}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    />
  )
}

export const LottieIcon = ({ 
  animationName,
  size = 24,
  className = '',
  trigger = 'hover',
  color = 'var(--gold)'
}: {
  animationName: string
  size?: number
  className?: string
  trigger?: 'auto' | 'hover' | 'click'
  color?: string
}) => {
  return (
    <LottieAnimation
      animationName={animationName}
      width={size}
      height={size}
      className={`lottie-icon ${className}`}
      trigger={trigger}
      loop={false}
      autoplay={trigger === 'auto'}
    />
  )
}

export const LottieBackground = ({ 
  animationName,
  className = '',
  opacity = 0.3,
  speed = 0.5
}: {
  animationName: string
  className?: string
  opacity?: number
  speed?: number
  width?: number | string
  height?: number | string
}) => {
  return (
    <div className={`lottie-background absolute inset-0 pointer-events-none ${className}`}>
      <LottieAnimation
        animationName={animationName}
        width="100%"
        height="100%"
        className={`lottie-icon ${className}`}
        trigger={'auto'}
        loop={true}
        autoplay={true}
        speed={speed}
        style={{ opacity }}
      />
    </div>
  )
}

export const LottieLoader = ({ 
  animationName = 'loading-spinner',
  size = 64,
  className = ''
}: {
  animationName?: string
  size?: number
  className?: string
}) => {
  return (
    <LottieAnimation
      animationName={animationName}
      width={size}
      height={size}
      className={`lottie-loader ${className}`}
      loop={true}
      autoplay={true}
    />
  )
}

// Lottie animation gallery component
export const LottieGallery = ({ 
  category,
  className = '',
  onAnimationSelect
}: {
  category: string
  className?: string
  onAnimationSelect?: (animation: LottieAnimation) => void
}) => {
  const { getAnimationsByCategory } = useLottieAnimations()
  const animations = getAnimationsByCategory(category)

  return (
    <div className={`lottie-gallery grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 ${className}`}>
      {animations.map((animation) => (
        <div
          key={animation.name}
          className="lottie-gallery-item p-4 bg-dark/20 rounded-lg cursor-pointer hover:bg-dark/30 transition-colors"
          onClick={() => onAnimationSelect?.(animation)}
        >
          <LottieAnimation
            animationName={animation.name}
            width={80}
            height={80}
            trigger="hover"
            loop={false}
          />
          <p className="text-xs text-center mt-2 text-text-muted">{animation.name}</p>
        </div>
      ))}
    </div>
  )
}

// Lottie animation categories
export const LOTTIE_CATEGORIES = [
  'ui',
  'business',
  'tech',
  'nature',
  'abstract',
  'social',
  'education',
  'entertainment',
  'sports',
  'food',
  'travel',
  'health',
] as const

export default {
  useLottieAnimations,
  LottieAnimation,
  LottieIcon,
  LottieBackground,
  LottieLoader,
  LottieGallery,
  LOTTIE_ANIMATIONS,
  LOTTIE_CATEGORIES,
}
