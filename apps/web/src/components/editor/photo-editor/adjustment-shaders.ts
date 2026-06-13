/**
 * Pixel Adjustment Shaders & Math Library
 * ─────────────────────────────────────────────────────────────────────────────
 * Implements non-destructive photo grading mathematics matching
 * professional standards (Photoshop, Lightroom, Affinity Photo).
 *
 * Supported adjustments:
 *   • Exposure / Contrast / Saturation
 *   • Curves (per-channel R/G/B/RGB with natural cubic spline LUT)
 *   • Levels (input black/white, midtones gamma, output range)
 *   • Hue / Saturation / Lightness (HSL)
 *   • Vibrance (intelligent saturation boost)
 *   • Color Balance (Shadows / Midtones / Highlights)
 *   • Highlights / Shadows recovery
 *   • Clarity (midtone-aware unsharp mask)
 *   • Dehaze (dark channel prior inversion)
 *   • Channel Mixer
 *   • Photo Filter (tint overlay)
 *   • Black & White (per-channel luminance mix)
 *   • Vignette (radial darkening / lightening)
 */

export type AdjustmentType =
  | 'exposure'
  | 'levels'
  | 'curves'
  | 'hue-saturation'
  | 'color-balance'
  | 'vibrance'
  | 'vignette'
  | 'black-white'
  | 'highlights-shadows'
  | 'clarity'
  | 'dehaze'
  | 'channel-mixer'
  | 'photo-filter';

export interface CurvePoint {
  x: number; // 0 - 255
  y: number; // 0 - 255
}

export interface AdjustmentParams {
  // Exposure / Contrast / Saturation
  exposure?: number;       // -100 to 100
  contrast?: number;       // -100 to 100
  saturation?: number;     // -100 to 100

  // Levels
  blackPoint?: number;     // 0 - 255
  whitePoint?: number;     // 0 - 255
  midtones?: number;       // 0.1 - 9.9 (gamma)
  outputBlack?: number;    // 0 - 255
  outputWhite?: number;    // 0 - 255

  // Curves (per-channel)
  curvesRGB?: CurvePoint[];
  curvesR?: CurvePoint[];
  curvesG?: CurvePoint[];
  curvesB?: CurvePoint[];

  // HSL
  hueShift?: number;       // -180 to 180
  hslSaturation?: number;  // -100 to 100
  lightness?: number;      // -100 to 100

  // Vibrance
  vibranceAmount?: number; // -100 to 100

  // Color Balance
  colorBalance?: {
    shadows: [number, number, number];    // r, g, b shifts (-100 to 100)
    midtones: [number, number, number];
    highlights: [number, number, number];
  };

  // Highlights / Shadows
  highlightsAmount?: number;  // -100 to 100 (positive = recover, negative = darken)
  shadowsAmount?: number;     // -100 to 100 (positive = recover, negative = deepen)

  // Clarity (midtone contrast boost via unsharp mask)
  clarityAmount?: number;     // -100 to 100

  // Dehaze
  dehazeAmount?: number;      // -100 to 100

  // Channel Mixer
  channelMixer?: {
    redOut:   [number, number, number]; // r%, g%, b% contribution to Red output
    greenOut: [number, number, number];
    blueOut:  [number, number, number];
  };

  // Photo Filter
  photoFilterColor?: [number, number, number]; // RGB tint (0-255)
  photoFilterDensity?: number;                 // 0 to 100

  // Black & White
  bwRedWeight?: number;     // -200 to 300 (percent contribution)
  bwGreenWeight?: number;
  bwBlueWeight?: number;
  bwCyanWeight?: number;
  bwMagentaWeight?: number;
  bwYellowWeight?: number;

  // Vignette
  vignetteAmount?: number;   // -100 to 100
  vignetteRadius?: number;   // 0 to 100
  vignetteSoftness?: number; // 0 to 100
}

// ─── Color Space Conversion Helpers ───────────────────────────────────────────

/** RGB (0-255) → HSL (h:0-360, s:0-1, l:0-1) */
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rN = r / 255, gN = g / 255, bN = b / 255;
  const max = Math.max(rN, gN, bN), min = Math.min(rN, gN, bN);
  const l = (max + min) / 2;
  let h = 0, s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    if (max === rN) h = ((gN - bN) / d + (gN < bN ? 6 : 0)) / 6;
    else if (max === gN) h = ((bN - rN) / d + 2) / 6;
    else h = ((rN - gN) / d + 4) / 6;
  }

  return [h * 360, s, l];
}

