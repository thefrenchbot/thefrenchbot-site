import {
  BufferAttribute, BufferGeometry, Camera, ClampToEdgeWrapping, Color, DataTexture, FloatType, GLSL3, HalfFloatType,
  LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, Matrix4, Mesh, NoBlending, Object3D, PerspectiveCamera, RGBAFormat,
  RawShaderMaterial, RepeatWrapping, Scene, Texture, Vector2, Vector3, Vector4, WebGLRenderTarget, WebGLRenderer,
  type IUniform,
} from 'three';
import { Lights } from './lights';
import { EQUIRECT_GLSL, STUDIO_GLSL } from './studio.glsl';
import { channel, logoPoint, ribbonColors } from './ribbon';

export interface Quality {
  name: 'high' | 'medium' | 'low';
  dpr: number;
  msaa: number;
  bounces: number;
  segments: number;
  env: number;
  bloom: number;
  texture: number;
}

export const QUALITIES: Record<Quality['name'], Quality> = {
  high: { name: 'high', dpr: 2, msaa: 4, bounces: 4, segments: 720, env: 1024, bloom: 6, texture: 1024 },
  medium: { name: 'medium', dpr: 1.75, msaa: 4, bounces: 3, segments: 480, env: 512, bloom: 5, texture: 1024 },
  low: { name: 'low', dpr: 1.4, msaa: 4, bounces: 3, segments: 320, env: 512, bloom: 5, texture: 512 },
};

