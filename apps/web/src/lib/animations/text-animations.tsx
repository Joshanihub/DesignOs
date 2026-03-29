/**
 * DesignOS Animation System - Text Animations
 * 
 * SplitText char/word reveals, typewriter effect, scramble text (Matrix-style),
 * gradient text sweep.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { gsap } from 'gsap'
import { useAnimation, ANIMATION_CONFIG } from './core'

export const useTextAnimations = () => {
  const { createAnimation, prefersReducedMotion } = useAnimation()

  // SplitText char reveal animation
  const animateCharReveal = useCallback((
    element: Element,
    stagger: number = 0.05,
    direction: 'up' | 'down' | 'left' | 'right' = 'up'
  ) => {
    if (prefersReducedMotion) return

    const text = element.textContent || ''
    const chars = text.split('')
    
    // Clear original text
    element.textContent = ''
    
    // Create spans for each character
    const charElements = chars.map(char => {
      const span = document.createElement('span')
      span.textContent = char === ' ' ? '\u00A0' : char // Use non-breaking space
      span.style.display = 'inline-block'
      span.style.position = 'relative'
      element.appendChild(span)
      return span
    })

    // Set initial state based on direction
    const directions = {
      up: { y: 50, opacity: 0 },
      down: { y: -50, opacity: 0 },
      left: { x: 50, opacity: 0 },
      right: { x: -50, opacity: 0 },
    }

    gsap.set(charElements, directions[direction])
    
    // Animate characters
    gsap.to(charElements, {
      x: 0,
      y: 0,
      opacity: 1,
      duration: ANIMATION_CONFIG.DURATION.NORMAL,
      ease: ANIMATION_CONFIG.EASING.BOUNCE,
      stagger: stagger,
    })

    return charElements
  }, [prefersReducedMotion])

  // SplitText word reveal animation
  const animateWordReveal = useCallback((
    element: Element,
    stagger: number = 0.1,
    direction: 'up' | 'down' | 'left' | 'right' = 'up'
  ) => {
    if (prefersReducedMotion) return

    const text = element.textContent || ''
    const words = text.split(' ')
    
    // Clear original text
    element.textContent = ''
    
    // Create spans for each word
    const wordElements = words.map((word, index) => {
      const span = document.createElement('span')
      span.textContent = word
      span.style.display = 'inline-block'
      span.style.marginRight = '0.25em'
      element.appendChild(span)
      
      // Add space back except for last word
      if (index < words.length - 1) {
        const space = document.createElement('span')
        space.textContent = ' '
        space.style.display = 'inline-block'
        element.appendChild(space)
      }
      
      return span
    })

    // Set initial state based on direction
    const directions = {
      up: { y: 30, opacity: 0 },
      down: { y: -30, opacity: 0 },
      left: { x: 30, opacity: 0 },
      right: { x: -30, opacity: 0 },
    }

    gsap.set(wordElements, directions[direction])
    
    // Animate words
    gsap.to(wordElements, {
      x: 0,
      y: 0,
      opacity: 1,
      duration: ANIMATION_CONFIG.DURATION.NORMAL,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
      stagger: stagger,
    })

    return wordElements
  }, [prefersReducedMotion])

  // Typewriter effect
  const animateTypewriter = useCallback((
    element: Element,
    text: string,
    speed: number = 50,
    cursor: boolean = true
  ) => {
    if (prefersReducedMotion) {
      element.textContent = text
      return
    }

    let currentIndex = 0
    element.textContent = ''
    
    // Add cursor if enabled
    let cursorElement: HTMLElement | null = null
    if (cursor) {
      cursorElement = document.createElement('span')
      cursorElement.textContent = '|'
      cursorElement.style.animation = 'blink 1s infinite'
      element.appendChild(cursorElement)
    }

    const typeNextChar = () => {
      if (currentIndex < text.length) {
        if (cursorElement) {
          element.insertBefore(document.createTextNode(text[currentIndex]), cursorElement)
        } else {
          element.appendChild(document.createTextNode(text[currentIndex]))
        }
        currentIndex++
        setTimeout(typeNextChar, speed)
      } else if (cursorElement) {
        // Remove cursor after typing is complete
        setTimeout(() => {
          if (cursorElement && cursorElement.parentNode) {
            cursorElement.parentNode.removeChild(cursorElement)
          }
        }, 1000)
      }
    }

    typeNextChar()
  }, [prefersReducedMotion])

  // Scramble text effect (Matrix-style)
  const animateScramble = useCallback((
    element: Element,
    targetText: string,
    duration: number = 2,
    chars: string = '!@#$%^&*()_+-=[]{}|;:,.<>?'
  ) => {
    if (prefersReducedMotion) {
      element.textContent = targetText
      return
    }

    const targetChars = targetText.split('')
    let currentChars = targetChars.map(() => chars[Math.floor(Math.random() * chars.length)])
    
    const updateText = () => {
      element.textContent = currentChars.join('')
    }

    updateText()

    const scrambleInterval = setInterval(() => {
      let allCorrect = true
      
      currentChars = currentChars.map((char, index) => {
        if (Math.random() > 0.1) {
          return chars[Math.floor(Math.random() * chars.length)]
        } else if (char !== targetChars[index]) {
          allCorrect = false
          return targetChars[index]
        }
        return char
      })
      
      updateText()
      
      if (allCorrect) {
        clearInterval(scrambleInterval)
      }
    }, 50)

    // Clean up after duration
    setTimeout(() => {
      clearInterval(scrambleInterval)
      element.textContent = targetText
    }, duration * 1000)
  }, [prefersReducedMotion])

  // Gradient text sweep animation
  const animateGradientSweep = useCallback((
    element: Element,
    colors: string[] = ['var(--gold)', 'var(--gold-light)', 'var(--text)'],
    duration: number = 3
  ) => {
    if (prefersReducedMotion) return

    const gradient = `linear-gradient(90deg, ${colors.join(', ')})`
    ;(element as HTMLElement).style.backgroundImage = gradient
    ;(element as HTMLElement).style.backgroundSize = '200% 100%'
    ;(element as HTMLElement).style.backgroundClip = 'text'
    ;(element as HTMLElement).style.webkitBackgroundClip = 'text'
    ;(element as HTMLElement).style.color = 'transparent'

    gsap.to(element, {
      backgroundPosition: '200% 0%',
      duration,
      ease: 'none',
      repeat: -1,
    })
  }, [prefersReducedMotion])

  // Glitch text effect
  const animateGlitch = useCallback((
    element: Element,
    intensity: number = 1
  ) => {
    if (prefersReducedMotion) return

    const originalText = element.textContent || ''
    const glitchChars = '!@#$%^&*()_+-=[]{}|;:,.<>?~'

    const createGlitch = () => {
      const chars = originalText.split('')
      const glitchedChars = chars.map(char => {
        if (Math.random() < 0.1 * intensity) {
          return glitchChars[Math.floor(Math.random() * glitchChars.length)]
        }
        return char
      })
      
      element.textContent = glitchedChars.join('')
      
      // Add visual glitch effect
      gsap.set(element, {
        x: Math.random() * 4 - 2,
        y: Math.random() * 4 - 2,
        skewX: Math.random() * 4 - 2,
      })
      
      setTimeout(() => {
        element.textContent = originalText
        gsap.set(element, { x: 0, y: 0, skewX: 0 })
      }, 50)
    }

    const glitchInterval = setInterval(createGlitch, 2000)
    
    return () => clearInterval(glitchInterval)
  }, [prefersReducedMotion])

  // Wave text animation
  const animateWaveText = useCallback((
    element: Element,
    amplitude: number = 20,
    frequency: number = 0.1
  ) => {
    if (prefersReducedMotion) return

    const text = element.textContent || ''
    const chars = text.split('')
    
    // Clear original text
    element.textContent = ''
    
    // Create spans for each character
    const charElements = chars.map((char, index) => {
      const span = document.createElement('span')
      span.textContent = char === ' ' ? '\u00A0' : char
      span.style.display = 'inline-block'
      element.appendChild(span)
      return span
    })

    // Animate wave
    charElements.forEach((char, index) => {
      gsap.to(char, {
        y: amplitude * Math.sin(index * frequency),
        duration: 2,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: index * 0.1,
      })
    })

    return charElements
  }, [prefersReducedMotion])

  return {
    animateCharReveal,
    animateWordReveal,
    animateTypewriter,
    animateScramble,
    animateGradientSweep,
    animateGlitch,
    animateWaveText,
  }
}

// Text animation components
export const CharReveal = ({ 
  children, 
  stagger = 0.05,
  direction = 'up',
  className = '',
  delay = 0
}: {
  children: React.ReactNode
  stagger?: number
  direction?: 'up' | 'down' | 'left' | 'right'
  className?: string
  delay?: number
}) => {
  const elementRef = useRef<HTMLSpanElement>(null)
  const { animateCharReveal } = useTextAnimations()

  useEffect(() => {
    const timer = setTimeout(() => {
      if (elementRef.current) {
        animateCharReveal(elementRef.current, stagger, direction)
      }
    }, delay)

    return () => clearTimeout(timer)
  }, [animateCharReveal, stagger, direction, delay])

  return (
    <span ref={elementRef} className={`char-reveal ${className}`}>
      {children}
    </span>
  )
}

export const WordReveal = ({ 
  children, 
  stagger = 0.1,
  direction = 'up',
  className = '',
  delay = 0
}: {
  children: React.ReactNode
  stagger?: number
  direction?: 'up' | 'down' | 'left' | 'right'
  className?: string
  delay?: number
}) => {
  const elementRef = useRef<HTMLSpanElement>(null)
  const { animateWordReveal } = useTextAnimations()

  useEffect(() => {
    const timer = setTimeout(() => {
      if (elementRef.current) {
        animateWordReveal(elementRef.current, stagger, direction)
      }
    }, delay)

    return () => clearTimeout(timer)
  }, [animateWordReveal, stagger, direction, delay])

  return (
    <span ref={elementRef} className={`word-reveal ${className}`}>
      {children}
    </span>
  )
}

export const TypewriterText = ({ 
  text, 
  speed = 50,
  cursor = true,
  className = '',
  delay = 0,
  onComplete
}: {
  text: string
  speed?: number
  cursor?: boolean
  className?: string
  delay?: number
  onComplete?: () => void
}) => {
  const elementRef = useRef<HTMLSpanElement>(null)
  const { animateTypewriter } = useTextAnimations()

  useEffect(() => {
    const timer = setTimeout(() => {
      if (elementRef.current) {
        animateTypewriter(elementRef.current, text, speed, cursor)
        if (onComplete) {
          setTimeout(onComplete, text.length * speed + 1000)
        }
      }
    }, delay)

    return () => clearTimeout(timer)
  }, [animateTypewriter, text, speed, cursor, delay, onComplete])

  return (
    <span ref={elementRef} className={`typewriter-text ${className}`} />
  )
}

export const ScrambleText = ({ 
  text, 
  duration = 2,
  chars = '!@#$%^&*()_+-=[]{}|;:,.<>?',
  className = '',
  delay = 0
}: {
  text: string
  duration?: number
  chars?: string
  className?: string
  delay?: number
}) => {
  const elementRef = useRef<HTMLSpanElement>(null)
  const { animateScramble } = useTextAnimations()

  useEffect(() => {
    const timer = setTimeout(() => {
      if (elementRef.current) {
        animateScramble(elementRef.current, text, duration, chars)
      }
    }, delay)

    return () => clearTimeout(timer)
  }, [animateScramble, text, duration, chars, delay])

  return (
    <span ref={elementRef} className={`scramble-text ${className}`}>
      {text}
    </span>
  )
}

export const GradientSweepText = ({ 
  children, 
  colors = ['var(--gold)', 'var(--gold-light)', 'var(--text)'],
  duration = 3,
  className = ''
}: {
  children: React.ReactNode
  colors?: string[]
  duration?: number
  className?: string
}) => {
  const elementRef = useRef<HTMLSpanElement>(null)
  const { animateGradientSweep } = useTextAnimations()

  useEffect(() => {
    if (elementRef.current) {
      animateGradientSweep(elementRef.current, colors, duration)
    }
  }, [animateGradientSweep, colors, duration])

  return (
    <span ref={elementRef} className={`gradient-sweep-text ${className}`}>
      {children}
    </span>
  )
}

export const GlitchText = ({ 
  children, 
  intensity = 1,
  className = '',
  hover = false
}: {
  children: React.ReactNode
  intensity?: number
  className?: string
  hover?: boolean
}) => {
  const elementRef = useRef<HTMLSpanElement>(null)
  const { animateGlitch } = useTextAnimations()
  const [isHovered, setIsHovered] = useState(false)

  useEffect(() => {
    if (!elementRef.current) return

    let cleanup: (() => void) | undefined

    if (hover) {
      if (isHovered) {
        cleanup = animateGlitch(elementRef.current, intensity)
      }
    } else {
      cleanup = animateGlitch(elementRef.current, intensity)
    }

    return cleanup
  }, [animateGlitch, intensity, hover, isHovered])

  return (
    <span 
      ref={elementRef}
      className={`glitch-text ${className}`}
      onMouseEnter={() => hover && setIsHovered(true)}
      onMouseLeave={() => hover && setIsHovered(false)}
    >
      {children}
    </span>
  )
}

export const WaveText = ({ 
  children, 
  amplitude = 20,
  frequency = 0.1,
  className = ''
}: {
  children: React.ReactNode
  amplitude?: number
  frequency?: number
  className?: string
}) => {
  const elementRef = useRef<HTMLSpanElement>(null)
  const { animateWaveText } = useTextAnimations()

  useEffect(() => {
    if (elementRef.current) {
      animateWaveText(elementRef.current, amplitude, frequency)
    }
  }, [animateWaveText, amplitude, frequency])

  return (
    <span ref={elementRef} className={`wave-text ${className}`}>
      {children}
    </span>
  )
}

// Add CSS for cursor blink animation
const style = document.createElement('style')
style.textContent = `
  @keyframes blink {
    0%, 50% { opacity: 1; }
    51%, 100% { opacity: 0; }
  }
`
document.head.appendChild(style)

export default {
  useTextAnimations,
  CharReveal,
  WordReveal,
  TypewriterText,
  ScrambleText,
  GradientSweepText,
  GlitchText,
  WaveText,
}