/** HSL (h:0-360, s:0-1, l:0-1) → RGB (0-255) */
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h = ((h % 360) + 360) % 360;
  const hN = h / 360;

  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;

  return [
    Math.round(hue2rgb(p, q, hN + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, hN) * 255),
    Math.round(hue2rgb(p, q, hN - 1 / 3) * 255),
  ];
}

// ─── Natural Cubic Spline LUT ─────────────────────────────────────────────────

/**
 * Natural Cubic Spline Interpolation for Curves.
 * Generates a 256-entry lookup table from control points.
 */
export function calculateSplineLUT(points: CurvePoint[]): Uint8Array {
  const lut = new Uint8Array(256);
  if (points.length === 0) {
    for (let i = 0; i < 256; i++) lut[i] = i;
    return lut;
  }

  // Sort control points by x
  const sorted = [...points].sort((a, b) => a.x - b.x);

  // Single point: flat LUT
  if (sorted.length === 1) {
    lut.fill(Math.min(255, Math.max(0, Math.round(sorted[0].y))));
    return lut;
  }

  const x = sorted.map(p => p.x);
  const y = sorted.map(p => p.y);

  // Ensure boundary endpoints exist
  if (x[0] > 0) { x.unshift(0); y.unshift(y[0]); }
  if (x[x.length - 1] < 255) { x.push(255); y.push(y[y.length - 1]); }

  const N = x.length;
  const h = new Array(N - 1);
  for (let i = 0; i < N - 1; i++) h[i] = x[i + 1] - x[i];

  // Tridiagonal matrix solver (Thomas algorithm) for natural cubic spline
  const a = new Array(N);
  const b = new Array(N);
  const c = new Array(N);
  const d = new Array(N);

  a[0] = 0; b[0] = 1; c[0] = 0; d[0] = 0; // Natural boundary
  a[N - 1] = 0; b[N - 1] = 1; c[N - 1] = 0; d[N - 1] = 0;

  for (let i = 1; i < N - 1; i++) {
    a[i] = h[i - 1];
    b[i] = 2 * (h[i - 1] + h[i]);
    c[i] = h[i];
    d[i] = 6 * ((y[i + 1] - y[i]) / h[i] - (y[i] - y[i - 1]) / h[i - 1]);
  }

  // Forward sweep
  const cp = new Array(N).fill(0);
  const dp = new Array(N).fill(0);
  cp[0] = c[0] / b[0];
  dp[0] = d[0] / b[0];

  for (let i = 1; i < N; i++) {
    const denom = b[i] - a[i] * cp[i - 1];
    cp[i] = c[i] / denom;
    dp[i] = (d[i] - a[i] * dp[i - 1]) / denom;
  }

  // Back substitution
  const m = new Array(N).fill(0);
  m[N - 1] = dp[N - 1];
  for (let i = N - 2; i >= 0; i--) {
    m[i] = dp[i] - cp[i] * m[i + 1];
  }

  // Interpolate LUT entries
  let segment = 0;
  for (let val = 0; val < 256; val++) {
    while (segment < N - 2 && val > x[segment + 1]) {
      segment++;
    }

    const t = val - x[segment];
    const segH = h[segment] || 1;

    const interpol =
      (m[segment] * (segH - t) * (segH - t) * (segH - t)) / (6 * segH) +
      (m[segment + 1] * t * t * t) / (6 * segH) +
      (y[segment] / segH - (segH * m[segment]) / 6) * (segH - t) +
      (y[segment + 1] / segH - (segH * m[segment + 1]) / 6) * t;

    lut[val] = Math.min(255, Math.max(0, Math.round(interpol)));
  }

  return lut;
}

// ─── CPU Filter Implementations ───────────────────────────────────────────────