const FS_VERT = /* glsl */ `
precision highp float;
in vec3 position;
out vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export function fullscreenMaterial(fragment: string, uniforms: Record<string, IUniform>): RawShaderMaterial {
  return new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: FS_VERT,
    fragmentShader: 'precision highp float;\nprecision highp sampler2D;\nin vec2 vUv;\nlayout(location = 0) out vec4 outColor;\n' + fragment,
    uniforms,
    depthTest: false,
    depthWrite: false,
    blending: NoBlending,
  });
}

/** Le verre est anticrénelé en espace compressé (x / (1 + max)) : les arêtes HDR restent lisses. */
export const UNPACK_GLSL = `vec4 unpackGlass(vec4 g) { if (g.a < 0.001) return vec4(0.0); vec3 c = g.rgb / g.a; float m = max(c.r, max(c.g, c.b)); return vec4(c / max(1.0 - m, 0.03) * g.a, g.a); }\n`;

/** Courbe de tonalité : identité dans les tons moyens, épaule douce ensuite. Les couleurs de marque ne virent pas. */
const SHOULDER = 0.62;
export const invTone = (y: number): number =>
  y <= SHOULDER ? y : SHOULDER - (1 - SHOULDER) * Math.log(1 - Math.min((y - SHOULDER) / (1 - SHOULDER), 0.9999));

/** Silhouette du ruban vue par la lumière : pénombre large, cœur, ligne de caustique. */
function castShadow(): DataTexture {
  const w = 160;
  const h = 100;
  const n = 96;
  const pts = Array.from({ length: n }, (_, i) => {
    const q = logoPoint(i / n);
    return [q.x, q.y, channel('w', i / n)];
  });
  const data = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = ((i + 0.5) / w - 0.5) * 16;
      const y = ((j + 0.5) / h - 0.5) * 10;
      let out = 9;
      let mid = 9;
      for (const [px, py, pw] of pts) {
        const d = Math.hypot(x - px, y - py);
        out = Math.min(out, d - pw);
        mid = Math.min(mid, d);
      }
      const e = Math.max(0, out + 0.35);
      data.set([255 * Math.exp(-e * e * 7), 255 * Math.exp(-e * e * 0.85), 255 * Math.exp(-mid * mid * 26), 255], (j * w + i) * 4);
    }
  const t = new DataTexture(data, w, h, RGBAFormat);
  t.minFilter = t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
}

export class Stage {
  readonly renderer: WebGLRenderer;
  readonly camera = new PerspectiveCamera(20, 1, 0.05, 400);
  readonly world = new Scene();
  readonly glass = new Scene();
  readonly lights = new Lights();
  readonly tint: DataTexture;
  readonly envTarget: WebGLRenderTarget;
  readonly viewProj = { value: new Matrix4() };
  readonly eye = { value: new Vector3() };
  readonly sceneTex: IUniform<Texture | null> = { value: null };
  readonly pixel = { value: 0.001 };
  /** mise au point et ouverture : partagées par les documents et les traits */
  readonly focus = { value: 10 };
  readonly aperture = { value: 0.05 };
  readonly fog = { value: 0.012 };
  /** projecteur posé près du document qu'on lit : position, rayon, puis quantité */
  readonly spot = { value: new Vector4(0, 0, -12, 8) };
  readonly pool = { value: 0 };
  /** lumière colorée que le verre renvoie vers ce qui se trouve derrière lui */
  readonly ember = { value: 0 };
  /** dégradé du logo posé sur les papiers, au point d'alignement */
  readonly aura = { value: 0 };
  readonly size = new Vector2(1, 1);
  dpr = 1;
  /** décalage optique, en fraction du cadre */
  shift = new Vector2();
  glassVisible = true;

  readonly backdrop: RawShaderMaterial;
  readonly composite: RawShaderMaterial;
  private readonly fsScene = new Scene();
  private readonly fsMesh: Mesh;
  private readonly fsCamera = new Camera();
  private readonly envMat: RawShaderMaterial;
  private readonly brightMat: RawShaderMaterial;
  private readonly downMat: RawShaderMaterial;
  private readonly upMat: RawShaderMaterial;
  private sceneRT!: WebGLRenderTarget;
  private glassRT!: WebGLRenderTarget;
  private bloomRT: WebGLRenderTarget[] = [];

  constructor(canvas: HTMLCanvasElement, readonly quality: Quality) {
    this.renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
    this.renderer.autoClear = false;
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.setClearColor(new Color(0, 0, 0), 0);
    this.renderer.info.autoReset = false;

    const tri = new BufferGeometry();
    tri.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.envMat = fullscreenMaterial(`${STUDIO_GLSL}${EQUIRECT_GLSL}void main() { outColor = vec4(studio(uvToDir(vUv)), 1.0); }`, { ...this.lights.uniforms });
    this.fsMesh = new Mesh(tri, this.envMat);
    this.fsMesh.frustumCulled = false;
    this.fsScene.add(this.fsMesh);

    this.envTarget = new WebGLRenderTarget(quality.env, quality.env / 2, {
      type: HalfFloatType, format: RGBAFormat, depthBuffer: false, generateMipmaps: true,
      minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: ClampToEdgeWrapping,
    });

    const c = ribbonColors();
    this.tint = new DataTexture(c.data, c.width, c.height, RGBAFormat, FloatType);
    this.tint.wrapS = RepeatWrapping;
    this.tint.minFilter = this.tint.magFilter = LinearFilter;
    this.tint.needsUpdate = true;

    this.backdrop = fullscreenMaterial(
      /* glsl */ `
      uniform vec2 uCenter; uniform vec2 uAspect; uniform float uPool, uDay, uCast; uniform vec3 uPaper, uEye; uniform mat4 uInv; uniform sampler2D uShadow;
      void main() {
        vec2 q = (vUv - uCenter) * uAspect;
        float r = length(q * vec2(0.82, 1.0));
        vec3 base = vec3(0.0033, 0.0030, 0.0070);
        vec3 pool = vec3(0.0125, 0.0095, 0.045) * exp(-r * r * 3.6) + vec3(0.0055, 0.0030, 0.0125) * exp(-r * 1.9);
        vec3 col = base + pool * uPool;
        if (uDay > 0.0) {
          // le jour naît derrière le verre : violet, lavande, puis papier
          float k = clamp(uDay * 2.25 - r * 0.95, 0.0, 1.0);
          vec3 paper = uPaper;
          if (uCast > 0.0) {
            // ombre et caustique du verre, déposées sur le papier
            vec4 h = uInv * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
            vec3 d = h.xyz / h.w - uEye;
            vec2 p = (uEye + d * ((-2.6 - uEye.z) / d.z)).xy - vec2(0.62, -1.02);
            vec3 m = texture(uShadow, p / vec2(16.0, 10.0) + 0.5).rgb;
            vec3 tint = mix(vec3(0.60, 0.58, 1.0), vec3(1.0, 0.60, 0.97), smoothstep(-4.5, 4.5, p.x));
            float body = m.g * 0.20 + m.r * 0.24 * (1.0 - m.b * 0.95);
            paper = mix(paper, paper * tint, body * uCast);
          }
          col = mix(col, vec3(0.19, 0.075, 0.66), smoothstep(0.0, 0.42, k));
          col = mix(col, vec3(0.66, 0.55, 1.05), smoothstep(0.26, 0.72, k));
          col = mix(col, paper, smoothstep(0.52, 1.0, k));
        }
        outColor = vec4(col, 1.0);
      }`,
      {
        uCenter: { value: new Vector2(0.5, 0.5) }, uAspect: { value: new Vector2(1, 1) }, uPool: { value: 1 }, uDay: { value: 0 }, uCast: { value: 0 }, uPaper: { value: new Vector3() },
        uEye: this.eye, uInv: { value: new Matrix4() }, uShadow: { value: castShadow() },
      },
    );
    this.brightMat = fullscreenMaterial(
      UNPACK_GLSL + /* glsl */ `
      uniform sampler2D uScene, uGlass; uniform float uThreshold, uGlassOn;
      void main() {
        vec4 g = uGlassOn > 0.5 ? unpackGlass(texture(uGlass, vUv)) : vec4(0.0);
        vec3 c = texture(uScene, vUv).rgb * (1.0 - g.a) + g.rgb;
        float l = max(c.r, max(c.g, c.b));
        c = min(c, vec3(14.0));
        outColor = vec4(c * smoothstep(uThreshold, uThreshold + 0.9, l), 1.0);
      }`,
      { uScene: { value: null }, uGlass: { value: null }, uThreshold: { value: 0.95 }, uGlassOn: { value: 1 } },
    );
    this.downMat = fullscreenMaterial(
      /* glsl */ `
      uniform sampler2D uTex; uniform vec2 uTexel;
      void main() {
        vec3 c = texture(uTex, vUv).rgb * 4.0;
        c += texture(uTex, vUv + uTexel * vec2(-1.0, -1.0)).rgb;
        c += texture(uTex, vUv + uTexel * vec2(1.0, -1.0)).rgb;
        c += texture(uTex, vUv + uTexel * vec2(-1.0, 1.0)).rgb;
        c += texture(uTex, vUv + uTexel * vec2(1.0, 1.0)).rgb;
        outColor = vec4(c / 8.0, 1.0);
      }`,
      { uTex: { value: null }, uTexel: { value: new Vector2() } },
    );
    this.upMat = fullscreenMaterial(
      /* glsl */ `
      uniform sampler2D uTex, uBase; uniform vec2 uTexel; uniform float uSpread;
      void main() {
        vec3 c = vec3(0.0);
        c += texture(uTex, vUv + uTexel * vec2(-2.0, 0.0)).rgb;
        c += texture(uTex, vUv + uTexel * vec2(2.0, 0.0)).rgb;
        c += texture(uTex, vUv + uTexel * vec2(0.0, -2.0)).rgb;
        c += texture(uTex, vUv + uTexel * vec2(0.0, 2.0)).rgb;
        c += texture(uTex, vUv + uTexel * vec2(-1.0, -1.0)).rgb * 2.0;
        c += texture(uTex, vUv + uTexel * vec2(1.0, -1.0)).rgb * 2.0;
        c += texture(uTex, vUv + uTexel * vec2(-1.0, 1.0)).rgb * 2.0;
        c += texture(uTex, vUv + uTexel * vec2(1.0, 1.0)).rgb * 2.0;
        outColor = vec4(texture(uBase, vUv).rgb + c / 12.0 * uSpread, 1.0);
      }`,
      { uTex: { value: null }, uBase: { value: null }, uTexel: { value: new Vector2() }, uSpread: { value: 0.72 } },
    );
    this.composite = fullscreenMaterial(
      UNPACK_GLSL + /* glsl */ `
      uniform sampler2D uScene, uGlass, uBloomTex; uniform float uBloom, uVignette, uGrain, uTime, uExposure, uFade, uGlassOn; uniform vec2 uRes; uniform vec3 uFadeColor;
      const float A = ${SHOULDER.toFixed(3)};
      vec3 tone(vec3 x) { return mix(x, A + (1.0 - A) * (1.0 - exp(-(x - A) / (1.0 - A))), step(A, x)); }
      vec3 srgb(vec3 x) { return mix(x * 12.92, 1.055 * pow(max(x, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, x)); }
      float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main() {
        vec4 g = uGlassOn > 0.5 ? unpackGlass(texture(uGlass, vUv)) : vec4(0.0);
        vec3 c = texture(uScene, vUv).rgb * (1.0 - g.a) + g.rgb;
        c += texture(uBloomTex, vUv).rgb * uBloom;
        vec2 v = (vUv - 0.5) * vec2(1.0, 0.92);
        c *= 1.0 - uVignette * smoothstep(0.18, 0.95, dot(v, v) * 2.0);
        c *= uExposure;
        // les très hautes lumières tirent vers le blanc, comme sur un capteur
        float over = max(0.0, max(c.r, max(c.g, c.b)) - 1.0);
        c += over * 0.055;
        c = srgb(clamp(tone(c), 0.0, 1.0));
        c = mix(c, uFadeColor, uFade);
        float n = hash(gl_FragCoord.xy + fract(uTime) * 61.0) + hash(gl_FragCoord.yx * 1.31 + 17.0) - 1.0;
        c += n * (uGrain + 0.75) / 255.0;
        outColor = vec4(c, 1.0);
      }`,
      {
        uScene: { value: null }, uGlass: { value: null }, uBloomTex: { value: null }, uBloom: { value: 0.09 }, uVignette: { value: 0.35 }, uGrain: { value: 0.6 },
        uTime: { value: 0 }, uExposure: { value: 1 }, uRes: { value: new Vector2() }, uFade: { value: 0 }, uGlassOn: { value: 1 }, uFadeColor: { value: new Vector3() },
      },
    );
  }

  resize(width: number, height: number, dpr: number): void {
    this.dpr = dpr;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    this.size.set(width, height);
    const w = Math.max(2, Math.round(width * dpr));
    const h = Math.max(2, Math.round(height * dpr));
    this.sceneRT?.dispose();
    this.glassRT?.dispose();
    this.bloomRT.forEach((t) => t.dispose());
    const base = { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false };
    this.sceneRT = new WebGLRenderTarget(w, h, { ...base, depthBuffer: false });
    this.glassRT = new WebGLRenderTarget(w, h, { ...base, depthBuffer: true, samples: this.quality.msaa });
    this.bloomRT = [];
    let bw = w;
    let bh = h;
    for (let i = 0; i < this.quality.bloom; i++) {
      bw = Math.max(2, Math.round(bw / 2));
      bh = Math.max(2, Math.round(bh / 2));
      // deux cibles par niveau : descente, remontée
      this.bloomRT.push(new WebGLRenderTarget(bw, bh, { ...base, depthBuffer: false }), new WebGLRenderTarget(bw, bh, { ...base, depthBuffer: false }));
    }
    this.camera.aspect = width / height;
    (this.composite.uniforms.uRes.value as Vector2).set(w, h);
    const m = Math.max(w, h);
    (this.backdrop.uniforms.uAspect.value as Vector2).set((w / m) * 2, (h / m) * 2);
    this.sceneTex.value = this.sceneRT.texture;
  }

  /** Compile tous les programmes sans bloquer le fil principal (KHR_parallel_shader_compile). */
  async compile(): Promise<void> {
    const { renderer: r, camera } = this;
    const probe = new Scene();
    for (const m of [this.envMat, this.backdrop, this.brightMat, this.downMat, this.upMat, this.composite]) {
      const mesh = new Mesh(this.fsMesh.geometry, m);
      mesh.frustumCulled = false;
      probe.add(mesh);
    }
    const hidden: Object3D[] = [];
    for (const s of [this.world, this.glass]) s.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } });
    const jobs = [r.compileAsync(probe, this.fsCamera), r.compileAsync(this.world, camera), r.compileAsync(this.glass, camera)];
    hidden.forEach((o) => (o.visible = false));
    await Promise.all(jobs);
  }

  private pass(mat: RawShaderMaterial, target: WebGLRenderTarget | null): void {
    this.fsMesh.material = mat;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.fsScene, this.fsCamera);
  }

  render(): void {
    const { renderer: r, camera } = this;
    r.info.reset();
    if (this.shift.lengthSq() > 1e-9) {
      camera.setViewOffset(1000 * camera.aspect, 1000, -this.shift.x * 1000 * camera.aspect, this.shift.y * 1000, 1000 * camera.aspect, 1000);
    } else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    this.viewProj.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.eye.value.setFromMatrixPosition(camera.matrixWorld);
    this.pixel.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / (this.size.y * this.dpr);

    this.pass(this.envMat, this.envTarget);
    (this.backdrop.uniforms.uInv.value as Matrix4).copy(this.viewProj.value).invert();
    this.pass(this.backdrop, this.sceneRT);
    r.render(this.world, camera);
    const on = this.glassVisible ? 1 : 0;
    this.brightMat.uniforms.uGlassOn.value = this.composite.uniforms.uGlassOn.value = on;
    if (on) {
      r.setRenderTarget(this.glassRT);
      r.clear(true, true, false);
      r.render(this.glass, camera);
    }

    const src = this.sceneRT.texture;
    const g = this.glassRT.texture;
    this.brightMat.uniforms.uScene.value = src;
    this.brightMat.uniforms.uGlass.value = g;
    this.pass(this.brightMat, this.bloomRT[0]);
    const levels = this.quality.bloom;
    for (let i = 1; i < levels; i++) {
      const from = this.bloomRT[(i - 1) * 2];
      this.downMat.uniforms.uTex.value = from.texture;
      (this.downMat.uniforms.uTexel.value as Vector2).set(1 / from.width, 1 / from.height);
      this.pass(this.downMat, this.bloomRT[i * 2]);
    }
    let up = this.bloomRT[(levels - 1) * 2];
    for (let i = levels - 2; i >= 0; i--) {
      this.upMat.uniforms.uTex.value = up.texture;
      this.upMat.uniforms.uBase.value = this.bloomRT[i * 2].texture;
      (this.upMat.uniforms.uTexel.value as Vector2).set(0.5 / up.width, 0.5 / up.height);
      this.pass(this.upMat, this.bloomRT[i * 2 + 1]);
      up = this.bloomRT[i * 2 + 1];
    }
    this.composite.uniforms.uScene.value = src;
    this.composite.uniforms.uGlass.value = g;
    this.composite.uniforms.uBloomTex.value = up.texture;
    this.pass(this.composite, null);
  }

  dispose(): void {
    this.sceneRT?.dispose();
    this.glassRT?.dispose();
    this.bloomRT.forEach((t) => t.dispose());
    this.envTarget.dispose();
    this.renderer.dispose();
  }
}
