/**
 * DesignOS Animation System - Background Animations
 * 
 * Floating orbs (keyframe translate + scale), particle fields (canvas/CSS),
 * gradient mesh shift, noise texture animate.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { gsap } from 'gsap'
import { useAnimation, ANIMATION_CONFIG } from './core'

export const useBackgroundAnimations = () => {
  const { createAnimation, prefersReducedMotion } = useAnimation()

  // Floating orbs animation
  const animateFloatingOrbs = useCallback((container: Element) => {
    if (prefersReducedMotion) return

    const orbs = container.querySelectorAll('.floating-orb')
    
    orbs.forEach((orb, index) => {
      const duration = 10 + (index * 2) // Different duration for each orb
      const delay = index * 0.5
      
      // Create floating animation
      gsap.to(orb, {
        x: 'random(-100, 100)',
        y: 'random(-100, 100)',
        scale: 'random(0.8, 1.2)',
        duration,
        delay,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      })

      // Add rotation
      gsap.to(orb, {
        rotation: 'random(-180, 180)',
        duration: duration * 0.8,
        delay,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      })
    })
  }, [prefersReducedMotion])

  // Particle field animation (CSS-based)
  const animateParticleField = useCallback((container: Element) => {
    if (prefersReducedMotion) return

    const particles = container.querySelectorAll('.particle')
    
    particles.forEach((particle, index) => {
      const duration = 15 + (index * 0.5)
      const delay = Math.random() * 5
      
      // Create particle movement
      gsap.to(particle, {
        x: 'random(-200, 200)',
        y: 'random(-200, 200)',
        opacity: 'random(0.1, 0.8)',
        scale: 'random(0.5, 1.5)',
        duration,
        delay,
        ease: 'power1.inOut',
        repeat: -1,
        yoyo: true,
      })
    })
  }, [prefersReducedMotion])

  // Gradient mesh shift animation
  const animateGradientMesh = useCallback((element: Element) => {
    if (prefersReducedMotion) return

    // Animate background position for gradient effect
    gsap.to(element, {
      backgroundPosition: '200% 200%',
      duration: 20,
      ease: 'none',
      repeat: -1,
    })
  }, [prefersReducedMotion])

  // Noise texture animation
  const animateNoiseTexture = useCallback((element: Element) => {
    if (prefersReducedMotion) return

    // Animate noise opacity
    gsap.to(element, {
      opacity: 'random(0.02, 0.08)',
      duration: 0.1,
      ease: 'none',
      repeat: -1,
      onRepeat: function() {
        gsap.set(element, {
          opacity: Math.random() * 0.06 + 0.02,
        })
      }
    })
  }, [prefersReducedMotion])

  // Aurora effect animation
  const animateAurora = useCallback((element: Element) => {
    if (prefersReducedMotion) return

    const timeline = gsap.timeline({ repeat: -1 })
    
    timeline
      .to(element, {
        backgroundPosition: '0% 50%',
        duration: 8,
        ease: 'sine.inOut',
      })
      .to(element, {
        backgroundPosition: '100% 50%',
        duration: 8,
        ease: 'sine.inOut',
      })
      .to(element, {
        backgroundPosition: '50% 100%',
        duration: 8,
        ease: 'sine.inOut',
      })
      .to(element, {
        backgroundPosition: '50% 0%',
        duration: 8,
        ease: 'sine.inOut',
      })
  }, [prefersReducedMotion])

  // Starfield animation
  const animateStarfield = useCallback((container: Element) => {
    if (prefersReducedMotion) return

    const stars = container.querySelectorAll('.star')
    
    stars.forEach((star, index) => {
      const duration = 3 + Math.random() * 4
      const delay = Math.random() * 3
      
      gsap.fromTo(star, 
        { opacity: 0, scale: 0 },
        { 
          opacity: 'random(0.3, 1)',
          scale: 'random(0.5, 1.5)',
          duration,
          delay,
          ease: 'power2.out',
          repeat: -1,
          yoyo: true,
        }
      )
    })
  }, [prefersReducedMotion])

  return {
    animateFloatingOrbs,
    animateParticleField,
    animateGradientMesh,
    animateNoiseTexture,
    animateAurora,
    animateStarfield,
  }
}

// Background animation components
export const FloatingOrbs = ({ 
  count = 5,
  className = '',
  size = 'random(60, 120)',
  color = 'rgba(255, 215, 0, 0.1)'
}: {
  count?: number
  className?: string
  size?: string
  color?: string
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const { animateFloatingOrbs } = useBackgroundAnimations()

  useEffect(() => {
    if (!containerRef.current) return

    // Create orbs
    const orbs = Array.from({ length: count }).map((_, index) => {
      const orb = document.createElement('div')
      orb.className = 'floating-orb absolute rounded-full'
      orb.style.cssText = `
        width: ${typeof size === 'string' && size.includes('random') 
          ? `${60 + Math.random() * 60}px` 
          : size};
        height: ${typeof size === 'string' && size.includes('random') 
          ? `${60 + Math.random() * 60}px` 
          : size};
        background: radial-gradient(circle, ${color}, transparent);
        backdrop-filter: blur(2px);
        left: ${Math.random() * 80}%;
        top: ${Math.random() * 80}%;
        will-change: transform;
      `
      return orb
    })

    // Add orbs to container
    orbs.forEach(orb => containerRef.current!.appendChild(orb))

    // Start animation
    animateFloatingOrbs(containerRef.current)

    return () => {
      orbs.forEach(orb => orb.remove())
    }
  }, [count, size, color, animateFloatingOrbs])

  return (
    <div 
      ref={containerRef}
      className={`floating-orbs-container absolute inset-0 overflow-hidden pointer-events-none ${className}`}
    />
  )
}

export const ParticleField = ({ 
  count = 50,
  className = '',
  size = 2,
  color = 'rgba(255, 215, 0, 0.6)'
}: {
  count?: number
  className?: string
  size?: number
  color?: string
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const { animateParticleField } = useBackgroundAnimations()

  useEffect(() => {
    if (!containerRef.current) return

    // Create particles
    const particles = Array.from({ length: count }).map(() => {
      const particle = document.createElement('div')
      particle.className = 'particle absolute rounded-full'
      particle.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        will-change: transform, opacity;
      `
      return particle
    })

    // Add particles to container
    particles.forEach(particle => containerRef.current!.appendChild(particle))

    // Start animation
    animateParticleField(containerRef.current)

    return () => {
      particles.forEach(particle => particle.remove())
    }
  }, [count, size, color, animateParticleField])

  return (
    <div 
      ref={containerRef}
      className={`particle-field-container absolute inset-0 overflow-hidden pointer-events-none ${className}`}
    />
  )
}

export const GradientMesh = ({ 
  className = '',
  gradient = 'linear-gradient(45deg, var(--gold), var(--gold-light), var(--dark))'
}: {
  className?: string
  gradient?: string
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animateGradientMesh } = useBackgroundAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    animateGradientMesh(elementRef.current)
  }, [animateGradientMesh])

  return (
    <div 
      ref={elementRef}
      className={`gradient-mesh absolute inset-0 ${className}`}
      style={{
        background: gradient,
        backgroundSize: '400% 400%',
      }}
    />
  )
}

export const NoiseTexture = ({ 
  className = '',
  opacity = 0.05
}: {
  className?: string
  opacity?: number
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animateNoiseTexture } = useBackgroundAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    animateNoiseTexture(elementRef.current)
  }, [animateNoiseTexture])

  return (
    <div 
      ref={elementRef}
      className={`noise-texture absolute inset-0 pointer-events-none ${className}`}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='1'/%3E%3C/svg%3E")`,
        opacity,
      }}
    />
  )
}

export const AuroraBackground = ({ 
  className = '',
  colors = ['var(--gold)', 'var(--gold-light)', 'var(--dark)']
}: {
  className?: string
  colors?: string[]
}) => {
  const elementRef = useRef<HTMLDivElement>(null)
  const { animateAurora } = useBackgroundAnimations()

  useEffect(() => {
    if (!elementRef.current) return

    animateAurora(elementRef.current)
  }, [animateAurora])

  const gradient = `linear-gradient(135deg, ${colors.join(', ')})`

  return (
    <div 
      ref={elementRef}
      className={`aurora-background absolute inset-0 ${className}`}
      style={{
        background: gradient,
        backgroundSize: '200% 200%',
        filter: 'blur(40px)',
        opacity: 0.3,
      }}
    />
  )
}

export const Starfield = ({ 
  count = 100,
  className = '',
  maxSize = 3
}: {
  count?: number
  className?: string
  maxSize?: number
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const { animateStarfield } = useBackgroundAnimations()

  useEffect(() => {
    if (!containerRef.current) return

    // Create stars
    const stars = Array.from({ length: count }).map(() => {
      const star = document.createElement('div')
      star.className = 'star absolute rounded-full'
      const size = Math.random() * maxSize + 1
      star.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        background: white;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        will-change: transform, opacity;
      `
      return star
    })

    // Add stars to container
    stars.forEach(star => containerRef.current!.appendChild(star))

    // Start animation
    animateStarfield(containerRef.current)

    return () => {
      stars.forEach(star => star.remove())
    }
  }, [count, maxSize, animateStarfield])

  return (
    <div 
      ref={containerRef}
      className={`starfield-container absolute inset-0 overflow-hidden pointer-events-none ${className}`}
    />
  )
}

// Canvas-based particle system (more performant for large numbers)
export const CanvasParticles = ({ 
  count = 200,
  className = '',
  color = 'rgba(255, 215, 0, 0.6)',
  speed = 1,
  connectionDistance = 100
}: {
  count?: number
  className?: string
  color?: string
  speed?: number
  connectionDistance?: number
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | undefined>(undefined)
  const particlesRef = useRef<any[]>([])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    // Initialize particles
    const particles: any[] = []
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
        size: Math.random() * 2 + 1,
      })
    }
    particlesRef.current = particles

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Update and draw particles
      particles.forEach((particle, i) => {
        // Update position
        particle.x += particle.vx
        particle.y += particle.vy

        // Bounce off walls
        if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1
        if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1

        // Draw particle
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        ctx.fillStyle = color
        ctx.fill()

        // Draw connections
        particles.slice(i + 1).forEach(otherParticle => {
          const dx = particle.x - otherParticle.x
          const dy = particle.y - otherParticle.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < connectionDistance) {
            ctx.beginPath()
            ctx.moveTo(particle.x, particle.y)
            ctx.lineTo(otherParticle.x, otherParticle.y)
            ctx.strokeStyle = color.replace('0.6', `${0.6 * (1 - distance / connectionDistance)}`)
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        })
      })

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [count, color, speed, connectionDistance])

  return (
    <canvas 
      ref={canvasRef}
      className={`canvas-particles absolute inset-0 pointer-events-none ${className}`}
    />
  )
}

// Combined background component
export const AnimatedBackground = ({ 
  type = 'orbs',
  className = '',
  ...props 
}: {
  type?: 'orbs' | 'particles' | 'gradient' | 'noise' | 'aurora' | 'starfield' | 'canvas'
  className?: string
  [key: string]: any
}) => {
  const BackgroundComponent = {
    orbs: FloatingOrbs,
    particles: ParticleField,
    gradient: GradientMesh,
    noise: NoiseTexture,
    aurora: AuroraBackground,
    starfield: Starfield,
    canvas: CanvasParticles,
  }[type]

  return (
    <div className={`animated-background absolute inset-0 overflow-hidden ${className}`}>
      <BackgroundComponent {...props} />
    </div>
  )
}

export default {
  useBackgroundAnimations,
  FloatingOrbs,
  ParticleField,
  GradientMesh,
  NoiseTexture,
  AuroraBackground,
  Starfield,
  CanvasParticles,
  AnimatedBackground,
}
