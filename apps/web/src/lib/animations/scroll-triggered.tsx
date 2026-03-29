/**
 * DesignOS Animation System - Scroll-Triggered Animations
 * 
 * IntersectionObserver fires GSAP ScrollTrigger.
 * Count-up numbers, progress bars, reveal from sides, parallax layers.
 */

import { useEffect, useRef, useState, useCallback } from 'react'
import { gsap } from 'gsap'
import { useScrollTrigger, useIntersectionObserver, ANIMATION_CONFIG } from './core'

// Helper to convert Element[] to NodeList
const createNodeList = (elements: Element[]): NodeList => {
  const fragment = document.createDocumentFragment();
  elements.forEach(el => fragment.appendChild(el.cloneNode(true)));
  return fragment.childNodes;
}

// Helper to convert HTMLCollection to NodeList  
const createNodeListFromCollection = (collection: HTMLCollection): NodeList => {
  return createNodeList(Array.from(collection));
}

export const useScrollAnimations = () => {
  const { createScrollTrigger } = useScrollTrigger()
  const { createObserver } = useIntersectionObserver()
  const [counters, setCounters] = useState<Map<string, number>>(new Map())

  // Count-up animation
  const animateCounter = useCallback((
    element: Element,
    targetValue: number,
    duration: number = 2,
    options: { prefix?: string; suffix?: string; decimals?: number } = {}
  ) => {
    const { prefix = '', suffix = '', decimals = 0 } = options
    let currentValue = 0
    
    const counter = {
      getValue: () => currentValue,
      setValue: (value: number) => {
        currentValue = value
        const displayValue = decimals > 0 ? value.toFixed(decimals) : Math.floor(value).toString()
        element.textContent = `${prefix}${displayValue}${suffix}`
      }
    }

    gsap.to(counter, {
      getValue: targetValue,
      duration,
      ease: 'power2.out',
      onUpdate: function() {
        counter.setValue(this.targets()[0].getValue())
      }
    })
  }, [])

  // Progress bar animation
  const animateProgressBar = useCallback((
    element: Element,
    targetWidth: number,
    duration: number = 1.5
  ) => {
    gsap.set(element, { width: 0 })
    gsap.to(element, {
      width: `${targetWidth}%`,
      duration,
      ease: 'power2.out',
    })
  }, [])

  // Reveal from sides
  const animateRevealFromLeft = useCallback((
    elements: string | Element | NodeList | HTMLCollection,
    trigger: Element,
    distance: number = 100
  ) => {
    gsap.set(elements, { x: -distance, opacity: 0 })
    
    createScrollTrigger(elements, {
      x: 0,
      opacity: 1,
      duration: ANIMATION_CONFIG.DURATION.NORMAL,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
    }, {
      trigger,
      start: 'top 80%',
      end: 'bottom 20%',
    }, 'reveal-left')
  }, [createScrollTrigger])

  const animateRevealFromRight = useCallback((
    elements: string | Element | NodeList | HTMLCollection,
    trigger: Element,
    distance: number = 100
  ) => {
    gsap.set(elements, { x: distance, opacity: 0 })
    
    createScrollTrigger(elements, {
      x: 0,
      opacity: 1,
      duration: ANIMATION_CONFIG.DURATION.NORMAL,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
    }, {
      trigger,
      start: 'top 80%',
      end: 'bottom 20%',
    }, 'reveal-right')
  }, [createScrollTrigger])

  const animateRevealFromTop = useCallback((
    elements: string | Element | NodeList | HTMLCollection,
    trigger: Element,
    distance: number = 100
  ) => {
    gsap.set(elements, { y: -distance, opacity: 0 })
    
    createScrollTrigger(elements, {
      y: 0,
      opacity: 1,
      duration: ANIMATION_CONFIG.DURATION.NORMAL,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
    }, {
      trigger,
      start: 'top 80%',
      end: 'bottom 20%',
    }, 'reveal-top')
  }, [createScrollTrigger])

  const animateRevealFromBottom = useCallback((
    elements: string | Element | NodeList | HTMLCollection,
    trigger: Element,
    distance: number = 100
  ) => {
    gsap.set(elements, { y: distance, opacity: 0 })
    
    createScrollTrigger(elements, {
      y: 0,
      opacity: 1,
      duration: ANIMATION_CONFIG.DURATION.NORMAL,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
    }, {
      trigger,
      start: 'top 80%',
      end: 'bottom 20%',
    }, 'reveal-bottom')
  }, [createScrollTrigger])

  // Parallax layers
  const animateParallax = useCallback((
    elements: string | Element | NodeList,
    trigger: Element,
    speed: number = 0.5
  ) => {
    createScrollTrigger(elements, {
      yPercent: -50 * speed,
    }, {
      trigger,
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1,
    }, 'parallax')
  }, [createScrollTrigger])

  // Scale reveal
  const animateScaleReveal = useCallback((
    elements: string | Element | NodeList,
    trigger: Element
  ) => {
    gsap.set(elements, { scale: 0, opacity: 0 })
    
    createScrollTrigger(elements, {
      scale: 1,
      opacity: 1,
      duration: ANIMATION_CONFIG.DURATION.NORMAL,
      ease: ANIMATION_CONFIG.EASING.BOUNCE,
    }, {
      trigger,
      start: 'top 80%',
      end: 'bottom 20%',
    }, 'scale-reveal')
  }, [createScrollTrigger])

  // Rotate reveal
  const animateRotateReveal = useCallback((
    elements: string | Element | NodeList,
    trigger: Element,
    rotation: number = 180
  ) => {
    gsap.set(elements, { rotation, opacity: 0, scale: 0.8 })
    
    createScrollTrigger(elements, {
      rotation: 0,
      opacity: 1,
      scale: 1,
      duration: ANIMATION_CONFIG.DURATION.NORMAL,
      ease: ANIMATION_CONFIG.EASING.ELASTIC,
    }, {
      trigger,
      start: 'top 80%',
      end: 'bottom 20%',
    }, 'rotate-reveal')
  }, [createScrollTrigger])

  // Staggered reveal
  const animateStaggeredReveal = useCallback((
    elements: string | Element | NodeList,
    trigger: Element,
    direction: 'up' | 'down' | 'left' | 'right' = 'up'
  ) => {
    const directions = {
      up: { y: 50, opacity: 0 },
      down: { y: -50, opacity: 0 },
      left: { x: 50, opacity: 0 },
      right: { x: -50, opacity: 0 },
    }

    gsap.set(elements, directions[direction])
    
    createScrollTrigger(elements, {
      x: 0,
      y: 0,
      opacity: 1,
      duration: ANIMATION_CONFIG.DURATION.NORMAL,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
      stagger: ANIMATION_CONFIG.STAGGER.NORMAL,
    }, {
      trigger,
      start: 'top 80%',
      end: 'bottom 20%',
    }, 'staggered-reveal')
  }, [createScrollTrigger])

  return {
    animateCounter,
    animateProgressBar,
    animateRevealFromLeft,
    animateRevealFromRight,
    animateRevealFromTop,
    animateRevealFromBottom,
    animateParallax,
    animateScaleReveal,
    animateRotateReveal,
    animateStaggeredReveal,
  }
}

