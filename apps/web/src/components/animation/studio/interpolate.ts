import { Keyframe } from './store';

export function interpolateKeyframes(keyframes: Keyframe[] | undefined, frame: number, defaultValue: any = 0): any {
  if (!keyframes || keyframes.length === 0) return defaultValue;

  // Find the segment
  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);

  if (frame <= sorted[0].frame) return sorted[0].value;
  if (frame >= sorted[sorted.length - 1].frame) return sorted[sorted.length - 1].value;

  let prev = sorted[0];
  let next = sorted[sorted.length - 1];

  for (let i = 0; i < sorted.length - 1; i++) {
    if (frame >= sorted[i].frame && frame < sorted[i + 1].frame) {
      prev = sorted[i];
      next = sorted[i + 1];
      break;
    }
  }

  const t = (frame - prev.frame) / (next.frame - prev.frame);

  if (prev.easing === 'constant') return prev.value;
  if (prev.easing === 'bezier') {
    // Simple cubic bezier approximation
    const easeInOut = (time: number) => time * time * (3 - 2 * time);
    return prev.value + (next.value - prev.value) * easeInOut(t);
  }

  // Linear
  return prev.value + (next.value - prev.value) * t;
}