export const adjustmentFilters = {
  /**
   * Exposure, Contrast, Saturation — the core Lightroom trio.
   */
  exposure: (pixels: Uint8ClampedArray, params: AdjustmentParams): void => {
    const exp = (params.exposure || 0) / 100;
    const contrast = (params.contrast || 0) / 100;
    const sat = (params.saturation || 0) / 100;

    if (exp === 0 && contrast === 0 && sat === 0) return;

    const factor = (259 * (contrast * 255 + 255)) / (255 * (259 - contrast * 255));

    for (let i = 0; i < pixels.length; i += 4) {
      let r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];

      // 1. Exposure (stop-based power-of-two multiply)
      if (exp !== 0) {
        const mult = Math.pow(2, exp);
        r = Math.min(255, r * mult);
        g = Math.min(255, g * mult);
        b = Math.min(255, b * mult);
      }

      // 2. Contrast
      if (contrast !== 0) {
        r = Math.min(255, Math.max(0, factor * (r - 128) + 128));
        g = Math.min(255, Math.max(0, factor * (g - 128) + 128));
        b = Math.min(255, Math.max(0, factor * (b - 128) + 128));
      }

      // 3. Saturation (BT.601 luminance weighting)
      if (sat !== 0) {
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
        r = Math.min(255, Math.max(0, luminance + (r - luminance) * (1 + sat)));
        g = Math.min(255, Math.max(0, luminance + (g - luminance) * (1 + sat)));
        b = Math.min(255, Math.max(0, luminance + (b - luminance) * (1 + sat)));
      }

      pixels[i] = r;
      pixels[i + 1] = g;
      pixels[i + 2] = b;
    }
  },

  /**
   * Curves — per-channel spline LUT mapping (RGB, R, G, B).
   */
  curves: (pixels: Uint8ClampedArray, params: AdjustmentParams): void => {
    const lutRGB = params.curvesRGB ? calculateSplineLUT(params.curvesRGB) : null;
    const lutR = params.curvesR ? calculateSplineLUT(params.curvesR) : null;
    const lutG = params.curvesG ? calculateSplineLUT(params.curvesG) : null;
    const lutB = params.curvesB ? calculateSplineLUT(params.curvesB) : null;

    if (!lutRGB && !lutR && !lutG && !lutB) return;

    for (let i = 0; i < pixels.length; i += 4) {
      let r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];

      // Apply master RGB curve first
      if (lutRGB) { r = lutRGB[r]; g = lutRGB[g]; b = lutRGB[b]; }

      // Then individual channel curves
      if (lutR) r = lutR[r];
      if (lutG) g = lutG[g];
      if (lutB) b = lutB[b];

      pixels[i] = r;
      pixels[i + 1] = g;
      pixels[i + 2] = b;
    }
  },

  /**
   * Photoshop-accurate Levels: input range, gamma, output range.
   */
  levels: (pixels: Uint8ClampedArray, params: AdjustmentParams): void => {
    const inBlack = params.blackPoint || 0;
    const inWhite = params.whitePoint || 255;
    const gamma = params.midtones || 1.0;
    const outBlack = params.outputBlack || 0;
    const outWhite = params.outputWhite || 255;

    if (inBlack === 0 && inWhite === 255 && gamma === 1.0 && outBlack === 0 && outWhite === 255) return;

    // Build a 256-entry LUT for speed
    const lut = new Uint8Array(256);
    const inRange = Math.max(1, inWhite - inBlack);
    const outRange = outWhite - outBlack;

    for (let i = 0; i < 256; i++) {
      let normalized = (i - inBlack) / inRange;
      normalized = Math.max(0, Math.min(1.0, normalized));

      // Gamma mapping (midtones)
      if (gamma !== 1.0) {
        normalized = Math.pow(normalized, 1 / gamma);
      }

      // Map to output range
      lut[i] = Math.round(outBlack + normalized * outRange);
    }

    for (let i = 0; i < pixels.length; i += 4) {
      pixels[i] = lut[pixels[i]];
      pixels[i + 1] = lut[pixels[i + 1]];
      pixels[i + 2] = lut[pixels[i + 2]];
    }
  },

  /**
   * Hue / Saturation / Lightness — HSL color space manipulation.
   */
  hueSaturation: (pixels: Uint8ClampedArray, params: AdjustmentParams): void => {
    const hShift = params.hueShift || 0;
    const sSat = (params.hslSaturation || 0) / 100;
    const lShift = (params.lightness || 0) / 100;

    if (hShift === 0 && sSat === 0 && lShift === 0) return;

    for (let i = 0; i < pixels.length; i += 4) {
      let [h, s, l] = rgbToHsl(pixels[i], pixels[i + 1], pixels[i + 2]);

      // Hue rotation
      h = (h + hShift + 360) % 360;

      // Saturation adjust
      s = Math.max(0, Math.min(1, s * (1 + sSat)));

      // Lightness shift
      l = Math.max(0, Math.min(1, l + lShift));

      const [r, g, b] = hslToRgb(h, s, l);
      pixels[i] = r;
      pixels[i + 1] = g;
      pixels[i + 2] = b;
    }
  },

  /**
   * Vibrance — intelligent saturation that protects already-saturated and skin tones.
   * Matches Adobe Lightroom behavior.
   */
  vibrance: (pixels: Uint8ClampedArray, params: AdjustmentParams): void => {
    const vib = (params.vibranceAmount || 0) / 100;
    if (vib === 0) return;

    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const avg = (r + g + b) / 3;

      // Current saturation estimate (0 to 1)
      const currentSat = max > 0 ? (max - min) / max : 0;

      // Skin tone detection (roughly orange hues with moderate sat)
      const isSkinTone = r > g && g > b && (r - b) > 40 && (r - g) < 80;
      const skinProtection = isSkinTone ? 0.5 : 1.0;

      // Less-saturated pixels get stronger boost
      const boostFactor = vib * (1 - currentSat) * skinProtection;
      const satMult = 1 + boostFactor;

      const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
      pixels[i] = Math.min(255, Math.max(0, Math.round(luminance + (r - luminance) * satMult)));
      pixels[i + 1] = Math.min(255, Math.max(0, Math.round(luminance + (g - luminance) * satMult)));
      pixels[i + 2] = Math.min(255, Math.max(0, Math.round(luminance + (b - luminance) * satMult)));
    }
  },

  /**
   * Color Balance — Photoshop-accurate tone-zone weighted shifts.
   */
  colorBalance: (pixels: Uint8ClampedArray, params: AdjustmentParams): void => {
    if (!params.colorBalance) return;
    const { shadows, midtones, highlights } = params.colorBalance;

    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];

      // Luminance coefficient (BT.601)
      const L = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      // Photoshop tone zone weighting
      const sWeight = (1 - L) * (1 - L);        // shadows
      const hWeight = L * L;                     // highlights
      const mWeight = 4 * L * (1 - L);           // midtones (bell curve peak at 0.5)

      pixels[i] = Math.min(255, Math.max(0, r + shadows[0] * sWeight + midtones[0] * mWeight + highlights[0] * hWeight));
      pixels[i + 1] = Math.min(255, Math.max(0, g + shadows[1] * sWeight + midtones[1] * mWeight + highlights[1] * hWeight));
      pixels[i + 2] = Math.min(255, Math.max(0, b + shadows[2] * sWeight + midtones[2] * mWeight + highlights[2] * hWeight));
    }
  },

  /**
   * Highlights / Shadows recovery — matches Lightroom behavior.
   * Positive shadows = lift dark areas; Positive highlights = recover bright clipping.
   */
  highlightsShadows: (pixels: Uint8ClampedArray, params: AdjustmentParams): void => {
    const hlAmt = (params.highlightsAmount || 0) / 100;
    const shAmt = (params.shadowsAmount || 0) / 100;

    if (hlAmt === 0 && shAmt === 0) return;

    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
      const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      // Shadow zone weight: strong below 0.5, fading above
      const shadowWeight = Math.pow(1 - luminance, 2);
      // Highlight zone weight: strong above 0.5, fading below
      const highlightWeight = Math.pow(luminance, 2);

      // Compute per-pixel tonal shift
      const shift = shAmt * shadowWeight * 80 - hlAmt * highlightWeight * 80;

      pixels[i] = Math.min(255, Math.max(0, r + shift));
      pixels[i + 1] = Math.min(255, Math.max(0, g + shift));
      pixels[i + 2] = Math.min(255, Math.max(0, b + shift));
    }
  },

  /**
   * Clarity — midtone-focused unsharp mask (local contrast enhancement).
   * Uses a simplified box blur as the low-frequency estimate.
   */
  clarity: (pixels: Uint8ClampedArray, params: AdjustmentParams, width: number, height: number): void => {
    const amt = (params.clarityAmount || 0) / 100;
    if (amt === 0 || width === 0 || height === 0) return;

    // Extract luminance channel
    const lum = new Float32Array(width * height);
    for (let i = 0; i < lum.length; i++) {
      lum[i] = (0.299 * pixels[i * 4] + 0.587 * pixels[i * 4 + 1] + 0.114 * pixels[i * 4 + 2]) / 255;
    }

    // Simple box blur approximation (radius 5 for speed)
    const radius = 5;
    const blurred = new Float32Array(lum.length);

    // Horizontal pass
    for (let y = 0; y < height; y++) {
      let sum = 0, count = 0;
      for (let x = 0; x < Math.min(radius, width); x++) {
        sum += lum[y * width + x]; count++;
      }
      for (let x = 0; x < width; x++) {
        if (x + radius < width) { sum += lum[y * width + x + radius]; count++; }
        if (x - radius - 1 >= 0) { sum -= lum[y * width + x - radius - 1]; count--; }
        blurred[y * width + x] = sum / count;
      }
    }

    // Vertical pass
    const blurred2 = new Float32Array(lum.length);
    for (let x = 0; x < width; x++) {
      let sum = 0, count = 0;
      for (let y = 0; y < Math.min(radius, height); y++) {
        sum += blurred[y * width + x]; count++;
      }
      for (let y = 0; y < height; y++) {
        if (y + radius < height) { sum += blurred[(y + radius) * width + x]; count++; }
        if (y - radius - 1 >= 0) { sum -= blurred[(y - radius - 1) * width + x]; count--; }
        blurred2[y * width + x] = sum / count;
      }
    }

    // Apply unsharp mask: pixel + amt * (pixel - blurred) weighted by midtone proximity
    for (let idx = 0; idx < lum.length; idx++) {
      const L = lum[idx];
      const blurL = blurred2[idx];

      // Midtone weight: peak at 0.5, zero at extremes (protects shadows/highlights)
      const midWeight = 4 * L * (1 - L);
      const detail = (L - blurL) * amt * 2.0 * midWeight;

      const i = idx * 4;
      pixels[i] = Math.min(255, Math.max(0, pixels[i] + detail * 255));
      pixels[i + 1] = Math.min(255, Math.max(0, pixels[i + 1] + detail * 255));
      pixels[i + 2] = Math.min(255, Math.max(0, pixels[i + 2] + detail * 255));
    }
  },

  /**
   * Dehaze — simplified dark channel prior atmospheric scattering removal.
   */
  dehaze: (pixels: Uint8ClampedArray, params: AdjustmentParams, width: number, height: number): void => {
    const amt = (params.dehazeAmount || 0) / 100;
    if (amt === 0) return;

    // Estimate atmospheric light (brightest pixels average)
    let maxLum = 0;
    let airR = 220, airG = 220, airB = 220;
    for (let i = 0; i < pixels.length; i += 4) {
      const l = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
      if (l > maxLum) {
        maxLum = l;
        airR = pixels[i]; airG = pixels[i + 1]; airB = pixels[i + 2];
      }
    }

    // Apply haze removal: I_dehazed = (I - A * t) / max(t, 0.1) + A
    // Simplified per-pixel approach
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];

      // Transmission estimate from dark channel
      const darkChannel = Math.min(r / (airR || 1), g / (airG || 1), b / (airB || 1));
      const transmission = Math.max(0.1, 1 - amt * darkChannel);

      pixels[i] = Math.min(255, Math.max(0, Math.round((r - airR * (1 - transmission)) / transmission)));
      pixels[i + 1] = Math.min(255, Math.max(0, Math.round((g - airG * (1 - transmission)) / transmission)));
      pixels[i + 2] = Math.min(255, Math.max(0, Math.round((b - airB * (1 - transmission)) / transmission)));
    }
  },

  /**
   * Channel Mixer — redirect RGB channel contributions to output channels.
   */
  channelMixer: (pixels: Uint8ClampedArray, params: AdjustmentParams): void => {
    if (!params.channelMixer) return;
    const { redOut, greenOut, blueOut } = params.channelMixer;

    // Default is identity: redOut=[100,0,0], greenOut=[0,100,0], blueOut=[0,0,100]
    const rr = redOut[0] / 100, rg = redOut[1] / 100, rb = redOut[2] / 100;
    const gr = greenOut[0] / 100, gg = greenOut[1] / 100, gb = greenOut[2] / 100;
    const br = blueOut[0] / 100, bg = blueOut[1] / 100, bb = blueOut[2] / 100;

    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];

      pixels[i] = Math.min(255, Math.max(0, Math.round(r * rr + g * rg + b * rb)));
      pixels[i + 1] = Math.min(255, Math.max(0, Math.round(r * gr + g * gg + b * gb)));
      pixels[i + 2] = Math.min(255, Math.max(0, Math.round(r * br + g * bg + b * bb)));
    }
  },

  /**
   * Photo Filter — warm/cool tint overlay at variable density.
   */
  photoFilter: (pixels: Uint8ClampedArray, params: AdjustmentParams): void => {
    const color = params.photoFilterColor;
    const density = (params.photoFilterDensity || 25) / 100;
    if (!color || density === 0) return;

    const tR = color[0], tG = color[1], tB = color[2];

    for (let i = 0; i < pixels.length; i += 4) {
      // Linear interpolation between original and tint
      pixels[i] = Math.round(pixels[i] * (1 - density) + tR * density);
      pixels[i + 1] = Math.round(pixels[i + 1] * (1 - density) + tG * density);
      pixels[i + 2] = Math.round(pixels[i + 2] * (1 - density) + tB * density);
    }
  },

  /**
   * Black & White — weighted per-channel luminance conversion.
   * Matches Photoshop's B&W adjustment with 6 color sliders.
   */
  blackWhite: (pixels: Uint8ClampedArray, params: AdjustmentParams): void => {
    const wR = (params.bwRedWeight ?? 40) / 100;
    const wG = (params.bwGreenWeight ?? 40) / 100;
    const wB = (params.bwBlueWeight ?? 20) / 100;
    const wC = (params.bwCyanWeight ?? 60) / 100;
    const wM = (params.bwMagentaWeight ?? 80) / 100;
    const wY = (params.bwYellowWeight ?? 60) / 100;

    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];

      // Decompose into primary + secondary channel contributions
      const cyan = Math.min(g, b);
      const magenta = Math.min(r, b);
      const yellow = Math.min(r, g);

      const lum =
        r * wR + g * wG + b * wB +
        cyan * wC + magenta * wM + yellow * wY;

      const v = Math.min(255, Math.max(0, Math.round(lum / (wR + wG + wB + wC + wM + wY || 1))));
      pixels[i] = v;
      pixels[i + 1] = v;
      pixels[i + 2] = v;
    }
  },

  /**
   * Vignette — radial edge darkening/lightening with configurable softness.
   */
  vignette: (pixels: Uint8ClampedArray, params: AdjustmentParams, width: number, height: number): void => {
    const amt = (params.vignetteAmount || 0) / 100;
    if (amt === 0) return;

    const cx = width / 2;
    const cy = height / 2;
    const maxDist = Math.sqrt(cx * cx + cy * cy);
    const radiusFactor = (params.vignetteRadius ?? 50) / 100;
    const softness = (params.vignetteSoftness ?? 50) / 100;
    const edgeFalloff = Math.max(0.01, 1 - radiusFactor);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const dx = x - cx;
        const dy = y - cy;
        const normDist = Math.sqrt(dx * dx + dy * dy) / maxDist;

        if (normDist > radiusFactor) {
          // Smooth cosine falloff for professional softness
          const t = Math.min(1, (normDist - radiusFactor) / edgeFalloff);
          const falloff = 0.5 - 0.5 * Math.cos(t * Math.PI * (1 - softness * 0.5));
          const factor = Math.max(0, 1 + amt * falloff);

          pixels[i] = Math.min(255, Math.round(pixels[i] * factor));
          pixels[i + 1] = Math.min(255, Math.round(pixels[i + 1] * factor));
          pixels[i + 2] = Math.min(255, Math.round(pixels[i + 2] * factor));
        }
      }
    }
  },
};

