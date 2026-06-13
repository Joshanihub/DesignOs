/**
 * Software Blend Mode Compositor
 * ─────────────────────────────────────────────────────────────────────────────
 * Implements pixel-by-pixel blend math matching industry-standard specifications
 * (Adobe Photoshop). Now includes adjustment layer application during compositing.
 *
 * Pipeline:
 *   1. Iterate layers bottom → top
 *   2. For raster/vector/text layers: blend onto composite
 *   3. For adjustment layers: apply filter pipeline to the current composite
 */

import { AdjustmentParams, applyAdjustmentPipeline } from './adjustment-shaders';
import { glContextManager } from './webgl-context-manager';

export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'colorDodge'
  | 'colorBurn'
  | 'hardLight'
  | 'softLight'
  | 'difference'
  | 'exclusion';

export interface LayerRenderState {
  id: string;
  name: string;
  type: 'raster' | 'vector' | 'adjustment' | 'text' | 'group';
  visible: boolean;
  opacity: number; // 0 - 100
  blendMode: BlendMode;
  canvasElement?: HTMLCanvasElement; // For raster / vector / text caches
  adjustmentType?: string;
  adjustmentParams?: AdjustmentParams;
}

// ─── Blend Mode Functions ─────────────────────────────────────────────────────

// Alpha-blending helper: composites src over dst
const normalBlend = (sC: number, dC: number, sA: number, dA: number): number => {
  return sC * sA + dC * dA * (1 - sA);
};

export const blendModes: Record<BlendMode, (s: number, d: number) => number> = {
  normal: (s, d) => s,
  multiply: (s, d) => (s * d) / 255,
  screen: (s, d) => 255 - ((255 - s) * (255 - d)) / 255,
  darken: (s, d) => Math.min(s, d),
  lighten: (s, d) => Math.max(s, d),

  overlay: (s, d) => {
    return d < 128
      ? (2 * s * d) / 255
      : 255 - (2 * (255 - s) * (255 - d)) / 255;
  },

  colorDodge: (s, d) => {
    if (s === 255) return 255;
    return Math.min(255, (d * 255) / (255 - s));
  },

  colorBurn: (s, d) => {
    if (s === 0) return 0;
    return Math.max(0, 255 - ((255 - d) * 255) / s);
  },

  hardLight: (s, d) => {
    return s < 128
      ? (2 * s * d) / 255
      : 255 - (2 * (255 - s) * (255 - d)) / 255;
  },

  // Pegtop formula matching Photoshop Soft Light accurately
  softLight: (s, d) => {
    const sNorm = s / 255;
    const dNorm = d / 255;
    let res = 0;
    if (sNorm <= 0.5) {
      res = 2 * sNorm * dNorm + dNorm * dNorm * (1 - 2 * sNorm);
    } else {
      res = Math.sqrt(dNorm) * (2 * sNorm - 1) + 2 * dNorm * (1 - sNorm);
    }
    return Math.min(255, Math.max(0, res * 255));
  },

  difference: (s, d) => Math.abs(s - d),
  exclusion: (s, d) => s + d - (2 * s * d) / 255,
};

// ─── Adjustment Layer Application ─────────────────────────────────────────────

/**
 * Apply an adjustment layer's filters to the current composite ImageData.
 * Attempts GPU first, falls back to CPU pipeline.
 */
