import {
  BufferAttribute, BufferGeometry, CanvasTexture, CustomBlending, DoubleSide, GLSL3, Group, LinearFilter, LinearMipmapLinearFilter, Matrix4,
  Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, Quaternion, RawShaderMaterial, SRGBColorSpace, Vector2, Vector3, Vector4,
  type IUniform, type WebGLRenderer,
} from 'three';
import type { Sheet } from './paper';
import type { Stage } from './stage';
import { EQUIRECT_GLSL } from './studio.glsl';

const DOC_VERT = /* glsl */ `
precision highp float;
in vec3 position;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform vec2 uSize;
uniform vec3 uBend;      // courbure selon x, selon y, torsion
uniform float uMargin, uAperture, uFocus;
centroid out vec2 vP;
centroid out vec3 vW;
centroid out vec3 vN;
centroid out float vCoc;
void main() {
  vec2 p = position.xy * (uSize + 2.0 * uMargin);
  vec2 n = p / uSize;
  float z = uBend.x * n.x * n.x + uBend.y * n.y * n.y + uBend.z * n.x * n.y;
  vec2 dz = vec2(2.0 * uBend.x * n.x + uBend.z * n.y, 2.0 * uBend.y * n.y + uBend.z * n.x) / uSize;
  vec4 w = modelMatrix * vec4(p, z, 1.0);
  vec4 v = viewMatrix * w;
  vP = p;
  vW = w.xyz;
  vN = mat3(modelMatrix) * normalize(vec3(-dz, 1.0));
  vCoc = uAperture * abs(-v.z / uFocus - 1.0);
  gl_Position = projectionMatrix * v;
}
`;

