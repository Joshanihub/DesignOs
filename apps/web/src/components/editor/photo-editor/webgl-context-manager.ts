/**
 * WebGL2 Context Manager — GPU Adjustment Pipeline
 * ─────────────────────────────────────────────────────────────────────────────
 * Handles compiled shaders, multi-pass ping-pong framebuffer rendering,
 * texture management, and browser context loss/restore recovery.
 *
 * Shader Programs:
 *   • Exposure / Contrast / Saturation
 *   • Levels (input range, gamma, output range)
 *   • Curves (1D LUT texture lookup)
 *   • HSL (hue rotation, saturation, lightness)
 *   • Color Balance (zone-weighted RGB shifts)
 *   • Highlights / Shadows
 *   • Vignette (radial darkening)
 */

import {
  AdjustmentType,
  AdjustmentParams,
  calculateSplineLUT,
} from './adjustment-shaders';

// ─── Shader Sources ───────────────────────────────────────────────────────────

const VERTEX_SHADER = `#version 300 es
  in vec2 a_position;
  out vec2 v_texCoord;
  void main() {
    v_texCoord = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FS_EXPOSURE = `#version 300 es
precision highp float;
in vec2 v_texCoord;
uniform sampler2D u_image;
uniform float u_exposure;
uniform float u_contrast;
uniform float u_saturation;
out vec4 outColor;

