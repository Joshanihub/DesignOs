// Standard easing functions for professional motion
export type EasingFunction = (t: number) => number

export const Easing = {
  linear: (t: number) => t,
  
  // Power curves
  sineIn: (t: number) => 1 - Math.cos((t * Math.PI) / 2),
  sineOut: (t: number) => Math.sin((t * Math.PI) / 2),
  sineInOut: (t: number) => -(Math.cos(Math.PI * t) - 1) / 2,
  
  quadIn: (t: number) => t * t,
  quadOut: (t: number) => 1 - (1 - t) * (1 - t),
  quadInOut: (t: number) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  
  cubicIn: (t: number) => t * t * t,
  cubicOut: (t: number) => 1 - Math.pow(1 - t, 3),
  
  quartIn: (t: number) => t * t * t * t,
  quartOut: (t: number) => 1 - Math.pow(1 - t, 4),
  
  // Back (overshoot)
  backIn: (t: number) => {
    const s = 1.70158
    return t * t * ((s + 1) * t - s)
  },
  backOut: (t: number) => {
    const s = 1.70158
    return (--t * t * ((s + 1) * t + s) + 1)
  },
  
  // Elastic
  elasticOut: (t: number) => {
    const c4 = (2 * Math.PI) / 3
    return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1
  },
  
  // Bounce
  bounceOut: (t: number) => {
    const n1 = 7.5625
    const d1 = 2.75
    if (t < 1 / d1) {
      return n1 * t * t
    } else if (t < 2 / d1) {
      return n1 * (t -= 1.5 / d1) * t + 0.75
    } else if (t < 2.5 / d1) {
      return n1 * (t -= 2.25 / d1) * t + 0.9375
    } else {
      return n1 * (t -= 2.625 / d1) * t + 0.984375
    }
  }
}

export type EasingType = keyof typeof Easing

export const getEasing = (type: EasingType = 'linear'): EasingFunction => {
  return Easing[type] || Easing.linear
}