// ─── Unified Pipeline Executor ────────────────────────────────────────────────

/**
 * Apply a complete adjustment pipeline to pixel data.
 * Executes filters in the correct photographic order.
 */
export function applyAdjustmentPipeline(
  pixels: Uint8ClampedArray,
  params: AdjustmentParams,
  width: number,
  height: number
): void {
  // Photographic processing order (matches Lightroom pipeline):
  // 1. Exposure/Contrast/Saturation (basic tonal)
  adjustmentFilters.exposure(pixels, params);

  // 2. Highlights/Shadows recovery
  adjustmentFilters.highlightsShadows(pixels, params);

  // 3. Dehaze
  adjustmentFilters.dehaze(pixels, params, width, height);

  // 4. Clarity (midtone contrast)
  adjustmentFilters.clarity(pixels, params, width, height);

  // 5. Levels (input/output range + gamma)
  adjustmentFilters.levels(pixels, params);

  // 6. Curves (per-channel spline mapping)
  adjustmentFilters.curves(pixels, params);

  // 7. HSL color adjustment
  adjustmentFilters.hueSaturation(pixels, params);

  // 8. Vibrance
  adjustmentFilters.vibrance(pixels, params);

  // 9. Color Balance (zone-weighted tint)
  adjustmentFilters.colorBalance(pixels, params);

  // 10. Channel Mixer
  adjustmentFilters.channelMixer(pixels, params);

  // 11. Photo Filter (tint overlay)
  adjustmentFilters.photoFilter(pixels, params);

  // 12. Black & White conversion
  adjustmentFilters.blackWhite(pixels, params);

  // 13. Vignette (always last, spatial effect)
  adjustmentFilters.vignette(pixels, params, width, height);
}