const DOC_FRAG = /* glsl */ `
precision highp float;
precision highp sampler2D;
centroid in vec2 vP;
centroid in vec3 vW;
centroid in vec3 vN;
centroid in float vCoc;
layout(location = 0) out vec4 outColor;
uniform vec3 cameraPosition;
uniform sampler2D uMap, uEnv;
uniform vec2 uSize;
uniform float uRadius, uTexels, uAlpha, uDim, uScreen, uPx, uFog, uDay, uTime;
uniform vec4 uMark;      // x0, y, x1, progression (repère local)
uniform vec3 uWash;      // lumière déposée : x, y, force
uniform vec4 uSpot;
uniform float uPool, uEmber, uAura;
uniform mat4 uCasterM[2];
uniform vec4 uCasterS[2]; // largeur, hauteur, rayon, force
${EQUIRECT_GLSL}

float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r; }

const vec3 KEY = vec3(-0.424, 0.707, 0.566);

float shade(int i, vec3 w) {
  vec4 s = uCasterS[i];
  if (s.w <= 0.0) return 0.0;
  vec3 o = (uCasterM[i] * vec4(w, 1.0)).xyz;
  vec3 d = (uCasterM[i] * vec4(KEY, 0.0)).xyz;
  if (abs(d.z) < 0.02) return 0.0;
  float t = -o.z / d.z;
  if (t <= 0.0) return 0.0;
  vec2 h = o.xy + d.xy * t;
  float pen = 0.02 + t * 0.2;
  float k = smoothstep(pen, -pen * 0.8, rbox(h, s.xy * 0.5, s.z));
  return k * s.w * exp(-t * 0.16);
}

void main() {
  float sd = rbox(vP, uSize * 0.5, uRadius);
  float px = uPx * length(vW - cameraPosition);
  float soft = max(vCoc, px * 0.75);
  float a = smoothstep(soft, -soft, sd) * uAlpha;
  if (a < 0.003) discard;

  vec2 uv = clamp(vP / uSize, -0.5, 0.5) + 0.5;
  vec3 tex = texture(uMap, uv).rgb;
  float cocPx = vCoc / px;
  if (cocPx > 0.45) {
    vec2 tx = vP * uTexels;
    float own = 0.5 * log2(max(dot(dFdx(tx), dFdx(tx)), dot(dFdy(tx), dFdy(tx))) + 1e-8);
    float lod = max(own, log2(vCoc * uTexels * 0.62 + 1e-4));
    vec2 st = vec2(vCoc) / uSize;
    float an = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 1.57;
    vec3 soften = textureLod(uMap, uv, lod).rgb;
    for (int i = 0; i < 7; i++) {
      float f = float(i) + 0.5;
      float t = f * 2.39996 + an;
      float q = sqrt(f / 7.0) * 0.82;
      soften += textureLod(uMap, clamp(uv + vec2(cos(t), sin(t)) * q * st, 0.002, 0.998), lod).rgb;
    }
    tex = mix(tex, soften / 8.0, smoothstep(0.45, 1.6, cocPx));
  }

  vec3 N = normalize(vN);
  vec3 I = normalize(vW - cameraPosition);
  bool back = dot(N, I) > 0.0;
  if (back) {
    N = -N;
    tex = uScreen > 0.5 ? vec3(0.018, 0.016, 0.03) : vec3(0.72, 0.71, 0.78);
  }

  // lumière de studio : une grande source haute à gauche, un retour violet
  float kd = clamp(dot(N, KEY), 0.0, 1.0);
  float rim = clamp(dot(N, vec3(0.86, -0.2, 0.46)), 0.0, 1.0);
  vec2 g = vP / uSize;
  float fall = 1.0 + 0.16 * (g.y - g.x * 0.6);
  vec3 ts = (uSpot.xyz - vW) / uSpot.w;
  float near = 1.62 / (1.0 + dot(ts, ts) * 1.25);
  float pool = mix(1.0, near, uPool);
  vec3 light = mix(vec3(0.26, 0.25, 0.30), vec3(0.082, 0.077, 0.115) + vec3(0.12, 0.118, 0.126) * near, uPool)
    + vec3(0.80, 0.79, 0.80) * pow(kd, 0.8) * fall * pool + vec3(0.09, 0.045, 0.16) * rim;
  // le verre, derrière la caméra, teinte ce qui l'entoure
  light += vec3(0.34, 0.09, 0.72) * uEmber * max(dot(N, normalize(-vW)), 0.0) / (1.0 + dot(vW, vW) / 70.0);
  float sh = max(shade(0, vW), shade(1, vW));
  light *= mix(vec3(1.0), vec3(0.30, 0.27, 0.44), sh);
  vec3 col = tex * light;

  // les fenêtres ont une surface : un voile de réflexion satinée
  float c = clamp(-dot(N, I), 0.0, 1.0);
  float F = 0.028 + 0.5 * pow(1.0 - c, 5.0);
  vec3 refl = textureLod(uEnv, dirToUv(reflect(I, N)), 4.2).rgb;
  col += refl * F * mix(0.25, 1.0, uScreen);
  // l'arête accroche la lumière
  float lip = smoothstep(-0.022 - soft, -0.002, sd) * smoothstep(0.01 + soft, 0.0, sd);
  col += lip * vec3(0.20, 0.19, 0.24) * clamp(0.35 + g.y * 1.2 - g.x * 0.6, 0.0, 1.0) * (1.0 - smoothstep(0.0, 0.05, vCoc));

  col *= uDim;
  // au point final, les papiers prennent le dégradé du logo : bleu, violet, magenta
  if (uAura > 0.0) {
    vec2 q = vW.xy * 30.0 / (30.0 - vW.z);
    float k = smoothstep(-4.6, 4.4, q.x - q.y * 0.35);
    vec3 tint = mix(vec3(0.20, 0.13, 1.25), vec3(1.25, 0.13, 1.05), k);
    tint = mix(tint, vec3(0.62, 0.16, 1.25), 0.9 * (1.0 - abs(k * 2.0 - 1.0)));
    col = mix(col, dot(col, vec3(0.3, 0.5, 0.2)) * (tint * 1.05 + 0.16), uAura);
  }

  // le trait violet sous l'information utile, et la lueur qu'il dépose sur le papier
  if (uMark.w > 0.0) {
    float x1 = mix(uMark.x, uMark.z, uMark.w);
    vec2 q = vP - vec2(clamp(vP.x, uMark.x, x1), uMark.y);
    float d = length(q);
    float th = 0.0085 + vCoc;
    float core = smoothstep(th + px, th - px, d);
    float halo = exp(-d * d * 320.0) * 0.30 + exp(-d * 11.0) * 0.12;
    float head = exp(-pow(length(vP - vec2(x1, uMark.y)) * 26.0, 2.0)) * (1.0 - smoothstep(0.96, 1.0, uMark.w));
    vec3 v = vec3(0.21, 0.035, 0.95);
    col = mix(col, col * vec3(0.72, 0.60, 1.0) + v * 0.10, clamp(halo * 1.9, 0.0, 1.0));
    col = mix(col, v * 2.4 + vec3(0.12, 0.02, 0.1), core);
    col += vec3(1.2, 0.9, 1.6) * head * 2.0;
  }
  if (uWash.z > 0.0) {
    float d = length(vP - uWash.xy);
    col += vec3(0.36, 0.10, 0.85) * exp(-d * d * 7.0) * uWash.z;
  }

  // l'air du studio : les plans lointains se fondent dans la nuit
  float dist = length(vW - cameraPosition);
  float fog = 1.0 - exp(-max(dist - 4.0, 0.0) * uFog);
  col = mix(col, vec3(0.0085, 0.0068, 0.026), fog);
  outColor = vec4(max(col, 0.0) * a, a);
}
`;