// Scroll animation components
export const ScrollCounter = ({ 
  value, 
  prefix = '', 
  suffix = '', 
  decimals = 0,
  duration = 2,
  className = ''
}: {
  value: number
  prefix?: string
  suffix?: string
  decimals?: number
  duration?: number
  className?: string
}) => {
  const elementRef = useRef<HTMLSpanElement>(null)
  const { animateCounter } = useScrollAnimations()
  const [hasAnimated, setHasAnimated] = useState(false)

  useEffect(() => {
    if (!elementRef.current || hasAnimated) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            animateCounter(elementRef.current!, value, duration, { prefix, suffix, decimals })
            setHasAnimated(true)
          }
        })
      },
      { threshold: 0.5 }
    )

    observer.observe(elementRef.current)
    return () => observer.disconnect()
  }, [value, prefix, suffix, decimals, duration, animateCounter, hasAnimated])

  return <span ref={elementRef} className={className}>0{suffix}</span>
}

export const ScrollProgressBar = ({ 
  width, 
  duration = 1.5,
  className = '',
  color = 'bg-gold'
}: {
  width: number
  duration?: number
  className?: string
  color?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animateProgressBar } = useScrollAnimations()
  const [hasAnimated, setHasAnimated] = useState(false)

  useEffect(() => {
    if (!elementRef.current || hasAnimated) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            animateProgressBar(elementRef.current!, width, duration)
            setHasAnimated(true)
          }
        })
      },
      { threshold: 0.5 }
    )

    observer.observe(elementRef.current)
    return () => observer.disconnect()
  }, [width, duration, animateProgressBar, hasAnimated])

  return (
    <div className={`w-full bg-dark/20 rounded-full h-2 overflow-hidden ${className}`}>
      <div 
        ref={elementRef}
        className={`h-full ${color} rounded-full transition-none`}
        style={{ width: 0 }}
      />
    </div>
  )
}

