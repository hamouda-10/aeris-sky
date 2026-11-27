import {
  buildSceneUrl,
  getHeightAtPosition,
  ImageTierWidth,
  SCENE_COUNT,
  SCENES,
  wrapSceneIndex,
} from '../data/scenes';

export interface DiveSnapshot {
  t: number;
  currentSceneIndex: number; // the picture filling most of the screen
  nextSceneIndex: number; // the picture shown in the "Next" card
  chapterId: number;
  heightMeters: number;
  speed: number;
  isPaused: boolean;
}

export interface DiveEngineCallbacks {
  onLoadProgress: (loaded: number, total: number) => void;
  onReady: () => void;
  onFrame: (snapshot: DiveSnapshot) => void;
  onFirstInteract: () => void;
  onWebGLUnsupported?: () => void;
}

interface TextureAsset {
  tex: WebGLTexture;
  width: ImageTierWidth;
  isPooled4096: boolean;
}

interface UploadJob {
  sceneIndex: number;
  width: ImageTierWidth;
  bitmap: ImageBitmap;
  tex: WebGLTexture;
  isPooled4096: boolean;
  stage: 'upload' | 'mip1' | 'mipRest';
  nextRow: number;
  mipBand: number;
  levels: number;
  cancelled: boolean;
}

interface SceneSlot {
  base512: TextureAsset | null;
  tier1024: TextureAsset | null;
  sharp: TextureAsset | null;
  active: TextureAsset | null;
  prev: TextureAsset | null;
  blendStart: number;
  pending1024: boolean;
  pendingSharp: AbortController | null;
  pendingSharpWidth: ImageTierWidth | null;
}