const SIDE_VERT = /* glsl */ `
precision highp float;
in vec3 position;
in vec3 normal;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform float uAperture, uFocus;
centroid out vec3 vW;
centroid out vec3 vN;
centroid out float vCoc;
centroid out float vZ;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vec4 v = viewMatrix * w;
  vW = w.xyz;
  vN = mat3(modelMatrix) * normal;
  vZ = position.z;
  vCoc = uAperture * abs(-v.z / uFocus - 1.0);
  gl_Position = projectionMatrix * v;
}
`;

const SIDE_FRAG = /* glsl */ `
precision highp float;
precision highp sampler2D;
centroid in vec3 vW;
centroid in vec3 vN;
centroid in float vCoc;
centroid in float vZ;
layout(location = 0) out vec4 outColor;
uniform vec3 cameraPosition;
uniform sampler2D uEnv;
uniform float uAlpha, uDim, uFog, uThick, uPx;
${EQUIRECT_GLSL}
void main() {
  vec3 N = normalize(vN);
  vec3 I = normalize(vW - cameraPosition);
  vec3 R = reflect(I, N);
  // métal satiné : réflexion large, légèrement froide
  vec3 m = min(textureLod(uEnv, dirToUv(R), 4.6).rgb, vec3(1.1)) * vec3(0.44, 0.44, 0.48) + vec3(0.10, 0.095, 0.13) * (0.4 + 0.6 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0));
  float bevel = smoothstep(-uThick * 0.18, 0.0, vZ);
  m += bevel * vec3(0.34, 0.33, 0.4) * clamp(N.y * 0.7 - N.x * 0.4 + 0.3, 0.0, 1.0);
  m *= uDim;
  float fog = 1.0 - exp(-max(length(vW - cameraPosition) - 4.0, 0.0) * uFog);
  m = mix(m, vec3(0.0085, 0.0068, 0.026), fog);
  float wide = uThick * abs(dot(N, I)) / (uPx * length(vW - cameraPosition));
  float a = uAlpha * (1.0 - smoothstep(0.012, 0.05, vCoc)) * smoothstep(0.7, 2.4, wide);
  if (a < 0.004) discard;
  outColor = vec4(m * a, a);
}
`;

const plane = new PlaneGeometry(1, 1, 14, 14);

