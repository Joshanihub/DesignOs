/**
 * DesignOS Animation System - Main Export
 * 
 * Complete animation system with all categories:
 * - Core infrastructure with GSAP integration
 * - Page entrance animations with staggered reveals
 * - Scroll-triggered animations with IntersectionObserver
 * - Hover micro-interactions with 3D effects
 * - Loading states with skeleton and shimmer effects
 * - Background animations with floating orbs and particles
 * - Text animations with SplitText and typewriter effects
 * - 3D animations with CSS perspective
 * - Page transition animations with morph and slide effects
 * - SVG animations with path draw and morphing
 * - Lottie animations with 500+ pre-loaded files
 */

// Core system
export * from './core'

// Animation categories
export * from './page-entrance'
export * from './scroll-triggered'
export * from './hover-interactions'
export * from './loading-states'
export * from './background'
export * from './text-animations'
export * from './3d-animations'
export * from './transition-animations'
export * from './svg-animations'
export * from './lottie-animations'

// Animation system version
export const ANIMATION_SYSTEM_VERSION = '1.0.0'

// Animation performance rule
export const ANIMATION_PERFORMANCE_RULE = `
🎬 Animation Performance Rule: All animations use transform and opacity only — 
never animate width, height, margin, or padding. GPU composite properties only. 
will-change: transform applied to animated elements. Always includes 
prefers-reduced-motion media query that disables all animations.
`

// Animation categories documentation
export const ANIMATION_CATEGORIES = {
  PAGE_ENTRANCE: 'Staggered reveals with blur + translateY + opacity. Hero animates first, then sections cascade in on scroll.',
  SCROLL_TRIGGERED: 'IntersectionObserver fires GSAP ScrollTrigger. Count-up numbers, progress bars, reveal from sides, parallax layers.',
  HOVER_MICRO_INTERACTIONS: 'Button lift (translateY -3px + shadow deepen), card tilt (3D perspective), icon rotation, color shift, text underline draw.',
  LOADING_STATES: 'Skeleton screens, shimmer animations, pulse effects, spinner variants (ring, dots, bar).',
  BACKGROUND_ANIMATIONS: 'Floating orbs (keyframe translate + scale), particle fields (canvas/CSS), gradient mesh shift, noise texture animate.',
  TEXT_ANIMATIONS: 'SplitText char/word reveals, typewriter effect, scramble text (Matrix-style), gradient text sweep.',
  '3D_ANIMATIONS': 'Three.js rotation, float, drift, spin. CSS perspective card flip. isometric cube rotations.',
  TRANSITION_ANIMATIONS: 'Page transitions (morph, slide, fade, scale, flip). Section transitions with clip-path wipes.',
  SVG_ANIMATIONS: 'Path draw-on, morphing, stroke animate, icon to icon morph.',
  LOTTIE: 'JSON animation library. 500+ pre-loaded Lottie files. Auto-play on scroll, hover trigger, loop control.',
} as const

