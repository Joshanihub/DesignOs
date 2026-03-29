/**
 * DesignOS Animation System - SVG Animations
 * 
 * Path draw-on, morphing, stroke animate, icon to icon morph.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { gsap } from 'gsap'
import { useAnimation, ANIMATION_CONFIG } from './core'

export const useSVGAnimations = () => {
  const { createAnimation, prefersReducedMotion } = useAnimation()

  // Path draw-on animation
  const animatePathDraw = useCallback((
    pathElement: SVGPathElement,
    duration: number = ANIMATION_CONFIG.DURATION.SLOW,
    direction: 'forward' | 'backward' = 'forward'
  ) => {
    if (prefersReducedMotion) {
      gsap.set(pathElement, { opacity: 1 })
      return
    }

    const pathLength = pathElement.getTotalLength()
    
    gsap.set(pathElement, {
      strokeDasharray: pathLength,
      strokeDashoffset: direction === 'forward' ? pathLength : 0,
      opacity: 1,
    })

    createAnimation(pathElement, {
      strokeDashoffset: direction === 'forward' ? 0 : pathLength,
      duration,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
    }, 'path-draw')
  }, [createAnimation, prefersReducedMotion])

  // SVG morphing animation
  const animateSVGMorph = useCallback((
    fromPath: SVGPathElement,
    toPath: string,
    duration: number = ANIMATION_CONFIG.DURATION.NORMAL
  ) => {
    if (prefersReducedMotion) {
      fromPath.setAttribute('d', toPath)
      return
    }

    createAnimation(fromPath, {
      attr: { d: toPath },
      duration,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
    }, 'svg-morph')
  }, [createAnimation, prefersReducedMotion])

  // Stroke animation
  const animateStroke = useCallback((
    element: SVGElement,
    properties: {
      strokeWidth?: number
      strokeColor?: string
      strokeOpacity?: number
    },
    duration: number = ANIMATION_CONFIG.DURATION.NORMAL
  ) => {
    if (prefersReducedMotion) {
      if (properties.strokeWidth) element.setAttribute('stroke-width', properties.strokeWidth.toString())
      if (properties.strokeColor) element.setAttribute('stroke', properties.strokeColor)
      if (properties.strokeOpacity) element.setAttribute('stroke-opacity', properties.strokeOpacity.toString())
      return
    }

    const animProps: any = {}
    if (properties.strokeWidth) animProps.attr = { ...animProps.attr, 'stroke-width': properties.strokeWidth }
    if (properties.strokeColor) animProps.stroke = properties.strokeColor
    if (properties.strokeOpacity) animProps.attr = { ...animProps.attr, 'stroke-opacity': properties.strokeOpacity }

    createAnimation(element, {
      ...animProps,
      duration,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
    }, 'stroke-animate')
  }, [createAnimation, prefersReducedMotion])

  // Icon to icon morph
  const animateIconMorph = useCallback((
    container: SVGElement,
    fromIcon: string,
    toIcon: string,
    duration: number = ANIMATION_CONFIG.DURATION.NORMAL
  ) => {
    if (prefersReducedMotion) {
      container.innerHTML = toIcon
      return
    }

    const tempDiv = document.createElement('div')
    tempDiv.innerHTML = fromIcon
    const fromElement = tempDiv.firstChild as SVGElement
    
    tempDiv.innerHTML = toIcon
    const toElement = tempDiv.firstChild as SVGElement

    const fromPaths = fromElement.querySelectorAll('path')
    const toPaths = toElement.querySelectorAll('path')

    // Clear container and add from icon
    container.innerHTML = fromIcon

    // Animate each path
    fromPaths.forEach((fromPath, index) => {
      const toPath = toPaths[index]
      if (toPath) {
        animateSVGMorph(fromPath as SVGPathElement, toPath.getAttribute('d') || '', duration)
      }
    })
  }, [animateSVGMorph, prefersReducedMotion])

  // SVG fill animation
  const animateFill = useCallback((
    element: SVGElement,
    fillColor: string,
    duration: number = ANIMATION_CONFIG.DURATION.NORMAL
  ) => {
    if (prefersReducedMotion) {
      element.setAttribute('fill', fillColor)
      return
    }

    createAnimation(element, {
      fill: fillColor,
      duration,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
    }, 'fill-animate')
  }, [createAnimation, prefersReducedMotion])

  // SVG rotation animation
  const animateSVGRotation = useCallback((
    element: SVGElement,
    degrees: number = 360,
    duration: number = ANIMATION_CONFIG.DURATION.NORMAL
  ) => {
    if (prefersReducedMotion) return

    createAnimation(element, {
      rotation: degrees,
      duration,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
      repeat: -1,
    }, 'svg-rotation')
  }, [createAnimation, prefersReducedMotion])

  // SVG scale animation
  const animateSVGScale = useCallback((
    element: SVGElement,
    scale: number = 1.2,
    duration: number = ANIMATION_CONFIG.DURATION.NORMAL
  ) => {
    if (prefersReducedMotion) return

    createAnimation(element, {
      scale,
      duration,
      ease: ANIMATION_CONFIG.EASING.SMOOTH,
      yoyo: true,
      repeat: -1,
    }, 'svg-scale')
  }, [createAnimation, prefersReducedMotion])

  return {
    animatePathDraw,
    animateSVGMorph,
    animateStroke,
    animateIconMorph,
    animateFill,
    animateSVGRotation,
    animateSVGScale,
  }
}

// SVG animation components
export const SVGPathDraw = ({ 
  path,
  strokeWidth = 2,
  strokeColor = 'var(--gold)',
  duration = 1.5,
  direction = 'forward',
  className = '',
  delay = 0
}: {
  path: string
  strokeWidth?: number
  strokeColor?: string
  duration?: number
  direction?: 'forward' | 'backward'
  className?: string
  delay?: number
}) => {
  const pathRef = useRef<SVGPathElement>(null)
  const { animatePathDraw } = useSVGAnimations()

  useEffect(() => {
    const timer = setTimeout(() => {
      if (pathRef.current) {
        animatePathDraw(pathRef.current, duration, direction)
      }
    }, delay)

    return () => clearTimeout(timer)
  }, [animatePathDraw, duration, direction, delay])

  return (
    <svg className={`svg-path-draw ${className}`} viewBox="0 0 100 100">
      <path
        ref={pathRef}
        d={path}
        fill="none"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export const SVGMorph = ({ 
  fromPath,
  toPath,
  duration = 1.5,
  strokeWidth = 2,
  strokeColor = 'var(--gold)',
  className = '',
  trigger = 'auto',
  hover = false
}: {
  fromPath: string
  toPath: string
  duration?: number
  strokeWidth?: number
  strokeColor?: string
  className?: string
  trigger?: 'auto' | 'hover' | 'click'
  hover?: boolean
}) => {
  const pathRef = useRef<SVGPathElement>(null)
  const { animateSVGMorph } = useSVGAnimations()
  const [isHovered, setIsHovered] = useState(false)

  useEffect(() => {
    if (!pathRef.current) return

    if (trigger === 'auto') {
      const timeline = gsap.timeline({ repeat: -1, yoyo: true })
      timeline.to(pathRef.current, {
        attr: { d: toPath },
        duration: duration / 2,
        ease: 'power2.inOut',
      })
    }
  }, [fromPath, toPath, duration, trigger])

  const handleClick = () => {
    if (trigger === 'click' && pathRef.current) {
      animateSVGMorph(pathRef.current, isHovered ? fromPath : toPath, duration)
      setIsHovered(!isHovered)
    }
  }

  const handleMouseEnter = () => {
    if ((trigger === 'hover' || hover) && pathRef.current && !isHovered) {
      animateSVGMorph(pathRef.current, toPath, duration)
      setIsHovered(true)
    }
  }

  const handleMouseLeave = () => {
    if ((trigger === 'hover' || hover) && pathRef.current && isHovered) {
      animateSVGMorph(pathRef.current, fromPath, duration)
      setIsHovered(false)
    }
  }

  return (
    <svg 
      className={`svg-morph ${className}`}
      viewBox="0 0 100 100"
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <path
        ref={pathRef}
        d={fromPath}
        fill="none"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export const SVGIconMorph = ({ 
  fromIcon,
  toIcon,
  duration = 1.5,
  className = '',
  trigger = 'hover'
}: {
  fromIcon: string
  toIcon: string
  duration?: number
  className?: string
  trigger?: 'hover' | 'click' | 'auto'
}) => {
  const svgRef = useRef<SVGSVGElement>(null)
  const { animateIconMorph } = useSVGAnimations()
  const [isMorphed, setIsMorphed] = useState(false)

  useEffect(() => {
    if (!svgRef.current) return

    if (trigger === 'auto') {
      const timeline = gsap.timeline({ repeat: -1, yoyo: true })
      timeline.to({}, {
        duration: 0,
        onStart: () => animateIconMorph(svgRef.current!, fromIcon, toIcon, duration / 2)
      })
      timeline.to({}, {
        duration: 0,
        onStart: () => animateIconMorph(svgRef.current!, toIcon, fromIcon, duration / 2)
      }, `+=${duration / 2}`)
    }
  }, [fromIcon, toIcon, duration, trigger, animateIconMorph])

  const handleClick = () => {
    if (trigger === 'click' && svgRef.current) {
      animateIconMorph(svgRef.current, isMorphed ? toIcon : fromIcon, isMorphed ? fromIcon : toIcon, duration)
      setIsMorphed(!isMorphed)
    }
  }

  const handleMouseEnter = () => {
    if (trigger === 'hover' && svgRef.current && !isMorphed) {
      animateIconMorph(svgRef.current, fromIcon, toIcon, duration)
      setIsMorphed(true)
    }
  }

  const handleMouseLeave = () => {
    if (trigger === 'hover' && svgRef.current && isMorphed) {
      animateIconMorph(svgRef.current, toIcon, fromIcon, duration)
      setIsMorphed(false)
    }
  }

  return (
    <svg 
      ref={svgRef}
      className={`svg-icon-morph ${className}`}
      viewBox="0 0 24 24"
      fill="currentColor"
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <g dangerouslySetInnerHTML={{ __html: fromIcon }} />
    </svg>
  )
}

export const SVGStrokeAnimate = ({ 
  children,
  fromStroke = 1,
  toStroke = 4,
  fromColor = 'var(--gold)',
  toColor = 'var(--gold-light)',
  duration = 1.5,
  className = '',
  trigger = 'hover'
}: {
  children: React.ReactNode
  fromStroke?: number
  toStroke?: number
  fromColor?: string
  toColor?: string
  duration?: number
  className?: string
  trigger?: 'auto' | 'hover' | 'click'
}) => {
  const svgRef = useRef<SVGSVGElement>(null)
  const { animateStroke } = useSVGAnimations()
  const [isAnimated, setIsAnimated] = useState(false)

  useEffect(() => {
    if (!svgRef.current) return

    const elements = svgRef.current.querySelectorAll('path, circle, rect, polygon, polyline, line')
    
    if (trigger === 'auto') {
      const timeline = gsap.timeline({ repeat: -1, yoyo: true })
      elements.forEach(element => {
        timeline.to(element, {
          attr: { 'stroke-width': toStroke },
          stroke: toColor,
          duration: duration / 2,
          ease: 'power2.inOut',
        }, 0)
      })
    }
  }, [fromStroke, toStroke, fromColor, toColor, duration, trigger])

  const handleClick = () => {
    if (trigger === 'click' && svgRef.current) {
      const elements = svgRef.current.querySelectorAll('path, circle, rect, polygon, polyline, line')
      elements.forEach(element => {
        animateStroke(element as SVGElement, {
          strokeWidth: isAnimated ? fromStroke : toStroke,
          strokeColor: isAnimated ? fromColor : toColor,
        }, duration)
      })
      setIsAnimated(!isAnimated)
    }
  }

  const handleMouseEnter = () => {
    if (trigger === 'hover' && svgRef.current && !isAnimated) {
      const elements = svgRef.current.querySelectorAll('path, circle, rect, polygon, polyline, line')
      elements.forEach(element => {
        animateStroke(element as SVGElement, {
          strokeWidth: toStroke,
          strokeColor: toColor,
        }, duration)
      })
      setIsAnimated(true)
    }
  }

  const handleMouseLeave = () => {
    if (trigger === 'hover' && svgRef.current && isAnimated) {
      const elements = svgRef.current.querySelectorAll('path, circle, rect, polygon, polyline, line')
      elements.forEach(element => {
        animateStroke(element as SVGElement, {
          strokeWidth: fromStroke,
          strokeColor: fromColor,
        }, duration)
      })
      setIsAnimated(false)
    }
  }

  return (
    <svg 
      ref={svgRef}
      className={`svg-stroke-animate ${className}`}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </svg>
  )
}

export const SVGFillAnimate = ({ 
  children,
  fromFill = 'transparent',
  toFill = 'var(--gold)',
  duration = 1.5,
  className = '',
  trigger = 'hover'
}: {
  children: React.ReactNode
  fromFill?: string
  toFill?: string
  duration?: number
  className?: string
  trigger?: 'auto' | 'hover' | 'click'
}) => {
  const svgRef = useRef<SVGSVGElement>(null)
  const { animateFill } = useSVGAnimations()
  const [isFilled, setIsFilled] = useState(false)

  useEffect(() => {
    if (!svgRef.current) return

    const elements = svgRef.current.querySelectorAll('path, circle, rect, polygon, polyline, line')
    
    if (trigger === 'auto') {
      const timeline = gsap.timeline({ repeat: -1, yoyo: true })
      elements.forEach(element => {
        timeline.to(element, {
          fill: toFill,
          duration: duration / 2,
          ease: 'power2.inOut',
        }, 0)
      })
    }
  }, [fromFill, toFill, duration, trigger])

  const handleClick = () => {
    if (trigger === 'click' && svgRef.current) {
      const elements = svgRef.current.querySelectorAll('path, circle, rect, polygon, polyline, line')
      elements.forEach(element => {
        animateFill(element as SVGElement, isFilled ? fromFill : toFill, duration)
      })
      setIsFilled(!isFilled)
    }
  }

  const handleMouseEnter = () => {
    if (trigger === 'hover' && svgRef.current && !isFilled) {
      const elements = svgRef.current.querySelectorAll('path, circle, rect, polygon, polyline, line')
      elements.forEach(element => {
        animateFill(element as SVGElement, toFill, duration)
      })
      setIsFilled(true)
    }
  }

  const handleMouseLeave = () => {
    if (trigger === 'hover' && svgRef.current && isFilled) {
      const elements = svgRef.current.querySelectorAll('path, circle, rect, polygon, polyline, line')
      elements.forEach(element => {
        animateFill(element as SVGElement, fromFill, duration)
      })
      setIsFilled(false)
    }
  }

  return (
    <svg 
      ref={svgRef}
      className={`svg-fill-animate ${className}`}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </svg>
  )
}

export default {
  useSVGAnimations,
  SVGPathDraw,
  SVGMorph,
  SVGIconMorph,
  SVGStrokeAnimate,
  SVGFillAnimate,
}