const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
void main() {
  gl_Position = vec4(POS[gl_VertexID], 0.0, 1.0);
}
`;

const DOWNSAMPLE_FRAG_SRC = `#version 300 es
precision highp float;
uniform sampler2D uSrc;
uniform vec2 uDstSize;
out vec4 outColor;
void main() {
  vec2 uv = gl_FragCoord.xy / uDstSize;
  vec2 d = 0.25 / uDstSize;
  vec4 c = texture(uSrc, uv + vec2(-d.x, -d.y))
         + texture(uSrc, uv + vec2( d.x, -d.y))
         + texture(uSrc, uv + vec2(-d.x,  d.y))
         + texture(uSrc, uv + vec2( d.x,  d.y));
  outColor = c * 0.25;
}
`;

const DIVE_FRAG_SRC = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uFrac;
uniform float uTime;
uniform float uMotionEnabled;

uniform sampler2D uTexA0;
uniform sampler2D uTexB0;
uniform float uSizeA0;
uniform float uSizeB0;
uniform float uBlend0;
uniform vec3 uWater0;

uniform sampler2D uTexA1;
uniform sampler2D uTexB1;
uniform float uSizeA1;
uniform float uSizeB1;
uniform float uBlend1;
uniform vec3 uWater1;

uniform sampler2D uTexA2;
uniform sampler2D uTexB2;
uniform float uSizeA2;
uniform float uSizeB2;
uniform float uBlend2;
uniform vec3 uWater2;

out vec4 outColor;

vec3 sampleAdaptive(sampler2D tex, vec2 uv, float texSize, float screenSize) {
  float lod = max(0.0, log2(texSize / max(screenSize, 1.0)) - 0.5);
  vec3 c = textureLod(tex, uv, lod).rgb;

  float screenPxPerTexel = screenSize / max(texSize, 1.0);
  if (screenPxPerTexel > 0.7) {
    float strength = clamp((screenPxPerTexel - 0.7) / 1.3, 0.0, 1.0) * 1.4;
    float px = 1.0 / texSize;
    vec3 n1 = textureLod(tex, uv + vec2( px, 0.0), 0.0).rgb;
    vec3 n2 = textureLod(tex, uv + vec2(-px, 0.0), 0.0).rgb;
    vec3 n3 = textureLod(tex, uv + vec2(0.0,  px), 0.0).rgb;
    vec3 n4 = textureLod(tex, uv + vec2(0.0, -px), 0.0).rgb;
    vec3 avg = 0.25 * (n1 + n2 + n3 + n4);
    vec3 lo = min(c, min(min(n1, n2), min(n3, n4)));
    vec3 hi = max(c, max(max(n1, n2), max(n3, n4)));
    c = clamp(c + (c - avg) * strength, lo, hi);
  }
  return c;
}

vec3 sampleLayer(
  sampler2D texA,
  sampler2D texB,
  float sizeA,
  float sizeB,
  float blend,
  vec3 water,
  vec2 uv,
  float screenSize
) {
  vec2 sampleUv = uv;
  float glint = 0.0;

  if (uMotionEnabled > 0.5 && water.x > 0.0 && uv.y > water.x) {
    float topEdge = water.x;
    float halfW = water.y;
    float widen = water.z;
    float depthT = clamp((uv.y - topEdge) / max(1.0 - topEdge, 0.001), 0.0, 1.0);
    float topMask = smoothstep(topEdge, topEdge + 0.028, uv.y);
    float curHalfW = halfW + widen * depthT;
    float xMask = 1.0 - smoothstep(curHalfW - 0.045, curHalfW, abs(uv.x - 0.5));

    // Die away toward both outer and inner ring edges so joins remain exact
    float outerDist = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
    float outerFade = smoothstep(0.018, 0.075, outerDist);
    float innerBox = max(abs(uv.x - 0.5), abs(uv.y - 0.5));
    float innerFade = smoothstep(0.255, 0.315, innerBox);

    float mask = topMask * xMask * outerFade * innerFade;
    if (mask > 0.001) {
      float perspY = uv.y / (0.14 + depthT * 0.86);
      float w1 = sin(perspY * 95.0 + uv.x * 16.0 - uTime * 1.15);
      float w2 = sin(perspY * 168.0 - uv.x * 23.0 + uTime * 0.82);
      float w3 = sin(perspY * 260.0 + uv.x * 31.0 - uTime * 1.48);
      float wave = (w1 * 0.52 + w2 * 0.32 + w3 * 0.16);

      float pxUnit = 1.0 / max(screenSize, 1.0);
      sampleUv.x += wave * pxUnit * 0.82 * mask * (0.45 + 0.55 * depthT);
      sampleUv.y += w2 * pxUnit * 0.28 * mask * (0.35 + 0.65 * depthT);
      glint = max(0.0, wave) * max(0.0, w3) * mask * 0.028;
    }
  }

  vec3 colA = sampleAdaptive(texA, sampleUv, sizeA, screenSize);
  vec3 col = colA;
  if (blend < 0.999) {
    vec3 colB = sampleAdaptive(texB, sampleUv, sizeB, screenSize);
    col = mix(colB, colA, blend);
  }
  col += vec3(1.0, 0.86, 0.64) * glint;
  return col;
}

void main() {
  float side = max(uRes.x, uRes.y);
  vec2 q = vec2(
    (gl_FragCoord.x - 0.5 * uRes.x) / side,
    (0.5 * uRes.y - gl_FragCoord.y) / side
  );

  float s0 = exp2(uFrac);
  float s1 = s0 * 0.5;
  float s2 = s0 * 0.25;

  vec2 uv2 = q / s2 + 0.5;
  float d2 = min(min(uv2.x, 1.0 - uv2.x), min(uv2.y, 1.0 - uv2.y));
  float a2 = smoothstep(0.0, 0.03, d2);

  if (a2 >= 0.999) {
    vec3 c2 = sampleLayer(uTexA2, uTexB2, uSizeA2, uSizeB2, uBlend2, uWater2, uv2, side * s2);
    outColor = vec4(c2, 1.0);
    return;
  }

  vec2 uv1 = q / s1 + 0.5;
  float d1 = min(min(uv1.x, 1.0 - uv1.x), min(uv1.y, 1.0 - uv1.y));
  float feather1 = 0.03 * (1.0 - smoothstep(0.72, 1.0, uFrac));
  float a1 = feather1 < 0.0001
    ? step(0.0, d1)
    : smoothstep(0.0, feather1, d1);

  if (a2 > 0.001) {
    vec3 c2 = sampleLayer(uTexA2, uTexB2, uSizeA2, uSizeB2, uBlend2, uWater2, uv2, side * s2);
    vec3 c1 = sampleLayer(uTexA1, uTexB1, uSizeA1, uSizeB1, uBlend1, uWater1, uv1, side * s1);
    outColor = vec4(mix(c1, c2, a2), 1.0);
    return;
  }

  if (a1 >= 0.999) {
    vec3 c1 = sampleLayer(uTexA1, uTexB1, uSizeA1, uSizeB1, uBlend1, uWater1, uv1, side * s1);
    outColor = vec4(c1, 1.0);
    return;
  }

  vec2 uv0 = q / s0 + 0.5;
  if (a1 > 0.001) {
    vec3 c1 = sampleLayer(uTexA1, uTexB1, uSizeA1, uSizeB1, uBlend1, uWater1, uv1, side * s1);
    vec3 c0 = sampleLayer(uTexA0, uTexB0, uSizeA0, uSizeB0, uBlend0, uWater0, uv0, side * s0);
    outColor = vec4(mix(c0, c1, a1), 1.0);
    return;
  }

  vec3 c0 = sampleLayer(uTexA0, uTexB0, uSizeA0, uSizeB0, uBlend0, uWater0, uv0, side * s0);
  outColor = vec4(c0, 1.0);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Failed to create shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || 'Unknown shader compile error';
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Failed to create program');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) || 'Unknown program link error';
    gl.deleteProgram(prog);
    throw new Error(log);
  }
  return prog;
}

function ringSignedDistance(fromIndex: number, toIndex: number): number {
  let diff = wrapSceneIndex(toIndex) - wrapSceneIndex(fromIndex);
  if (diff > SCENE_COUNT / 2) diff -= SCENE_COUNT;
  if (diff < -SCENE_COUNT / 2) diff += SCENE_COUNT;
  return diff;
}

function isPhoneDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  return coarse && Math.min(window.innerWidth, window.innerHeight) < 640;
}

async function fetchImageBitmap(url: string, signal?: AbortSignal): Promise<ImageBitmap> {
  const res = await fetch(url, { mode: 'cors', signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const blob = await res.blob();
  return await createImageBitmap(blob);
}

export class WebGLDiveEngine {
  private canvas: HTMLCanvasElement;
  private callbacks: DiveEngineCallbacks;
  private gl: WebGL2RenderingContext | null = null;
  private diveProgram: WebGLProgram | null = null;
  private downsampleProgram: WebGLProgram | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private fbo: WebGLFramebuffer | null = null;
  private fallbackTex: WebGLTexture | null = null;

  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private dsUniforms: { src: WebGLUniformLocation | null; dstSize: WebGLUniformLocation | null } = {
    src: null,
    dstSize: null,
  };

  private slots: SceneSlot[] = [];
  private pool4096: WebGLTexture[] = [];
  private uploadQueue: UploadJob[] = [];
  private stripCanvas2048: HTMLCanvasElement;
  private stripCtx2048: CanvasRenderingContext2D | null;
  private stripCanvas4096: HTMLCanvasElement;
  private stripCtx4096: CanvasRenderingContext2D | null;

  private destroyed = false;
  private contextLost = false;
  private ready = false;
  private rafId = 0;
  private lastFrameTime = 0;
  private smoothedDt = 1 / 60;
  private startTime = 0;

  // Physics state (Section 3)
  private t = 4.1;
  private speed = 0.085;
  private driftDir = 1;
  private isPaused = false;
  private reducedMotion = false;
  private hasInteracted = false;
  private inputLocked = false;
  private glideTargetT: number | null = null;

  // Streaming state
  private active1024Downloads = 0;
  private activeSharpDownloads = 0;
  private lastManageTime = 0;
  private sharpTargetWidth: ImageTierWidth = 2048;

  // Pointer drag state
  private isDragging = false;
  private lastPointerY = 0;
  private activePointerId: number | null = null;

  private resizeObserver: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement, callbacks: DiveEngineCallbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.speed = this.reducedMotion ? 0 : 0.085;

    this.stripCanvas2048 = document.createElement('canvas');
    this.stripCanvas2048.width = 2048;
    this.stripCanvas2048.height = 256;
    this.stripCtx2048 = this.stripCanvas2048.getContext('2d', { willReadFrequently: false });

    this.stripCanvas4096 = document.createElement('canvas');
    this.stripCanvas4096.width = 4096;
    this.stripCanvas4096.height = 128;
    this.stripCtx4096 = this.stripCanvas4096.getContext('2d', { willReadFrequently: false });

    for (let i = 0; i < SCENE_COUNT; i++) {
      this.slots.push({
        base512: null,
        tier1024: null,
        sharp: null,
        active: null,
        prev: null,
        blendStart: 0,
        pending1024: false,
        pendingSharp: null,
        pendingSharpWidth: null,
      });
    }

    this.init();
  }

  private init(): void {
    const gl = this.canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      this.callbacks.onWebGLUnsupported?.();
      this.callbacks.onLoadProgress(SCENE_COUNT, SCENE_COUNT);
      this.callbacks.onReady();
      return;
    }

    this.gl = gl;
    this.setupGLResources();
    this.updateCanvasSize();
    this.bindEvents();
    this.preloadBase512AndPool();

    this.startTime = performance.now();
    this.lastFrameTime = this.startTime;
    this.rafId = requestAnimationFrame(this.tick);
  }

  private setupGLResources(): void {
    const gl = this.gl;
    if (!gl) return;

    this.diveProgram = createProgram(gl, VERT_SRC, DIVE_FRAG_SRC);
    this.downsampleProgram = createProgram(gl, VERT_SRC, DOWNSAMPLE_FRAG_SRC);
    this.vao = gl.createVertexArray();
    this.fbo = gl.createFramebuffer();

    // 1x1 dark navy fallback texture (#0d1420)
    const fbTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, fbTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 1, 1);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      1,
      1,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([13, 20, 32, 255]),
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    this.fallbackTex = fbTex;

    const uNames = [
      'uRes',
      'uFrac',
      'uTime',
      'uMotionEnabled',
      'uTexA0',
      'uTexB0',
      'uSizeA0',
      'uSizeB0',
      'uBlend0',
      'uWater0',
      'uTexA1',
      'uTexB1',
      'uSizeA1',
      'uSizeB1',
      'uBlend1',
      'uWater1',
      'uTexA2',
      'uTexB2',
      'uSizeA2',
      'uSizeB2',
      'uBlend2',
      'uWater2',
    ];
    for (const name of uNames) {
      this.uniforms[name] = gl.getUniformLocation(this.diveProgram, name);
    }

    this.dsUniforms = {
      src: gl.getUniformLocation(this.downsampleProgram, 'uSrc'),
      dstSize: gl.getUniformLocation(this.downsampleProgram, 'uDstSize'),
    };
  }

  private computeSharpTierWidth(canvasPixelWidth: number): ImageTierWidth {
    const maxTexSize = this.gl ? this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE) : 4096;
    if (canvasPixelWidth > 1100 && !isPhoneDevice() && maxTexSize >= 4096) {
      return 4096;
    }
    if (canvasPixelWidth > 560 && maxTexSize >= 2048) {
      return 2048;
    }
    return 1024;
  }

  private updateCanvasSize = (): void => {
    const cssW = Math.max(1, window.innerWidth);
    const cssH = Math.max(1, window.innerHeight);

    // Cap DPR at 2 and lower in 0.25 steps while canvas exceeds 9.5 million pixels
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    while (dpr > 0.5 && cssW * dpr * cssH * dpr > 9_500_000) {
      dpr = Math.max(0.5, dpr - 0.25);
    }

    const pxW = Math.round(cssW * dpr);
    const pxH = Math.round(cssH * dpr);
    if (this.canvas.width !== pxW || this.canvas.height !== pxH) {
      this.canvas.width = pxW;
      this.canvas.height = pxH;
    }

    this.sharpTargetWidth = this.computeSharpTierWidth(pxW);
  };

  private preallocate4096Pool(): void {
    const gl = this.gl;
    if (!gl || this.sharpTargetWidth !== 4096 || this.pool4096.length >= 5) return;

    const levels = Math.floor(Math.log2(4096)) + 1; // 13
    while (this.pool4096.length < 5) {
      const tex = gl.createTexture();
      if (!tex) break;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, 4096, 4096);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.pool4096.push(tex);
    }
  }

  private createImmediateTexture(bitmap: ImageBitmap, width: ImageTierWidth): TextureAsset | null {
    const gl = this.gl;
    if (!gl || this.contextLost) return null;

    const tex = gl.createTexture();
    if (!tex) return null;
    const levels = Math.floor(Math.log2(width)) + 1;

    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, width, width);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, width, width, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    return { tex, width, isPooled4096: false };
  }

  private async preloadBase512AndPool(): Promise<void> {
    // Pre-allocate 5 reusable 4096px textures while loader is up
    this.preallocate4096Pool();

    // Load starting neighborhood first so initial view is instant
    const startIdx = Math.floor(this.t);
    const ordered: number[] = [];
    const seen = new Set<number>();
    for (let d = 0; d < SCENE_COUNT; d++) {
      const ahead = wrapSceneIndex(startIdx + d);
      if (!seen.has(ahead)) {
        seen.add(ahead);
        ordered.push(ahead);
      }
      const behind = wrapSceneIndex(startIdx - d);
      if (!seen.has(behind)) {
        seen.add(behind);
        ordered.push(behind);
      }
    }

    let loaded = 0;
    const concurrency = 6;
    let cursor = 0;

    const worker = async () => {
      while (!this.destroyed && cursor < ordered.length) {
        const idx = ordered[cursor++];
        const url = buildSceneUrl(idx, 512);
        try {
          const bmp = await fetchImageBitmap(url);
          if (this.destroyed) {
            bmp.close();
            return;
          }
          const asset = this.createImmediateTexture(bmp, 512);
          bmp.close();
          if (asset) {
            const slot = this.slots[idx];
            slot.base512 = asset;
            if (!slot.active) {
              slot.active = asset;
              slot.prev = asset;
              slot.blendStart = 0;
            }
          }
        } catch {
          // Non-fatal: fallback texture prevents crash if a single image transiently fails
        } finally {
          loaded++;
          if (!this.destroyed) {
            this.callbacks.onLoadProgress(loaded, SCENE_COUNT);
          }
        }
      }
    };

    const workers = Array.from({ length: concurrency }, () => worker());
    await Promise.all(workers);

    if (!this.destroyed) {
      this.ready = true;
      this.callbacks.onReady();
    }
  }

  private promoteAsset(slot: SceneSlot, asset: TextureAsset, now: number): void {
    if (slot.active && slot.active.width >= asset.width) {
      return;
    }
    slot.prev = slot.active ?? asset;
    slot.active = asset;
    slot.blendStart = now;
  }

  private releaseTextureAsset(asset: TextureAsset | null): void {
    if (!asset || !this.gl) return;
    if (asset.isPooled4096) {
      if (!this.pool4096.includes(asset.tex)) {
        this.pool4096.push(asset.tex);
      }
    } else {
      this.gl.deleteTexture(asset.tex);
    }
  }

  private syncActiveTier(slot: SceneSlot): void {
    const best = slot.sharp ?? slot.tier1024 ?? slot.base512;
    if (slot.active !== best) {
      slot.active = best;
      slot.prev = best;
      slot.blendStart = 0;
    } else if (slot.prev && slot.prev !== slot.active && slot.prev !== slot.base512 && slot.prev !== slot.tier1024 && slot.prev !== slot.sharp) {
      slot.prev = slot.active;
      slot.blendStart = 0;
    }
  }

  private scheduleDownloads(now: number): void {
    if (!this.ready || this.destroyed || this.contextLost) return;
    if (now - this.lastManageTime < 140) return;
    this.lastManageTime = now;

    const k = wrapSceneIndex(Math.floor(this.t));
    const dir = this.speed < -0.02 ? -1 : this.speed > 0.02 ? 1 : this.driftDir;

    // 1. Release distant 1024 (>13 away) and distant sharp (>3 away, or >6 for 2048)
    const sharpDropDist = this.sharpTargetWidth === 2048 ? 6 : 3;

    for (let i = 0; i < SCENE_COUNT; i++) {
      const slot = this.slots[i];
      const signed = ringSignedDistance(k, i);
      const absDist = Math.abs(signed);

      // Abort in-flight sharp download if > 4 pictures behind direction of travel
      if (slot.pendingSharp) {
        const behindDist = -signed * dir;
        if (behindDist > 4 || absDist > 6) {
          slot.pendingSharp.abort();
          slot.pendingSharp = null;
          slot.pendingSharpWidth = null;
        }
      }

      if (slot.sharp && absDist > sharpDropDist) {
        const toRelease = slot.sharp;
        slot.sharp = null;
        this.syncActiveTier(slot);
        this.releaseTextureAsset(toRelease);
      }

      if (slot.tier1024 && absDist > 13) {
        const toRelease = slot.tier1024;
        slot.tier1024 = null;
        this.syncActiveTier(slot);
        this.releaseTextureAsset(toRelease);
      }
    }

    // Cancel queued upload jobs that have moved out of range
    for (const job of this.uploadQueue) {
      if (job.cancelled) continue;
      const absDist = Math.abs(ringSignedDistance(k, job.sceneIndex));
      if (absDist > sharpDropDist + 1) {
        job.cancelled = true;
      }
    }

    // 2. Load 1024 px: up to 9 ahead and 5 behind, 1 at a time, nearest first
    if (this.active1024Downloads === 0) {
      const candidates1024: Array<{ idx: number; priority: number }> = [];
      for (let step = 0; step <= 9; step++) {
        const idx = wrapSceneIndex(k + step * dir);
        const slot = this.slots[idx];
        if (!slot.tier1024 && !slot.pending1024) {
          candidates1024.push({ idx, priority: step });
        }
      }
      for (let step = 1; step <= 5; step++) {
        const idx = wrapSceneIndex(k - step * dir);
        const slot = this.slots[idx];
        if (!slot.tier1024 && !slot.pending1024) {
          candidates1024.push({ idx, priority: step + 0.5 });
        }
      }
      candidates1024.sort((a, b) => a.priority - b.priority);
      if (candidates1024.length > 0) {
        this.start1024Download(candidates1024[0].idx);
      }
    }

    // 3. Load sharp tier (2048 or 4096): current, next 3 in travel dir, 1 behind
    // Pause starting new sharp downloads while moving faster than 1.4 pictures/sec
    if (
      this.sharpTargetWidth > 1024 &&
      Math.abs(this.speed) <= 1.4 &&
      this.activeSharpDownloads < 3
    ) {
      const sharpTargets = [
        k,
        wrapSceneIndex(k + dir),
        wrapSceneIndex(k + 2 * dir),
        wrapSceneIndex(k + 3 * dir),
        wrapSceneIndex(k - dir),
      ];

      for (const idx of sharpTargets) {
        if (this.activeSharpDownloads >= 3) break;
        const slot = this.slots[idx];
        const hasUploadQueued = this.uploadQueue.some(
          (j) => !j.cancelled && j.sceneIndex === idx && j.width === this.sharpTargetWidth,
        );
        if (
          !hasUploadQueued &&
          !slot.pendingSharp &&
          (!slot.sharp || slot.sharp.width < this.sharpTargetWidth)
        ) {
          // For 4096, only start if we have a pooled texture available or fewer than 5 allocated
          if (this.sharpTargetWidth === 4096 && this.pool4096.length === 0) {
            continue;
          }
          this.startSharpDownload(idx, this.sharpTargetWidth);
        }
      }
    }
  }

  private start1024Download(sceneIndex: number): void {
    const slot = this.slots[sceneIndex];
    slot.pending1024 = true;
    this.active1024Downloads++;

    fetchImageBitmap(buildSceneUrl(sceneIndex, 1024))
      .then((bmp) => {
        if (this.destroyed || this.contextLost) {
          bmp.close();
          return;
        }
        const asset = this.createImmediateTexture(bmp, 1024);
        bmp.close();
        if (asset) {
          slot.tier1024 = asset;
          this.promoteAsset(slot, asset, performance.now());
        }
      })
      .catch(() => {
        // Ignore transient network errors
      })
      .finally(() => {
        slot.pending1024 = false;
        this.active1024Downloads = Math.max(0, this.active1024Downloads - 1);
      });
  }

  private startSharpDownload(sceneIndex: number, width: ImageTierWidth): void {
    const slot = this.slots[sceneIndex];
    const controller = new AbortController();
    slot.pendingSharp = controller;
    slot.pendingSharpWidth = width;
    this.activeSharpDownloads++;

    fetchImageBitmap(buildSceneUrl(sceneIndex, width), controller.signal)
      .then((bmp) => {
        if (this.destroyed || this.contextLost || controller.signal.aborted) {
          bmp.close();
          return;
        }
        this.enqueueProgressiveUpload(sceneIndex, width, bmp);
      })
      .catch(() => {
        // Aborted or network error
      })
      .finally(() => {
        if (slot.pendingSharp === controller) {
          slot.pendingSharp = null;
          slot.pendingSharpWidth = null;
        }
        this.activeSharpDownloads = Math.max(0, this.activeSharpDownloads - 1);
      });
  }

  private enqueueProgressiveUpload(
    sceneIndex: number,
    width: ImageTierWidth,
    bitmap: ImageBitmap,
  ): void {
    const gl = this.gl;
    if (!gl || this.contextLost) {
      bitmap.close();
      return;
    }

    let tex: WebGLTexture | null = null;
    let isPooled4096 = false;
    const levels = Math.floor(Math.log2(width)) + 1;

    if (width === 4096) {
      tex = this.pool4096.pop() ?? null;
      if (!tex) {
        // All 5 pooled textures currently busy; gracefully drop
        bitmap.close();
        return;
      }
      isPooled4096 = true;
    } else {
      tex = gl.createTexture();
      if (!tex) {
        bitmap.close();
        return;
      }
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, width, width);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    this.uploadQueue.push({
      sceneIndex,
      width,
      bitmap,
      tex,
      isPooled4096,
      stage: 'upload',
      nextRow: 0,
      mipBand: 0,
      levels,
      cancelled: false,
    });
  }

  private processOneUploadStep(now: number): void {
    const gl = this.gl;
    if (!gl || this.contextLost || this.uploadQueue.length === 0) return;

    // Clean cancelled jobs at head
    while (this.uploadQueue.length > 0 && this.uploadQueue[0].cancelled) {
      const dead = this.uploadQueue.shift()!;
      dead.bitmap.close();
      this.releaseTextureAsset({
        tex: dead.tex,
        width: dead.width,
        isPooled4096: dead.isPooled4096,
      });
    }
    if (this.uploadQueue.length === 0) return;

    const job = this.uploadQueue[0];

    if (job.stage === 'upload') {
      const stripH = job.width === 4096 ? 128 : 256;
      // 2 strips per frame on ~60Hz screens, 1 strip per frame on ~120Hz screens
      const stripsThisFrame = this.smoothedDt > 0.012 ? 2 : 1;
      const stripCanvas = job.width === 4096 ? this.stripCanvas4096 : this.stripCanvas2048;
      const stripCtx = job.width === 4096 ? this.stripCtx4096 : this.stripCtx2048;

      if (!stripCtx) {
        job.cancelled = true;
        return;
      }

      gl.bindTexture(gl.TEXTURE_2D, job.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);

      for (let s = 0; s < stripsThisFrame && job.nextRow < job.width; s++) {
        const h = Math.min(stripH, job.width - job.nextRow);
        stripCtx.clearRect(0, 0, job.width, stripH);
        stripCtx.drawImage(job.bitmap, 0, job.nextRow, job.width, h, 0, 0, job.width, h);
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          0,
          job.nextRow,
          job.width,
          h,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          stripCanvas,
        );
        job.nextRow += h;
      }

      if (job.nextRow >= job.width) {
        job.bitmap.close();
        job.stage = 'mip1';
        job.mipBand = 0;
      }
      return;
    }

    if (job.stage === 'mip1') {
      // Build level-1 (half-size) mipmap in 4 horizontal bands across 4 frames
      const mipSize = job.width >> 1;
      const bandH = mipSize >> 2;
      const y0 = job.mipBand * bandH;

      this.renderMipLevel(job.tex, 1, mipSize, y0, bandH);
      job.mipBand++;
      if (job.mipBand >= 4) {
        job.stage = 'mipRest';
      }
      return;
    }

    if (job.stage === 'mipRest') {
      // Build remaining mip levels (level 2 down to 1x1) in one frame
      let mipSize = job.width >> 2;
      for (let lvl = 2; lvl < job.levels; lvl++) {
        this.renderMipLevel(job.tex, lvl, mipSize, 0, mipSize);
        mipSize = Math.max(1, mipSize >> 1);
      }

      // Restore full mip range on texture
      gl.bindTexture(gl.TEXTURE_2D, job.tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, 0);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, job.levels - 1);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      // Promote finished texture into scene slot
      this.uploadQueue.shift();
      const slot = this.slots[job.sceneIndex];
      const oldSharp = slot.sharp;
      const newAsset: TextureAsset = {
        tex: job.tex,
        width: job.width,
        isPooled4096: job.isPooled4096,
      };
      slot.sharp = newAsset;
      this.promoteAsset(slot, newAsset, now);
      if (oldSharp && oldSharp !== slot.prev) {
        this.releaseTextureAsset(oldSharp);
      }
    }
  }

  private renderMipLevel(
    tex: WebGLTexture,
    targetLevel: number,
    dstSize: number,
    scissorY: number,
    scissorH: number,
  ): void {
    const gl = this.gl;
    if (!gl || !this.fbo || !this.downsampleProgram || !this.vao) return;

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      tex,
      targetLevel,
    );

    gl.useProgram(this.downsampleProgram);
    gl.bindVertexArray(this.vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    // Strictly restrict sampling to parent level (targetLevel - 1) so no feedback loop exists
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, targetLevel - 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, targetLevel - 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    gl.uniform1i(this.dsUniforms.src, 0);
    gl.uniform2f(this.dsUniforms.dstSize, dstSize, dstSize);

    gl.viewport(0, 0, dstSize, dstSize);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, scissorY, dstSize, scissorH);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);

    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.updateCanvasSize);
    window.addEventListener('wheel', this.onWheel, { passive: false });
    window.addEventListener('keydown', this.onKeyDown);

    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);

    this.canvas.addEventListener('webglcontextlost', this.onContextLost, false);
    this.canvas.addEventListener('webglcontextrestored', this.onContextRestored, false);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(this.updateCanvasSize);
      this.resizeObserver.observe(this.canvas);
    }
  }

  private markInteracted(): void {
    if (!this.hasInteracted) {
      this.hasInteracted = true;
      this.callbacks.onFirstInteract();
    }
  }

  private pushVelocity(deltaSpeed: number): void {
    this.glideTargetT = null;
    if (Math.abs(deltaSpeed) > 0.015) {
      this.driftDir = deltaSpeed > 0 ? 1 : -1;
    }
    this.speed = Math.max(-3.2, Math.min(3.2, this.speed + deltaSpeed));
    this.markInteracted();
  }

  private onWheel = (e: WheelEvent): void => {
    if (this.inputLocked || !this.ready) return;
    e.preventDefault();
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 32;
    else if (e.deltaMode === 2) dy *= window.innerHeight;
    const clamped = Math.max(-240, Math.min(240, dy));
    this.pushVelocity(clamped * 0.0022);
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (this.inputLocked || !this.ready) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.isDragging = true;
    this.activePointerId = e.pointerId;
    this.lastPointerY = e.clientY;
    this.canvas.style.cursor = 'grabbing';
    this.glideTargetT = null;
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.isDragging || e.pointerId !== this.activePointerId) return;
    const dy = this.lastPointerY - e.clientY; // dragging upward => positive => dive inward
    this.lastPointerY = e.clientY;
    if (Math.abs(dy) > 0) {
      this.pushVelocity(dy * 0.008);
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.isDragging || e.pointerId !== this.activePointerId) return;
    this.isDragging = false;
    this.activePointerId = null;
    this.canvas.style.cursor = 'grab';
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.inputLocked || !this.ready) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.code === 'ArrowDown' || e.code === 'PageDown') {
      e.preventDefault();
      this.pushVelocity(0.9);
    } else if (e.code === 'ArrowUp' || e.code === 'PageUp') {
      e.preventDefault();
      this.pushVelocity(-0.9);
    } else if (e.code === 'Space') {
      e.preventDefault();
      this.isPaused = !this.isPaused;
      this.markInteracted();
    }
  };

  private onContextLost = (e: Event): void => {
    e.preventDefault();
    this.contextLost = true;
  };

  private onContextRestored = (): void => {
    this.contextLost = false;
    this.pool4096 = [];
    this.uploadQueue = [];
    for (const slot of this.slots) {
      slot.base512 = null;
      slot.tier1024 = null;
      slot.sharp = null;
      slot.active = null;
      slot.prev = null;
      slot.pending1024 = false;
      slot.pendingSharp?.abort();
      slot.pendingSharp = null;
    }
    this.setupGLResources();
    this.preloadBase512AndPool();
  };

  // Public API for React UI
  public pushNextCard(): void {
    this.pushVelocity(1.5);
  }

  public togglePause(): void {
    this.isPaused = !this.isPaused;
    this.markInteracted();
  }

  public setInputLocked(locked: boolean): void {
    this.inputLocked = locked;
    if (locked && this.isDragging) {
      this.isDragging = false;
      this.activePointerId = null;
      this.canvas.style.cursor = 'grab';
    }
  }

  public glideToScene(targetSceneIndex: number): void {
    const currentWrapped = ((this.t % SCENE_COUNT) + SCENE_COUNT) % SCENE_COUNT;
    const targetWrapped = wrapSceneIndex(targetSceneIndex) + 0.12;
    let delta = targetWrapped - currentWrapped;
    if (delta > SCENE_COUNT / 2) delta -= SCENE_COUNT;
    if (delta < -SCENE_COUNT / 2) delta += SCENE_COUNT;
    this.glideTargetT = this.t + delta;
    this.driftDir = delta >= 0 ? 1 : -1;
    this.isPaused = false;
    this.markInteracted();
  }

  private tick = (now: number): void => {
    if (this.destroyed) return;
    this.rafId = requestAnimationFrame(this.tick);

    const rawDt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    this.smoothedDt = this.smoothedDt * 0.9 + dt * 0.1;

    // Update physics
    if (this.ready) {
      if (this.glideTargetT !== null) {
        const diff = this.glideTargetT - this.t;
        if (Math.abs(diff) < 0.015) {
          this.t = this.glideTargetT;
          this.glideTargetT = null;
          this.speed = this.reducedMotion ? 0 : 0.085 * this.driftDir;
        } else {
          const desiredSpeed = Math.max(-3.0, Math.min(3.0, diff * 2.8));
          this.speed += (desiredSpeed - this.speed) * Math.min(1, dt * 8);
          this.t += this.speed * dt;
        }
      } else {
        const targetDrift =
          this.reducedMotion || this.isPaused ? 0 : 0.085 * this.driftDir;
        const rate = Math.abs(this.speed) > Math.abs(targetDrift) ? 1.6 : 0.8;
        this.speed = targetDrift + (this.speed - targetDrift) * Math.exp(-rate * dt);
        if (!this.isPaused || Math.abs(this.speed) > 0.002) {
          this.t += this.speed * dt;
        }
      }
    }

    // Progressive GPU work & tier management
    this.scheduleDownloads(now);
    this.processOneUploadStep(now);

    // Render single-pass WebGL 2 frame
    this.render(now);

    // Emit HUD snapshot
    const k = Math.floor(this.t);
    const f = this.t - k;
    // The picture filling most of the screen switches around f = 0.5
    const dominantIndex = wrapSceneIndex(f >= 0.5 ? k + 1 : k);
    const nextIndex = wrapSceneIndex(dominantIndex + 1);
    const chapterId = SCENES[dominantIndex].chapterId;
    const heightMeters = getHeightAtPosition(this.t);

    this.callbacks.onFrame({
      t: this.t,
      currentSceneIndex: dominantIndex,
      nextSceneIndex: nextIndex,
      chapterId,
      heightMeters,
      speed: this.speed,
      isPaused: this.isPaused,
    });
  };

  private bindLayerUniforms(
    layerIdx: 0 | 1 | 2,
    sceneIndex: number,
    now: number,
  ): void {
    const gl = this.gl!;
    const slot = this.slots[sceneIndex];
    const active = slot.active;
    const prev = slot.prev;

    const unitA = layerIdx * 2;
    const unitB = layerIdx * 2 + 1;

    gl.activeTexture(gl.TEXTURE0 + unitA);
    gl.bindTexture(gl.TEXTURE_2D, active?.tex ?? this.fallbackTex);

    let blend = 1.0;
    if (prev && active && prev !== active && slot.blendStart > 0) {
      blend = Math.min(1.0, (now - slot.blendStart) / 450);
      if (blend >= 1.0) {
        // Crossfade finished: clear stale prev reference
        const oldPrev = slot.prev;
        slot.prev = active;
        slot.blendStart = 0;
        if (
          oldPrev &&
          oldPrev !== slot.base512 &&
          oldPrev !== slot.tier1024 &&
          oldPrev !== slot.sharp
        ) {
          this.releaseTextureAsset(oldPrev);
        }
      }
    }

    gl.activeTexture(gl.TEXTURE0 + unitB);
    gl.bindTexture(gl.TEXTURE_2D, prev?.tex ?? active?.tex ?? this.fallbackTex);

    gl.uniform1i(this.uniforms[`uTexA${layerIdx}`], unitA);
    gl.uniform1i(this.uniforms[`uTexB${layerIdx}`], unitB);
    gl.uniform1f(this.uniforms[`uSizeA${layerIdx}`], active?.width ?? 1);
    gl.uniform1f(this.uniforms[`uSizeB${layerIdx}`], prev?.width ?? active?.width ?? 1);
    gl.uniform1f(this.uniforms[`uBlend${layerIdx}`], blend);

    const water = SCENES[sceneIndex].water;
    if (water) {
      gl.uniform3f(this.uniforms[`uWater${layerIdx}`], water.top, water.halfWidth, water.widening);
    } else {
      gl.uniform3f(this.uniforms[`uWater${layerIdx}`], -1.0, 0.0, 0.0);
    }
  }

  private render(now: number): void {
    const gl = this.gl;
    if (!gl || this.contextLost || !this.diveProgram || !this.vao) return;

    const k = Math.floor(this.t);
    const f = this.t - k;
    const idx0 = wrapSceneIndex(k);
    const idx1 = wrapSceneIndex(k + 1);
    const idx2 = wrapSceneIndex(k + 2);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.diveProgram);
    gl.bindVertexArray(this.vao);

    gl.uniform2f(this.uniforms.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.uniforms.uFrac, f);
    gl.uniform1f(this.uniforms.uTime, (now - this.startTime) / 1000);
    gl.uniform1f(this.uniforms.uMotionEnabled, this.reducedMotion ? 0.0 : 1.0);

    this.bindLayerUniforms(0, idx0, now);
    this.bindLayerUniforms(1, idx1, now);
    this.bindLayerUniforms(2, idx2, now);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  public destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);

    window.removeEventListener('resize', this.updateCanvasSize);
    window.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('keydown', this.onKeyDown);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestored);
    this.resizeObserver?.disconnect();

    for (const job of this.uploadQueue) {
      try {
        job.bitmap.close();
      } catch {
        // already closed
      }
    }
    this.uploadQueue = [];

    for (const slot of this.slots) {
      slot.pendingSharp?.abort();
      if (this.gl) {
        if (slot.base512) this.gl.deleteTexture(slot.base512.tex);
        if (slot.tier1024) this.gl.deleteTexture(slot.tier1024.tex);
        if (slot.sharp && !slot.sharp.isPooled4096) this.gl.deleteTexture(slot.sharp.tex);
      }
    }

    if (this.gl) {
      for (const tex of this.pool4096) {
        this.gl.deleteTexture(tex);
      }
      if (this.fallbackTex) this.gl.deleteTexture(this.fallbackTex);
      if (this.fbo) this.gl.deleteFramebuffer(this.fbo);
      if (this.vao) this.gl.deleteVertexArray(this.vao);
      if (this.diveProgram) this.gl.deleteProgram(this.diveProgram);
      if (this.downsampleProgram) this.gl.deleteProgram(this.downsampleProgram);
    }
  }
}
