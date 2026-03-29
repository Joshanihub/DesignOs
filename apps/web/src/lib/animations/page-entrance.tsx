/**
 * DesignOS Animation System - Page Entrance Animations
 * 
 * Staggered reveals with blur + translateY + opacity.
 * Hero animates first, then sections cascade in on scroll.
 */

import React, { useEffect, useRef, useCallback } from 'react'
import { gsap } from 'gsap'
import { useAnimation, ANIMATION_CONFIG } from './core'

export const usePageEntrance = () => {
  const { createAnimation, prefersReducedMotion } = useAnimation()
  const containerRef = useRef<HTMLDivElement>(null)

  // Hero entrance animation
  const animateHero = useCallback((elements: string | HTMLElement | NodeListOf<HTMLElement> | HTMLCollection) => {
    // Convert NodeList or HTMLCollection to Array if needed
    const targetElements = elements instanceof NodeList || elements instanceof HTMLCollection
      ? Array.from(elements)
      : elements;
    
    if (prefersReducedMotion) {
      gsap.set(targetElements, { opacity: 1, y: 0 })
      return
    }

    // Set initial state
    gsap.set(targetElements, {
      opacity: 0,
      y: 50,
      filter: 'blur(10px)',
      scale: 0.95,
    })

    // Animate to final state
    gsap.to(targetElements, {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      scale: 1,
      duration: ANIMATION_CONFIG.DURATION.SLOW,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
    })
  }, [createAnimation, prefersReducedMotion])

  // Staggered section entrance
  const animateSection = useCallback((elements: string | Element | NodeList | HTMLCollection) => {
    // Convert HTMLCollection to NodeList if needed
    const targetElements = elements instanceof HTMLCollection 
      ? Array.from(elements)
      : elements instanceof NodeList
      ? Array.from(elements)
      : elements instanceof Element
      ? [elements]
      : elements;
    
    if (prefersReducedMotion) {
      gsap.set(targetElements, { opacity: 1, y: 0 })
      return
    }

    // Set initial state
    gsap.set(targetElements, {
      opacity: 0,
      y: 60,
      filter: 'blur(8px)',
    })

    // Staggered animation
    gsap.to(targetElements, {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      duration: ANIMATION_CONFIG.DURATION.NORMAL,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
      stagger: ANIMATION_CONFIG.STAGGER.NORMAL,
    })
  }, [createAnimation, prefersReducedMotion])

  // Card reveal animation
  const animateCard = useCallback((elements: string | Element | NodeList | HTMLCollection) => {
    // Convert HTMLCollection to NodeList if needed
    const targetElements = elements instanceof HTMLCollection 
      ? Array.from(elements)
      : elements instanceof NodeList
      ? Array.from(elements)
      : elements instanceof Element
      ? [elements]
      : elements;
    
    if (prefersReducedMotion) {
      gsap.set(targetElements, { opacity: 1, scale: 1, y: 0 })
      return
    }

    // Set initial state
    gsap.set(targetElements, {
      opacity: 0,
      scale: 0.8,
      y: 40,
      filter: 'blur(5px)',
    })

    // Staggered card animation
    gsap.to(targetElements, {
      opacity: 1,
      scale: 1,
      y: 0,
      filter: 'blur(0px)',
      duration: ANIMATION_CONFIG.DURATION.NORMAL,
      ease: ANIMATION_CONFIG.EASING.BOUNCE,
      stagger: ANIMATION_CONFIG.STAGGER.FAST,
    })
  }, [createAnimation, prefersReducedMotion])

  // Text reveal animation
  const animateText = useCallback((elements: string | Element | NodeList | HTMLCollection) => {
    // Convert HTMLCollection to NodeList if needed
    const targetElements = elements instanceof HTMLCollection 
      ? Array.from(elements)
      : elements instanceof NodeList
      ? Array.from(elements)
      : elements instanceof Element
      ? [elements]
      : elements;
    
    if (prefersReducedMotion) {
      gsap.set(targetElements, { opacity: 1, y: 0 })
      return
    }

    // Set initial state
    gsap.set(targetElements, {
      opacity: 0,
      y: 30,
      filter: 'blur(3px)',
    })

    // Text animation
    gsap.to(targetElements, {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      duration: ANIMATION_CONFIG.DURATION.FAST,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
      stagger: ANIMATION_CONFIG.STAGGER.FAST,
    })
  }, [createAnimation, prefersReducedMotion])

  // Navigation entrance
  const animateNavigation = useCallback((elements: string | Element | NodeList | HTMLCollection) => {
    // Convert HTMLCollection to NodeList if needed
    const targetElements = elements instanceof HTMLCollection 
      ? Array.from(elements)
      : elements instanceof NodeList
      ? Array.from(elements)
      : elements instanceof Element
      ? [elements]
      : elements;
    
    if (prefersReducedMotion) {
      gsap.set(targetElements, { opacity: 1, y: 0 })
      return
    }

    // Set initial state
    gsap.set(targetElements, {
      opacity: 0,
      y: -20,
    })

    // Navigation animation
    gsap.to(targetElements, {
      opacity: 1,
      y: 0,
      duration: ANIMATION_CONFIG.DURATION.NORMAL,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
      stagger: ANIMATION_CONFIG.STAGGER.FAST,
    })
  }, [createAnimation, prefersReducedMotion])

  // Complete page entrance sequence
  const animatePageEntrance = useCallback(() => {
    if (!containerRef.current) return

    const timeline = gsap.timeline()

    // 1. Navigation appears first
    const navElements = containerRef.current.querySelectorAll('nav, header')
    if (navElements.length > 0) {
      gsap.set(navElements, { opacity: 0, y: -20 })
      timeline.to(navElements, {
        opacity: 1,
        y: 0,
        duration: ANIMATION_CONFIG.DURATION.FAST,
        ease: ANIMATION_CONFIG.EASING.SHARP,
      })
    }

    // 2. Hero section
    const heroElements = containerRef.current.querySelector('.hero-section')
    if (heroElements) {
      const heroContent = heroElements.querySelectorAll('h1, p, .hero-cta')
      gsap.set(heroContent, {
        opacity: 0,
        y: 50,
        filter: 'blur(10px)',
        scale: 0.95,
      })
      
      timeline.to(heroContent, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        scale: 1,
        duration: ANIMATION_CONFIG.DURATION.SLOW,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
        stagger: ANIMATION_CONFIG.STAGGER.FAST,
      }, '-=0.2')
    }

    // 3. Feature sections cascade
    const sections = containerRef.current.querySelectorAll('.section-card, .feature-card')
    if (sections.length > 0) {
      gsap.set(sections, {
        opacity: 0,
        y: 60,
        filter: 'blur(8px)',
      })
      
      timeline.to(sections, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: ANIMATION_CONFIG.DURATION.NORMAL,
        ease: ANIMATION_CONFIG.EASING.SMOOTH,
        stagger: ANIMATION_CONFIG.STAGGER.NORMAL,
      }, '-=0.4')
    }

    // 4. Final elements (buttons, forms)
    const finalElements = containerRef.current.querySelectorAll('.cta-button, .form-input')
    if (finalElements.length > 0) {
      gsap.set(finalElements, {
        opacity: 0,
        scale: 0.9,
      })
      
      timeline.to(finalElements, {
        opacity: 1,
        scale: 1,
        duration: ANIMATION_CONFIG.DURATION.FAST,
        ease: ANIMATION_CONFIG.EASING.BOUNCE,
        stagger: ANIMATION_CONFIG.STAGGER.FAST,
      }, '-=0.2')
    }
  }, [prefersReducedMotion])

  return {
    containerRef,
    animateHero,
    animateSection,
    animateCard,
    animateText,
    animateNavigation,
    animatePageEntrance,
  }
}

