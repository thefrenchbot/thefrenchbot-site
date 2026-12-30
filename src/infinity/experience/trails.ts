import { BufferAttribute, BufferGeometry, CustomBlending, DynamicDrawUsage, GLSL3, Mesh, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, StaticDrawUsage, Vector2, Vector3, type IUniform } from 'three';
import type { Stage } from './stage';

const VERT = /* glsl */ `
precision highp float;
in vec3 position;
in vec3 aNext;
in vec2 aInfo; // abscisse, côté
uniform mat4 viewMatrix, projectionMatrix;
uniform vec3 cameraPosition;
uniform float uWidth, uMinPx, uPx, uAperture, uFocus;
out vec2 vInfo;
out float vAcross;
out float vGain;
out float vDist;
out float vPlace;
void main() {
  vec4 v = viewMatrix * vec4(position, 1.0);
  vec4 n = viewMatrix * vec4(aNext, 1.0);
  float depth = max(-v.z, 0.02);
  float coc = uAperture * abs(depth / uFocus - 1.0);
  float w = max(uWidth, uMinPx * uPx * depth);
  float wide = w * 5.0 + coc;
  // direction à l'écran
  vec2 a = v.xy / depth;
  vec2 b = n.xy / max(-n.z, 0.02);
  vec2 d = b - a;
  float l = length(d);
  d = l > 1e-6 ? d / l : vec2(1.0, 0.0);
  v.xy += vec2(-d.y, d.x) * aInfo.y * wide;
  vInfo = aInfo;
  vAcross = aInfo.y * wide / w;
  vGain = (w / (w + coc * 0.9)) * smoothstep(0.05, 0.6, depth);
  vDist = depth;
  vec2 q = position.xy * 30.0 / (30.0 - position.z);
  vPlace = smoothstep(-4.6, 4.4, q.x - q.y * 0.35);
  gl_Position = projectionMatrix * v;
}
`;

const FRAG = /* glsl */ `
precision highp float;
in vec2 vInfo;
in float vAcross;
in float vGain;
in float vDist;
in float vPlace;
layout(location = 0) out vec4 outColor;
uniform vec3 uA, uB;
uniform vec2 uSpan;      // début, fin de la partie éclairée
uniform float uIntensity, uHead, uSoft, uFogT, uPulse, uCore, uByPlace;
void main() {
  float s = vInfo.x;
  float on = smoothstep(uSpan.x - uSoft, uSpan.x + uSoft, s) * smoothstep(uSpan.y + 0.0005, uSpan.y - uSoft, s);
  if (uSpan.x <= 0.0) on = smoothstep(uSpan.y + 0.0005, uSpan.y - uSoft, s);
  if (uSpan.y >= 1.0 && uSpan.x <= 0.0) on = 1.0;
  float x = vAcross / max(vGain, 0.08);
  float soft = mix(1.0, 6.0, 1.0 - vGain);
  float core = exp(-pow(vAcross / soft, 2.0) * 1.5) * vGain;
  float halo = exp(-abs(vAcross) * 0.85) * 0.16 * vGain;
  float gr = mix(s, vPlace, uByPlace);
  vec3 c = mix(uA, uB, gr);
  c = mix(c, vec3(0.42, 0.06, 1.0), uByPlace * 0.8 * (1.0 - abs(gr * 2.0 - 1.0)));
  float head = exp(-pow((s - uSpan.y) / 0.025, 2.0)) * uHead;
  float dp = abs(fract(s - uPulse + 0.5) - 0.5);
  float run = uPulse >= 0.0 ? exp(-dp * dp * 900.0) : 0.0;
  float fog = exp(-max(vDist - 6.0, 0.0) * uFogT);
  vec3 col = (c * (core * 1.0 + halo) + vec3(1.0, 0.96, 1.0) * core * (uCore + head * 1.6 + run * 1.2) + c * (head + run * 0.8) * halo * 5.0) * uIntensity * on * fog;
  float a = clamp(core * 0.92 * on, 0.0, 1.0) * clamp(uIntensity, 0.0, 1.0) * fog;
  outColor = vec4(col, a);
}
`;

/** Un trait de lumière dans l'espace : largeur constante à l'écran, flou optique, extrémité vivante. */
export class Trail extends Mesh {
  readonly u: Record<string, IUniform>;
  private readonly points: Vector3[];

  constructor(stage: Stage, readonly segments: number, dynamic = true) {
    const n = segments + 1;
    const g = new BufferGeometry();
    const usage = dynamic ? DynamicDrawUsage : StaticDrawUsage;
    g.setAttribute('position', new BufferAttribute(new Float32Array(n * 6), 3).setUsage(usage));
    g.setAttribute('aNext', new BufferAttribute(new Float32Array(n * 6), 3).setUsage(usage));
    const info = new Float32Array(n * 4);
    const idx: number[] = [];
    for (let i = 0; i < n; i++) {
      info.set([i / segments, -1, i / segments, 1], i * 4);
      if (i < segments) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
    g.setAttribute('aInfo', new BufferAttribute(info, 2));
    g.setIndex(idx);
    const u: Record<string, IUniform> = {
      uWidth: { value: 0.008 }, uMinPx: { value: 0.9 }, uPx: stage.pixel, uAperture: stage.aperture, uFocus: stage.focus,
      uA: { value: new Vector3(0.16, 0.05, 1.0) }, uB: { value: new Vector3(0.82, 0.05, 0.9) }, uSpan: { value: new Vector2(0, 1) },
      uIntensity: { value: 1 }, uHead: { value: 0 }, uSoft: { value: 0.02 }, uFogT: { value: 0 }, uPulse: { value: -1 }, uCore: { value: 0.22 }, uByPlace: { value: 0 },
    };
    super(g, new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: u, side: 2, transparent: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false }));
    this.u = u;
    this.frustumCulled = false;
    this.renderOrder = 5000;
    this.points = Array.from({ length: n + 1 }, () => new Vector3());
  }

  /** f(t) écrit le point t ∈ [0, 1] dans le vecteur donné */
  shape(f: (t: number, out: Vector3) => void): void {
    const n = this.segments + 1;
    const pos = this.geometry.getAttribute('position') as BufferAttribute;
    const nxt = this.geometry.getAttribute('aNext') as BufferAttribute;
    for (let i = 0; i <= n; i++) f(i / this.segments, this.points[i]);
    for (let i = 0; i < n; i++) {
      const a = this.points[i];
      const b = this.points[i + 1];
      pos.setXYZ(i * 2, a.x, a.y, a.z);
      pos.setXYZ(i * 2 + 1, a.x, a.y, a.z);
      nxt.setXYZ(i * 2, b.x, b.y, b.z);
      nxt.setXYZ(i * 2 + 1, b.x, b.y, b.z);
    }
    pos.needsUpdate = nxt.needsUpdate = true;
  }
}