// ─── Preset Definitions ──────────────────────────────────────────────────────

export interface AdjustmentPreset {
  name: string;
  description: string;
  params: AdjustmentParams;
}

export const ADJUSTMENT_PRESETS: AdjustmentPreset[] = [
  {
    name: 'Golden Hour',
    description: 'Warm ambient glow with lifted shadows',
    params: {
      exposure: 15,
      contrast: -10,
      saturation: 20,
      hueShift: 0,
      hslSaturation: 15,
      lightness: 5,
      photoFilterColor: [255, 180, 80],
      photoFilterDensity: 25,
      highlightsAmount: -20,
      shadowsAmount: 40,
      vignetteAmount: -15,
      vignetteRadius: 60,
    },
  },
  {
    name: 'High Contrast B&W',
    description: 'Deep shadows, bold whites',
    params: {
      contrast: 45,
      blackPoint: 20,
      whitePoint: 240,
      midtones: 0.8,
      bwRedWeight: 30,
      bwGreenWeight: 59,
      bwBlueWeight: 11,
      bwCyanWeight: 50,
      bwMagentaWeight: 70,
      bwYellowWeight: 50,
      clarityAmount: 40,
    },
  },
  {
    name: 'Cyberpunk Neon',
    description: 'Vibrant cyan & magenta split-tone',
    params: {
      exposure: 5,
      contrast: 30,
      saturation: 40,
      vibranceAmount: 60,
      colorBalance: {
        shadows: [-20, 30, 60],
        midtones: [0, 10, 20],
        highlights: [50, -10, 40],
      },
      clarityAmount: 25,
      vignetteAmount: -25,
      vignetteRadius: 40,
    },
  },
  {
    name: 'Matte Film',
    description: 'Low saturation, lifted blacks',
    params: {
      contrast: -15,
      saturation: -30,
      blackPoint: 0,
      whitePoint: 255,
      outputBlack: 25,
      outputWhite: 240,
      curvesRGB: [
        { x: 0, y: 20 },
        { x: 64, y: 70 },
        { x: 192, y: 200 },
        { x: 255, y: 240 },
      ],
      photoFilterColor: [230, 210, 180],
      photoFilterDensity: 15,
    },
  },
  {
    name: 'Dynamic HDR',
    description: 'Boost detail in highlights and shadows',
    params: {
      highlightsAmount: -60,
      shadowsAmount: 60,
      clarityAmount: 50,
      vibranceAmount: 30,
      contrast: 20,
      dehazeAmount: 15,
    },
  },
];