void main() {
  vec4 color = texture(u_image, v_texCoord);
  vec3 rgb = color.rgb;

  // 1. Exposure (stop-based)
  rgb *= u_exposure;

  // 2. Contrast
  rgb = (rgb - 0.5) * u_contrast + 0.5;

  // 3. Saturation (BT.601)
  float lum = dot(rgb, vec3(0.299, 0.587, 0.114));
  rgb = mix(vec3(lum), rgb, 1.0 + u_saturation);

  outColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`;

const FS_LEVELS = `#version 300 es
precision highp float;
in vec2 v_texCoord;
uniform sampler2D u_image;
uniform float u_inBlack;
uniform float u_inWhite;
uniform float u_gamma;
uniform float u_outBlack;
uniform float u_outWhite;
out vec4 outColor;

void main() {
  vec4 color = texture(u_image, v_texCoord);
  vec3 rgb = color.rgb;

  // Input range normalization
  float inRange = max(0.001, u_inWhite - u_inBlack);
  rgb = clamp((rgb - u_inBlack) / inRange, 0.0, 1.0);

  // Gamma (midtones)
  rgb = pow(rgb, vec3(1.0 / u_gamma));

  // Output range mapping
  rgb = u_outBlack + rgb * (u_outWhite - u_outBlack);

  outColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`;

const FS_CURVES = `#version 300 es
precision highp float;
in vec2 v_texCoord;
uniform sampler2D u_image;
uniform sampler2D u_lutRGB;
uniform sampler2D u_lutR;
uniform sampler2D u_lutG;
uniform sampler2D u_lutB;
uniform bool u_hasRGB;
uniform bool u_hasR;
uniform bool u_hasG;
uniform bool u_hasB;
out vec4 outColor;

void main() {
  vec4 color = texture(u_image, v_texCoord);
  vec3 rgb = color.rgb;

  // Master RGB curve
  if (u_hasRGB) {
    rgb.r = texture(u_lutRGB, vec2(rgb.r, 0.5)).r;
    rgb.g = texture(u_lutRGB, vec2(rgb.g, 0.5)).r;
    rgb.b = texture(u_lutRGB, vec2(rgb.b, 0.5)).r;
  }

  // Per-channel curves
  if (u_hasR) rgb.r = texture(u_lutR, vec2(rgb.r, 0.5)).r;
  if (u_hasG) rgb.g = texture(u_lutG, vec2(rgb.g, 0.5)).r;
  if (u_hasB) rgb.b = texture(u_lutB, vec2(rgb.b, 0.5)).r;

  outColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`;

const FS_HSL = `#version 300 es
precision highp float;
in vec2 v_texCoord;
uniform sampler2D u_image;
uniform float u_hueShift;
uniform float u_saturation;
uniform float u_lightness;
out vec4 outColor;

vec3 rgb2hsl(vec3 c) {
  float mx = max(max(c.r, c.g), c.b);
  float mn = min(min(c.r, c.g), c.b);
  float l = (mx + mn) * 0.5;
  float h = 0.0, s = 0.0;
  if (mx != mn) {
    float d = mx - mn;
    s = l > 0.5 ? d / (2.0 - mx - mn) : d / (mx + mn);
    if (mx == c.r) h = (c.g - c.b) / d + (c.g < c.b ? 6.0 : 0.0);
    else if (mx == c.g) h = (c.b - c.r) / d + 2.0;
    else h = (c.r - c.g) / d + 4.0;
    h /= 6.0;
  }
  return vec3(h, s, l);
}

float hue2rgb(float p, float q, float t) {
  if (t < 0.0) t += 1.0;
  if (t > 1.0) t -= 1.0;
  if (t < 1.0/6.0) return p + (q - p) * 6.0 * t;
  if (t < 0.5) return q;
  if (t < 2.0/3.0) return p + (q - p) * (2.0/3.0 - t) * 6.0;
  return p;
}

vec3 hsl2rgb(vec3 hsl) {
  if (hsl.y == 0.0) return vec3(hsl.z);
  float q = hsl.z < 0.5 ? hsl.z * (1.0 + hsl.y) : hsl.z + hsl.y - hsl.z * hsl.y;
  float p = 2.0 * hsl.z - q;
  return vec3(
    hue2rgb(p, q, hsl.x + 1.0/3.0),
    hue2rgb(p, q, hsl.x),
    hue2rgb(p, q, hsl.x - 1.0/3.0)
  );
}

void main() {
  vec4 color = texture(u_image, v_texCoord);
  vec3 hsl = rgb2hsl(color.rgb);

  // Hue rotation
  hsl.x = mod(hsl.x + u_hueShift, 1.0);

  // Saturation
  hsl.y = clamp(hsl.y * (1.0 + u_saturation), 0.0, 1.0);

  // Lightness
  hsl.z = clamp(hsl.z + u_lightness, 0.0, 1.0);

  outColor = vec4(hsl2rgb(hsl), color.a);
}
`;

const FS_COLOR_BALANCE = `#version 300 es
precision highp float;
in vec2 v_texCoord;
uniform sampler2D u_image;
uniform vec3 u_shadows;
uniform vec3 u_midtones;
uniform vec3 u_highlights;
out vec4 outColor;

void main() {
  vec4 color = texture(u_image, v_texCoord);
  vec3 rgb = color.rgb;

  float L = dot(rgb, vec3(0.299, 0.587, 0.114));
  float sW = (1.0 - L) * (1.0 - L);
  float hW = L * L;
  float mW = 4.0 * L * (1.0 - L);

  rgb += u_shadows * sW + u_midtones * mW + u_highlights * hW;

  outColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`;

const FS_HIGHLIGHTS_SHADOWS = `#version 300 es
precision highp float;
in vec2 v_texCoord;
uniform sampler2D u_image;
uniform float u_highlights;
uniform float u_shadows;
out vec4 outColor;

void main() {
  vec4 color = texture(u_image, v_texCoord);
  vec3 rgb = color.rgb;

  float L = dot(rgb, vec3(0.299, 0.587, 0.114));
  float shadowW = (1.0 - L) * (1.0 - L);
  float highlightW = L * L;

  float shift = u_shadows * shadowW * 0.314 - u_highlights * highlightW * 0.314;
  rgb += shift;

  outColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`;

const FS_VIGNETTE = `#version 300 es
precision highp float;
in vec2 v_texCoord;
uniform sampler2D u_image;
uniform float u_amount;
uniform float u_radius;
uniform float u_softness;
out vec4 outColor;

void main() {
  vec4 color = texture(u_image, v_texCoord);
  vec3 rgb = color.rgb;

  vec2 center = vec2(0.5, 0.5);
  float dist = distance(v_texCoord, center) * 1.414; // Normalize to 0-1 range
  float edgeFalloff = max(0.01, 1.0 - u_radius);

  if (dist > u_radius) {
    float t = min(1.0, (dist - u_radius) / edgeFalloff);
    float falloff = 0.5 - 0.5 * cos(t * 3.14159 * (1.0 - u_softness * 0.5));
    float factor = max(0.0, 1.0 + u_amount * falloff);
    rgb *= factor;
  }

  outColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`;

// ─── Types ────────────────────────────────────────────────────────────────────

type ShaderType =
  | 'exposure'
  | 'levels'
  | 'curves'
  | 'hsl'
  | 'color-balance'
  | 'highlights-shadows'
  | 'vignette';

interface PingPongBuffers {
  framebuffers: [WebGLFramebuffer, WebGLFramebuffer];
  textures: [WebGLTexture, WebGLTexture];
  current: 0 | 1;
}

// ─── WebGL Context Manager ───────────────────────────────────────────────────

export class WebGLContextManager {
  private gl: WebGL2RenderingContext | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private programs = new Map<ShaderType, WebGLProgram>();
  private quadVAO: WebGLVertexArrayObject | null = null;
  private maxTextureSize = 4096;
  private contextLost = false;

  constructor() {}

  /**
   * Initialize WebGL2 context and compile all shader programs.
   */
  public initialize(canvas: HTMLCanvasElement): boolean {
    this.canvas = canvas;

    // Handle context loss/restore events
    canvas.addEventListener('webglcontextlost', this.handleContextLost);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored);

    const gl = canvas.getContext('webgl2', {
      premultipliedAlpha: false,
      alpha: true,
      antialias: false,
      stencil: false,
      preserveDrawingBuffer: true,
    });

    if (!gl) {
      console.warn('[WebGL Manager] WebGL2 not supported. CPU fallback active.');
      return false;
    }

    this.gl = gl;
    this.maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    console.log(`[WebGL Manager] WebGL2 initialized. Max texture: ${this.maxTextureSize}px`);

    this.setupQuadVAO();
    this.compileAllShaders();
    return true;
  }

  public get isAvailable(): boolean {
    return this.gl !== null && !this.contextLost;
  }

  // ─── Context Loss Handling ──────────────────────────────────────────────

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.contextLost = true;
    console.warn('[WebGL Manager] Context lost. GPU adjustments paused.');
  };

  private handleContextRestored = (): void => {
    console.log('[WebGL Manager] Context restored. Recompiling shaders...');
    this.contextLost = false;
    this.setupQuadVAO();
    this.compileAllShaders();
  };

  // ─── Quad Setup ─────────────────────────────────────────────────────────

  private setupQuadVAO(): void {
    const gl = this.gl;
    if (!gl) return;

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,  1, -1,  -1, 1,
      -1,  1,  1, -1,   1, 1,
    ]), gl.STATIC_DRAW);

    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    gl.bindVertexArray(null);
    this.quadVAO = vao;
  }

  // ─── Shader Compilation ─────────────────────────────────────────────────

  private compileShader(source: string, type: number): WebGLShader {
    const gl = this.gl!;
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Shader compile error: ${info}`);
    }
    return shader;
  }

  private linkProgram(vsSource: string, fsSource: string): WebGLProgram {
    const gl = this.gl!;
    const vs = this.compileShader(vsSource, gl.VERTEX_SHADER);
    const fs = this.compileShader(fsSource, gl.FRAGMENT_SHADER);

    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);

    // Bind position attribute to location 0 to match VAO
    gl.bindAttribLocation(program, 0, 'a_position');
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`Program link error: ${gl.getProgramInfoLog(program)}`);
    }

    // Cleanup individual shaders (now embedded in program)
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    return program;
  }

  private compileAllShaders(): void {
    if (!this.gl) return;
    this.programs.clear();

    const shaderMap: [ShaderType, string][] = [
      ['exposure', FS_EXPOSURE],
      ['levels', FS_LEVELS],
      ['curves', FS_CURVES],
      ['hsl', FS_HSL],
      ['color-balance', FS_COLOR_BALANCE],
      ['highlights-shadows', FS_HIGHLIGHTS_SHADOWS],
      ['vignette', FS_VIGNETTE],
    ];

    for (const [name, fsSource] of shaderMap) {
      try {
        const program = this.linkProgram(VERTEX_SHADER, fsSource);
        this.programs.set(name, program);
      } catch (e) {
        console.error(`[WebGL Manager] Failed compiling '${name}' shader:`, e);
      }
    }

    console.log(`[WebGL Manager] Compiled ${this.programs.size} shader programs.`);
  }

  // ─── Texture Management ─────────────────────────────────────────────────

  /**
   * Upload ImageData to a GPU texture.
   */
  public imageDataToTexture(imageData: ImageData): WebGLTexture | null {
    if (!this.gl) return null;
    const gl = this.gl;

    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, imageData.width, imageData.height, 0,
      gl.RGBA, gl.UNSIGNED_BYTE, imageData.data);

    return texture;
  }

  /**
   * Create a 1D LUT texture from a 256-entry Uint8Array.
   */
  private createLutTexture(lut: Uint8Array): WebGLTexture {
    const gl = this.gl!;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    // Create 256x1 R8 texture (normalized 0-1 lookup)
    const data = new Uint8Array(256);
    for (let i = 0; i < 256; i++) data[i] = lut[i];
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 1, 0, gl.RED, gl.UNSIGNED_BYTE, data);

    return tex;
  }

  // ─── Ping-Pong Framebuffer System ──────────────────────────────────────

  private createPingPongBuffers(width: number, height: number): PingPongBuffers {
    const gl = this.gl!;
    const framebuffers: [WebGLFramebuffer, WebGLFramebuffer] = [
      gl.createFramebuffer()!,
      gl.createFramebuffer()!,
    ];
    const textures: [WebGLTexture, WebGLTexture] = [
      gl.createTexture()!,
      gl.createTexture()!,
    ];

    for (let i = 0; i < 2; i++) {
      gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0,
        gl.RGBA, gl.UNSIGNED_BYTE, null);

      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffers[i]);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, textures[i], 0);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { framebuffers, textures, current: 0 };
  }

  private destroyPingPongBuffers(ppb: PingPongBuffers): void {
    const gl = this.gl;
    if (!gl) return;
    gl.deleteFramebuffer(ppb.framebuffers[0]);
    gl.deleteFramebuffer(ppb.framebuffers[1]);
    gl.deleteTexture(ppb.textures[0]);
    gl.deleteTexture(ppb.textures[1]);
  }

  // ─── Multi-Pass GPU Adjustment Chain ────────────────────────────────────

  /**
   * Apply a full adjustment chain on the GPU using ping-pong framebuffers.
   * Returns the processed ImageData or null if GPU is unavailable.
   */
  public applyAdjustmentChain(
    inputImageData: ImageData,
    params: AdjustmentParams
  ): ImageData | null {
    if (!this.gl || this.contextLost || !this.canvas) return null;
    const gl = this.gl;
    const w = inputImageData.width;
    const h = inputImageData.height;

    // Check texture size limits
    if (w > this.maxTextureSize || h > this.maxTextureSize) {
      console.warn(`[WebGL Manager] Image ${w}x${h} exceeds max texture ${this.maxTextureSize}. Using CPU.`);
      return null;
    }

    // Resize offscreen canvas
    this.canvas.width = w;
    this.canvas.height = h;
    gl.viewport(0, 0, w, h);

    // Upload source texture
    const sourceTex = this.imageDataToTexture(inputImageData);
    if (!sourceTex) return null;

    // Create ping-pong framebuffers
    const ppb = this.createPingPongBuffers(w, h);

    // Copy source texture into ppb.textures[0] (initial read buffer)
    gl.bindFramebuffer(gl.FRAMEBUFFER, ppb.framebuffers[0]);
    gl.bindVertexArray(this.quadVAO);

    // Use a simple passthrough to copy source into FBO 0
    const expProg = this.programs.get('exposure');
    if (expProg) {
      gl.useProgram(expProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sourceTex);
      gl.uniform1i(gl.getUniformLocation(expProg, 'u_image'), 0);
      gl.uniform1f(gl.getUniformLocation(expProg, 'u_exposure'), 1.0);
      gl.uniform1f(gl.getUniformLocation(expProg, 'u_contrast'), 1.0);
      gl.uniform1f(gl.getUniformLocation(expProg, 'u_saturation'), 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    let readIdx: 0 | 1 = 0;
    let writeIdx: 0 | 1 = 1;

    const swap = () => {
      const tmp = readIdx;
      readIdx = writeIdx;
      writeIdx = tmp as 0 | 1;
    };

    const drawPass = (program: WebGLProgram, setupUniforms: () => void) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, ppb.framebuffers[writeIdx]);
      gl.useProgram(program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, ppb.textures[readIdx]);
      gl.uniform1i(gl.getUniformLocation(program, 'u_image'), 0);
      setupUniforms();
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      swap();
    };

    // ── Execute shader passes in photographic order ──

    // 1. Exposure / Contrast / Saturation
    const exp = params.exposure || 0;
    const con = params.contrast || 0;
    const sat = params.saturation || 0;
    if ((exp !== 0 || con !== 0 || sat !== 0) && this.programs.has('exposure')) {
      drawPass(this.programs.get('exposure')!, () => {
        const program = this.programs.get('exposure')!;
        gl.uniform1f(gl.getUniformLocation(program, 'u_exposure'), Math.pow(2, exp / 100));
        gl.uniform1f(gl.getUniformLocation(program, 'u_contrast'),
          (259 * (con / 100 * 255 + 255)) / (255 * (259 - con / 100 * 255)));
        gl.uniform1f(gl.getUniformLocation(program, 'u_saturation'), sat / 100);
      });
    }

    // 2. Highlights / Shadows
    if ((params.highlightsAmount || params.shadowsAmount) && this.programs.has('highlights-shadows')) {
      drawPass(this.programs.get('highlights-shadows')!, () => {
        const program = this.programs.get('highlights-shadows')!;
        gl.uniform1f(gl.getUniformLocation(program, 'u_highlights'), (params.highlightsAmount || 0) / 100);
        gl.uniform1f(gl.getUniformLocation(program, 'u_shadows'), (params.shadowsAmount || 0) / 100);
      });
    }

    // 3. Levels
    const inB = params.blackPoint, inW = params.whitePoint, gam = params.midtones;
    const outB = params.outputBlack, outW = params.outputWhite;
    if ((inB || inW || gam || outB || outW) && this.programs.has('levels')) {
      drawPass(this.programs.get('levels')!, () => {
        const program = this.programs.get('levels')!;
        gl.uniform1f(gl.getUniformLocation(program, 'u_inBlack'), (params.blackPoint || 0) / 255);
        gl.uniform1f(gl.getUniformLocation(program, 'u_inWhite'), (params.whitePoint || 255) / 255);
        gl.uniform1f(gl.getUniformLocation(program, 'u_gamma'), params.midtones || 1.0);
        gl.uniform1f(gl.getUniformLocation(program, 'u_outBlack'), (params.outputBlack || 0) / 255);
        gl.uniform1f(gl.getUniformLocation(program, 'u_outWhite'), (params.outputWhite || 255) / 255);
      });
    }

    // 4. Curves (with LUT textures)
    if ((params.curvesRGB || params.curvesR || params.curvesG || params.curvesB) && this.programs.has('curves')) {
      const curvesProgram = this.programs.get('curves')!;
      const lutTextures: WebGLTexture[] = [];

      drawPass(curvesProgram, () => {
        let texUnit = 1; // unit 0 is the input image

        const bindLut = (paramName: string, uniformName: string, hasUniform: string, points?: Array<{x:number,y:number}>) => {
          const has = !!points && points.length > 0;
          gl.uniform1i(gl.getUniformLocation(curvesProgram, hasUniform), has ? 1 : 0);
          if (has) {
            const lut = calculateSplineLUT(points!);
            const tex = this.createLutTexture(lut);
            lutTextures.push(tex);
            gl.activeTexture(gl.TEXTURE0 + texUnit);
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.uniform1i(gl.getUniformLocation(curvesProgram, uniformName), texUnit);
            texUnit++;
          }
        };

        bindLut('curvesRGB', 'u_lutRGB', 'u_hasRGB', params.curvesRGB);
        bindLut('curvesR', 'u_lutR', 'u_hasR', params.curvesR);
        bindLut('curvesG', 'u_lutG', 'u_hasG', params.curvesG);
        bindLut('curvesB', 'u_lutB', 'u_hasB', params.curvesB);
      });

      // Cleanup LUT textures
      lutTextures.forEach(t => gl.deleteTexture(t));
    }

    // 5. HSL
    if ((params.hueShift || params.hslSaturation || params.lightness) && this.programs.has('hsl')) {
      drawPass(this.programs.get('hsl')!, () => {
        const program = this.programs.get('hsl')!;
        gl.uniform1f(gl.getUniformLocation(program, 'u_hueShift'), (params.hueShift || 0) / 360);
        gl.uniform1f(gl.getUniformLocation(program, 'u_saturation'), (params.hslSaturation || 0) / 100);
        gl.uniform1f(gl.getUniformLocation(program, 'u_lightness'), (params.lightness || 0) / 100);
      });
    }

    // 6. Color Balance
    if (params.colorBalance && this.programs.has('color-balance')) {
      drawPass(this.programs.get('color-balance')!, () => {
        const program = this.programs.get('color-balance')!;
        const cb = params.colorBalance!;
        gl.uniform3f(gl.getUniformLocation(program, 'u_shadows'), cb.shadows[0]/255, cb.shadows[1]/255, cb.shadows[2]/255);
        gl.uniform3f(gl.getUniformLocation(program, 'u_midtones'), cb.midtones[0]/255, cb.midtones[1]/255, cb.midtones[2]/255);
        gl.uniform3f(gl.getUniformLocation(program, 'u_highlights'), cb.highlights[0]/255, cb.highlights[1]/255, cb.highlights[2]/255);
      });
    }

    // 7. Vignette
    if (params.vignetteAmount && this.programs.has('vignette')) {
      drawPass(this.programs.get('vignette')!, () => {
        const program = this.programs.get('vignette')!;
        gl.uniform1f(gl.getUniformLocation(program, 'u_amount'), (params.vignetteAmount || 0) / 100);
        gl.uniform1f(gl.getUniformLocation(program, 'u_radius'), (params.vignetteRadius ?? 50) / 100);
        gl.uniform1f(gl.getUniformLocation(program, 'u_softness'), (params.vignetteSoftness ?? 50) / 100);
      });
    }

    // ── Read back final result ──

    gl.bindFramebuffer(gl.FRAMEBUFFER, ppb.framebuffers[readIdx]);
    const resultPixels = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, resultPixels);

    // Cleanup
    gl.deleteTexture(sourceTex);
    this.destroyPingPongBuffers(ppb);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindVertexArray(null);

    return new ImageData(new Uint8ClampedArray(resultPixels.buffer), w, h);
  }

  // ─── Legacy single-filter method (backward compatible) ──────────────────

  public applyFilter(
    type: AdjustmentType,
    params: AdjustmentParams,
    inputTexture: WebGLTexture,
    width: number,
    height: number
  ): ImageData | null {
    // Delegate to the chain with single-type params
    return null; // Deprecated — use applyAdjustmentChain instead
  }

  // ─── Cleanup ────────────────────────────────────────────────────────────

  public deleteTexture(tex: WebGLTexture): void {
    if (this.gl) this.gl.deleteTexture(tex);
  }

  public dispose(): void {
    if (!this.gl) return;

    for (const prog of this.programs.values()) {
      this.gl.deleteProgram(prog);
    }
    this.programs.clear();

    if (this.quadVAO) {
      this.gl.deleteVertexArray(this.quadVAO);
      this.quadVAO = null;
    }

    // Remove event listeners
    if (this.canvas) {
      this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
      this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);
    }

    this.gl = null;
    this.canvas = null;
  }
}

export const glContextManager = new WebGLContextManager();