function sideGeometry(w: number, h: number, r: number, t: number): BufferGeometry {
  const pts: [number, number, number, number][] = [];
  const corner = 7;
  const cs: [number, number, number][] = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]];
  for (const [cx, cy, q] of cs)
    for (let i = 0; i <= corner; i++) {
      const a = ((q + i / corner) * Math.PI) / 2;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a)]);
    }
  const n = pts.length;
  const pos = new Float32Array(n * 2 * 3);
  const nor = new Float32Array(n * 2 * 3);
  const idx: number[] = [];
  pts.forEach(([x, y, nx, ny], i) => {
    pos.set([x, y, 0, x, y, -t], i * 6);
    nor.set([nx, ny, 0, nx, ny, 0], i * 6);
    const a = i * 2;
    const b = ((i + 1) % n) * 2;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('normal', new BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

export interface Pose {
  p: Vector3;
  q: Quaternion;
}
export const pose = (): Pose => ({ p: new Vector3(), q: new Quaternion() });

const blend = { transparent: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false } as const;

/** Une impression, une texture : deux exemplaires du même document la partagent. */
const prints = new WeakMap<Sheet, CanvasTexture>();
function printed(sheet: Sheet, stage: Stage): CanvasTexture {
  let t = prints.get(sheet);
  if (!t) {
    t = new CanvasTexture(sheet.canvas);
    t.colorSpace = SRGBColorSpace;
    t.generateMipmaps = true;
    t.minFilter = LinearMipmapLinearFilter;
    t.magFilter = LinearFilter;
    t.anisotropy = Math.min(8, stage.renderer.capabilities.getMaxAnisotropy());
    prints.set(sheet, t);
  }
  return t;
}

/** Un document en volume : face imprimée, tranche, flou optique, ombres reçues. */
export class Doc extends Group {
  readonly u: Record<string, IUniform>;
  readonly face: Mesh;
  readonly side?: Mesh;
  readonly texture: CanvasTexture;
  /** taille dans la scène */
  readonly size: Vector2;
  readonly rest = pose();
  readonly loose = pose();
  /** place pendant la scène de travail, une fois la caméra passée */
  readonly work = pose();
  shadows: { by: Doc; force: number }[] = [];
  private readonly inv = [new Matrix4(), new Matrix4()];

  constructor(stage: Stage, readonly sheet: Sheet, width: number, readonly kind: 'paper' | 'screen' | 'note') {
    super();
    const height = (width * sheet.h) / sheet.w;
    this.size = new Vector2(width, height);
    this.texture = printed(sheet, stage);
    const screen = kind === 'screen';
    const curl = kind === 'paper' ? 0.055 * width : kind === 'note' ? 0.09 * width : 0;
    this.u = {
      uMap: { value: this.texture },
      uEnv: { value: stage.envTarget.texture },
      uSize: { value: this.size },
      uBend: { value: new Vector3(curl, -curl * 0.5, curl * 0.6) },
      uRadius: { value: screen ? width * 0.022 : width * 0.006 },
      uTexels: { value: sheet.canvas.width / width },
      uAlpha: { value: 1 },
      uDim: { value: 1 },
      uScreen: { value: screen ? 1 : 0 },
      uPx: stage.pixel,
      uFog: stage.fog,
      uDay: { value: 0 },
      uTime: { value: 0 },
      uMargin: { value: 0 },
      uAperture: stage.aperture,
      uFocus: stage.focus,
      uSpot: stage.spot,
      uPool: stage.pool,
      uEmber: stage.ember,
      uAura: stage.aura,
      uMark: { value: new Vector4(0, 0, 0, 0) },
      uWash: { value: new Vector3() },
      uCasterM: { value: this.inv },
      uCasterS: { value: [new Vector4(0, 0, 0, 0), new Vector4(0, 0, 0, 0)] },
      uThick: { value: width * 0.028 },
    };
    this.face = new Mesh(plane, new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: DOC_VERT, fragmentShader: DOC_FRAG, uniforms: this.u, side: DoubleSide, ...blend }));
    this.face.frustumCulled = false;
    if (screen) {
      this.side = new Mesh(
        sideGeometry(width, height, width * 0.022, width * 0.028),
        new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: SIDE_VERT, fragmentShader: SIDE_FRAG, uniforms: this.u, ...blend }),
      );
      this.side.frustumCulled = false;
      this.add(this.side);
    }
    this.add(this.face);
  }

  set alpha(v: number) {
    this.u.uAlpha.value = v;
    this.visible = v > 0.003;
  }
  set dim(v: number) {
    this.u.uDim.value = v;
  }

  /** convertit une position en unités du dessin vers la scène */
  at(x: number, y: number, out = new Vector3(), lift = 0): Vector3 {
    this.updateMatrixWorld();
    return out.set((x / this.sheet.w - 0.5) * this.size.x, (0.5 - y / this.sheet.h) * this.size.y, lift).applyMatrix4(this.matrixWorld);
  }

  mark(x: number, y: number, w: number, progress: number): void {
    const sx = this.size.x / this.sheet.w;
    (this.u.uMark.value as Vector4).set(x * sx - this.size.x / 2, this.size.y / 2 - y * sx, (x + w) * sx - this.size.x / 2, progress);
  }

  wash(x: number, y: number, force: number): void {
    const sx = this.size.x / this.sheet.w;
    (this.u.uWash.value as Vector3).set(x * sx - this.size.x / 2, this.size.y / 2 - y * sx, force);
  }

  /** ordre d'affichage, marge de flou, ombres : à appeler une fois toutes les poses posées */
  settle(stage: Stage, eye: Vector3, forward: Vector3, order: number): void {
    const depth = Math.max(0.05, this.position.clone().sub(eye).dot(forward));
    const far = depth + this.size.length() * 0.5;
    const near = Math.max(0.05, depth - this.size.length() * 0.5);
    const coc = stage.aperture.value * Math.max(Math.abs(far / stage.focus.value - 1), Math.abs(near / stage.focus.value - 1));
    this.u.uMargin.value = coc + 0.02;
    this.face.renderOrder = order;
    if (this.side) this.side.renderOrder = order - 0.5;
    const s = this.u.uCasterS.value as Vector4[];
    for (let i = 0; i < 2; i++) {
      const c = this.shadows[i];
      if (!c || !c.by.visible) {
        s[i].w = 0;
        continue;
      }
      this.inv[i].copy(c.by.matrixWorld).invert();
      s[i].set(c.by.size.x, c.by.size.y, c.by.u.uRadius.value, c.force * c.by.u.uAlpha.value);
    }
  }

  refresh(): void {
    this.texture.needsUpdate = true;
  }

  upload(renderer: WebGLRenderer): void {
    renderer.initTexture(this.texture);
  }
}