export const ScrollReveal = ({ 
  children, 
  direction = 'up',
  distance = 100,
  delay = 0,
  className = ''
}: {
  children: React.ReactNode
  direction?: 'up' | 'down' | 'left' | 'right'
  distance?: number
  delay?: number
  className?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animateRevealFromTop, animateRevealFromBottom, animateRevealFromLeft, animateRevealFromRight } = useScrollAnimations()
  const [hasAnimated, setHasAnimated] = useState(false)

  useEffect(() => {
    if (!elementRef.current || hasAnimated) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setTimeout(() => {
              switch (direction) {
                case 'up':
                  animateRevealFromTop(elementRef.current!.children, elementRef.current!, distance)
                  break
                case 'down':
                  animateRevealFromBottom(elementRef.current!.children, elementRef.current!, distance)
                  break
                case 'left':
                  animateRevealFromLeft(elementRef.current!.children, elementRef.current!, distance)
                  break
                case 'right':
                  animateRevealFromRight(elementRef.current!.children, elementRef.current!, distance)
                  break
              }
            }, delay)
            setHasAnimated(true)
          }
        })
      },
      { threshold: 0.1 }
    )

    observer.observe(elementRef.current)
    return () => observer.disconnect()
  }, [direction, distance, delay, animateRevealFromTop, animateRevealFromBottom, animateRevealFromLeft, animateRevealFromRight, hasAnimated])

  return <div ref={elementRef} className={className}>{children}</div>
}

export const ScrollParallax = ({ 
  children, 
  speed = 0.5,
  className = ''
}: {
  children: React.ReactNode
  speed?: number
  className?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animateParallax } = useScrollAnimations()
  const [hasSetup, setHasSetup] = useState(false)

  useEffect(() => {
    if (!elementRef.current || hasSetup) return

    animateParallax(createNodeListFromCollection(elementRef.current.children), elementRef.current, speed)
    setHasSetup(true)
  }, [speed, animateParallax, hasSetup])

  return <div ref={elementRef} className={className}>{children}</div>
}

export const ScrollScaleReveal = ({ 
  children, 
  delay = 0,
  className = ''
}: {
  children: React.ReactNode
  delay?: number
  className?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animateScaleReveal } = useScrollAnimations()
  const [hasAnimated, setHasAnimated] = useState(false)

  useEffect(() => {
    if (!elementRef.current || hasAnimated) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setTimeout(() => {
              animateScaleReveal(createNodeListFromCollection(elementRef.current!.children), elementRef.current!)
            }, delay)
            setHasAnimated(true)
          }
        })
      },
      { threshold: 0.1 }
    )

    observer.observe(elementRef.current)
    return () => observer.disconnect()
  }, [delay, animateScaleReveal, hasAnimated])

  return <div ref={elementRef} className={className}>{children}</div>
}

export const ScrollRotateReveal = ({ 
  children, 
  rotation = 180,
  delay = 0,
  className = ''
}: {
  children: React.ReactNode
  rotation?: number
  delay?: number
  className?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animateRotateReveal } = useScrollAnimations()
  const [hasAnimated, setHasAnimated] = useState(false)

  useEffect(() => {
    if (!elementRef.current || hasAnimated) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setTimeout(() => {
              animateRotateReveal(createNodeListFromCollection(elementRef.current!.children), elementRef.current!, rotation)
            }, delay)
            setHasAnimated(true)
          }
        })
      },
      { threshold: 0.1 }
    )

    observer.observe(elementRef.current)
    return () => observer.disconnect()
  }, [rotation, delay, animateRotateReveal, hasAnimated])

  return <div ref={elementRef} className={className}>{children}</div>
}

export default {
  useScrollAnimations,
  ScrollCounter,
  ScrollProgressBar,
  ScrollReveal,
  ScrollParallax,
  ScrollScaleReveal,
  ScrollRotateReveal,
}