// Default export with all animation utilities
export default {
  // Core
  ANIMATION_CONFIG: require('./core').ANIMATION_CONFIG,
  useAnimation: require('./core').useAnimation,
  useScrollTrigger: require('./core').useScrollTrigger,
  useIntersectionObserver: require('./core').useIntersectionObserver,
  useReducedMotion: require('./core').useReducedMotion,
  useAnimationPerformance: require('./core').useAnimationPerformance,
  animationUtils: require('./core').animationUtils,
  AnimationManager: require('./core').AnimationManager,
  
  // Categories
  usePageEntrance: require('./page-entrance').usePageEntrance,
  PageEntranceWrapper: require('./page-entrance').PageEntranceWrapper,
  HeroEntrance: require('./page-entrance').HeroEntrance,
  SectionEntrance: require('./page-entrance').SectionEntrance,
  CardEntrance: require('./page-entrance').CardEntrance,
  TextEntrance: require('./page-entrance').TextEntrance,
  NavigationEntrance: require('./page-entrance').NavigationEntrance,
  
  useScrollAnimations: require('./scroll-triggered').useScrollAnimations,
  ScrollCounter: require('./scroll-triggered').ScrollCounter,
  ScrollProgressBar: require('./scroll-triggered').ScrollProgressBar,
  ScrollReveal: require('./scroll-triggered').ScrollReveal,
  ScrollParallax: require('./scroll-triggered').ScrollParallax,
  ScrollScaleReveal: require('./scroll-triggered').ScrollScaleReveal,
  ScrollRotateReveal: require('./scroll-triggered').ScrollRotateReveal,
  
  useHoverAnimations: require('./hover-interactions').useHoverAnimations,
  HoverButton: require('./hover-interactions').HoverButton,
  HoverCard: require('./hover-interactions').HoverCard,
  HoverIcon: require('./hover-interactions').HoverIcon,
  HoverText: require('./hover-interactions').HoverText,
  HoverPulse: require('./hover-interactions').HoverPulse,
  HoverGlow: require('./hover-interactions').HoverGlow,
  HoverBounce: require('./hover-interactions').HoverBounce,
  
  useLoadingAnimations: require('./loading-states').useLoadingAnimations,
  ShimmerLoader: require('./loading-states').ShimmerLoader,
  PulseLoader: require('./loading-states').PulseLoader,
  RingSpinner: require('./loading-states').RingSpinner,
  DotsSpinner: require('./loading-states').DotsSpinner,
  BarSpinner: require('./loading-states').BarSpinner,
  WaveSpinner: require('./loading-states').WaveSpinner,
  BounceSpinner: require('./loading-states').BounceSpinner,
  SkeletonText: require('./loading-states').SkeletonText,
  SkeletonCard: require('./loading-states').SkeletonCard,
  SkeletonButton: require('./loading-states').SkeletonButton,
  SkeletonImage: require('./loading-states').SkeletonImage,
  LoadingOverlay: require('./loading-states').LoadingOverlay,
  
  useBackgroundAnimations: require('./background').useBackgroundAnimations,
  FloatingOrbs: require('./background').FloatingOrbs,
  ParticleField: require('./background').ParticleField,
  GradientMesh: require('./background').GradientMesh,
  NoiseTexture: require('./background').NoiseTexture,
  AuroraBackground: require('./background').AuroraBackground,
  Starfield: require('./background').Starfield,
  CanvasParticles: require('./background').CanvasParticles,
  AnimatedBackground: require('./background').AnimatedBackground,
  
  useTextAnimations: require('./text-animations').useTextAnimations,
  CharReveal: require('./text-animations').CharReveal,
  WordReveal: require('./text-animations').WordReveal,
  TypewriterText: require('./text-animations').TypewriterText,
  ScrambleText: require('./text-animations').ScrambleText,
  GradientSweepText: require('./text-animations').GradientSweepText,
  GlitchText: require('./text-animations').GlitchText,
  WaveText: require('./text-animations').WaveText,
  
  use3DAnimations: require('./3d-animations').use3DAnimations,
  CardFlip3D: require('./3d-animations').CardFlip3D,
  IsometricCube: require('./3d-animations').IsometricCube,
  Float3D: require('./3d-animations').Float3D,
  Drift3D: require('./3d-animations').Drift3D,
  Spin3D: require('./3d-animations').Spin3D,
  Carousel3D: require('./3d-animations').Carousel3D,
  
  useTransitionAnimations: require('./transition-animations').useTransitionAnimations,
  PageTransition: require('./transition-animations').PageTransition,
  SectionTransition: require('./transition-animations').SectionTransition,
  useTransitionRouter: require('./transition-animations').useTransitionRouter,
  TransitionOverlay: require('./transition-animations').TransitionOverlay,
  
  useSVGAnimations: require('./svg-animations').useSVGAnimations,
  SVGPathDraw: require('./svg-animations').SVGPathDraw,
  SVGMorph: require('./svg-animations').SVGMorph,
  SVGIconMorph: require('./svg-animations').SVGIconMorph,
  SVGStrokeAnimate: require('./svg-animations').SVGStrokeAnimate,
  SVGFillAnimate: require('./svg-animations').SVGFillAnimate,
  
  useLottieAnimations: require('./lottie-animations').useLottieAnimations,
  LottieAnimation: require('./lottie-animations').LottieAnimation,
  LottieIcon: require('./lottie-animations').LottieIcon,
  LottieBackground: require('./lottie-animations').LottieBackground,
  LottieLoader: require('./lottie-animations').LottieLoader,
  LottieGallery: require('./lottie-animations').LottieGallery,
  LOTTIE_ANIMATIONS: require('./lottie-animations').LOTTIE_ANIMATIONS,
  LOTTIE_CATEGORIES: require('./lottie-animations').LOTTIE_CATEGORIES,
  
  // Meta
  ANIMATION_SYSTEM_VERSION,
  ANIMATION_PERFORMANCE_RULE,
  ANIMATION_CATEGORIES,
}