function applyAdjustmentToComposite(
  outputData: Uint8ClampedArray,
  params: AdjustmentParams,
  opacity: number,
  width: number,
  height: number
): void {
  // Create a working copy for the adjustment
  const workingCopy = new Uint8ClampedArray(outputData);

  // Try GPU path first
  let gpuResult: ImageData | null = null;
  if (glContextManager.isAvailable) {
    try {
      const inputImageData = new ImageData(new Uint8ClampedArray(workingCopy), width, height);
      gpuResult = glContextManager.applyAdjustmentChain(inputImageData, params);
    } catch {
      // GPU failed, will fall through to CPU
    }
  }

  if (gpuResult) {
    // GPU succeeded — use GPU result
    const gpuPixels = gpuResult.data;
    const layerOpacity = opacity / 100;

    for (let i = 0; i < outputData.length; i += 4) {
      // Blend adjusted pixels with original based on layer opacity
      outputData[i] = Math.round(outputData[i] * (1 - layerOpacity) + gpuPixels[i] * layerOpacity);
      outputData[i + 1] = Math.round(outputData[i + 1] * (1 - layerOpacity) + gpuPixels[i + 1] * layerOpacity);
      outputData[i + 2] = Math.round(outputData[i + 2] * (1 - layerOpacity) + gpuPixels[i + 2] * layerOpacity);
    }
  } else {
    // CPU fallback
    applyAdjustmentPipeline(workingCopy, params, width, height);

    const layerOpacity = opacity / 100;
    for (let i = 0; i < outputData.length; i += 4) {
      outputData[i] = Math.round(outputData[i] * (1 - layerOpacity) + workingCopy[i] * layerOpacity);
      outputData[i + 1] = Math.round(outputData[i + 1] * (1 - layerOpacity) + workingCopy[i + 1] * layerOpacity);
      outputData[i + 2] = Math.round(outputData[i + 2] * (1 - layerOpacity) + workingCopy[i + 2] * layerOpacity);
    }
  }
}

// ─── Main Compositor ──────────────────────────────────────────────────────────

/**
 * Composite a stack of layer visual caches into an output 2D context using
 * software blending and non-destructive adjustment application.
 */
export function compositeLayerStack(
  layers: LayerRenderState[],
  outputCtx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const outputImg = outputCtx.createImageData(width, height);
  const outputData = outputImg.data;

  // Start with transparent/black canvas
  for (let i = 0; i < outputData.length; i += 4) {
    outputData[i] = 0;     // R
    outputData[i + 1] = 0; // G
    outputData[i + 2] = 0; // B
    outputData[i + 3] = 0; // A
  }

  // Iterate layers from bottom to top (reverse order in our layers descriptors list)
  const renderList = [...layers].reverse();

  for (const layer of renderList) {
    if (!layer.visible || layer.opacity === 0) continue;

    // ── Adjustment Layer: apply filters to current composite ──
    if (layer.type === 'adjustment' && layer.adjustmentParams) {
      applyAdjustmentToComposite(
        outputData,
        layer.adjustmentParams,
        layer.opacity,
        width,
        height
      );
      continue;
    }

    // ── Raster / Vector / Text Layers: blend onto composite ──
    let layerData: Uint8ClampedArray | null = null;

    if (layer.canvasElement) {
      const layerCtx = layer.canvasElement.getContext('2d');
      if (layerCtx) {
        layerData = layerCtx.getImageData(0, 0, width, height).data;
      }
    }

    if (!layerData) continue;

    const layerOpacity = layer.opacity / 100;
    const blendFn = blendModes[layer.blendMode] || blendModes.normal;

    for (let i = 0; i < outputData.length; i += 4) {
      const sR = layerData[i];
      const sG = layerData[i + 1];
      const sB = layerData[i + 2];
      const sA = (layerData[i + 3] / 255) * layerOpacity;

      if (sA === 0) continue; // Skip transparent source pixels

      const dR = outputData[i];
      const dG = outputData[i + 1];
      const dB = outputData[i + 2];
      const dA = outputData[i + 3] / 255;

      // 1. Compute blended colors
      let bR = blendFn(sR, dR);
      let bG = blendFn(sG, dG);
      let bB = blendFn(sB, dB);

      // 2. Perform alpha composite (source over destination)
      const outAlpha = sA + dA * (1 - sA);

      if (outAlpha > 0) {
        outputData[i] = Math.round(normalBlend(bR, dR, sA, dA) / outAlpha);
        outputData[i + 1] = Math.round(normalBlend(bG, dG, sA, dA) / outAlpha);
        outputData[i + 2] = Math.round(normalBlend(bB, dB, sA, dA) / outAlpha);
        outputData[i + 3] = Math.round(outAlpha * 255);
      }
    }
  }

  // Draw final pixels to the composition destination context
  outputCtx.putImageData(outputImg, 0, 0);
}