// Page entrance component
export const PageEntranceWrapper = ({ 
  children, 
  className = '',
  delay = 0 
}: { 
  children: React.ReactNode
  className?: string
  delay?: number 
}) => {
  const { containerRef, animatePageEntrance } = usePageEntrance()

  useEffect(() => {
    const timer = setTimeout(() => {
      animatePageEntrance()
    }, delay)

    return () => clearTimeout(timer)
  }, [animatePageEntrance, delay])

  return (
    <div ref={containerRef} className={`page-entrance-wrapper ${className}`}>
      {children}
    </div>
  )
}

// Individual entrance components
export const HeroEntrance = ({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) => {
  const { animateHero } = usePageEntrance()
  const elementRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      if (elementRef.current) {
        animateHero(elementRef.current.children)
      }
    }, delay)

    return () => clearTimeout(timer)
  }, [animateHero, delay])

  return <div ref={elementRef}>{children}</div>
}

export const SectionEntrance = ({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) => {
  const { animateSection } = usePageEntrance()
  const elementRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      if (elementRef.current) {
        animateSection(elementRef.current.children)
      }
    }, delay)

    return () => clearTimeout(timer)
  }, [animateSection, delay])

  return <div ref={elementRef}>{children}</div>
}

export const CardEntrance = ({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) => {
  const { animateCard } = usePageEntrance()
  const elementRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      if (elementRef.current) {
        animateCard(elementRef.current.children)
      }
    }, delay)

    return () => clearTimeout(timer)
  }, [animateCard, delay])

  return <div ref={elementRef}>{children}</div>
}

export const TextEntrance = ({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) => {
  const { animateText } = usePageEntrance()
  const elementRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      if (elementRef.current) {
        animateText(elementRef.current.children)
      }
    }, delay)

    return () => clearTimeout(timer)
  }, [animateText, delay])

  return <div ref={elementRef}>{children}</div>
}

export const NavigationEntrance = ({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) => {
  const { animateNavigation } = usePageEntrance()
  const elementRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      if (elementRef.current) {
        animateNavigation(elementRef.current.children)
      }
    }, delay)

    return () => clearTimeout(timer)
  }, [animateNavigation, delay])

  return <div ref={elementRef}>{children}</div>
}

export default {
  usePageEntrance,
  PageEntranceWrapper,
  HeroEntrance,
  SectionEntrance,
  CardEntrance,
  TextEntrance,
  NavigationEntrance,
}
