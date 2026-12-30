import { EQUIRECT_GLSL, STUDIO_GLSL } from './studio.glsl';

export const GLASS_VERT = /* glsl */ `
precision highp float;
in vec3 position;
in vec4 aLoc;
in vec3 aNor;
in vec3 aU;
in vec3 aV;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
centroid out vec3 vPos;
centroid out vec4 vLoc;
centroid out vec3 vNor;
centroid out vec3 vU;
centroid out vec3 vV;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  mat3 m = mat3(modelMatrix);
  vPos = w.xyz;
  vLoc = aLoc;
  vNor = aNor;
  vU = m * aU;
  vV = m * aV;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

/**
 * Verre optique. Le ruban est traité localement comme un barreau prismatique :
 * chaque rayon est réfracté, réfléchi à l'intérieur des huit facettes, puis ressort
 * vers le studio ou vers la scène. Trois longueurs d'onde, donc une vraie dispersion.
 */
export const GLASS_FRAG = (bounces: number) => /* glsl */ `
precision highp float;
precision highp sampler2D;
#define BOUNCES ${bounces}
centroid in vec3 vPos;
centroid in vec4 vLoc;
centroid in vec3 vNor;
centroid in vec3 vU;
centroid in vec3 vV;
layout(location = 0) out vec4 outColor;

uniform vec3 cameraPosition;
uniform mat4 uViewProj;
uniform sampler2D uEnv;
uniform sampler2D uScene;
uniform sampler2D uTint;
uniform sampler2D uEngrave;
uniform float uBevel;
uniform float uTime;
uniform float uSweep;      // position du reflet blanc le long du ruban
uniform float uDay;        // 0 : studio nuit, 1 : champ clair
uniform float uGlow;       // lumière retenue dans la masse
uniform float uTintAmount;
uniform float uFlat;       // 1 : lecture graphique du logo, 0 : matière
uniform vec2 uGrow;        // cristallisation : abscisse atteinte, douceur
uniform float uGrowFrom;
uniform float uOpacity;
uniform float uEngraveOn;
uniform sampler2D uWords;    // les mots du visiteur, qui courent sur la grande face
uniform vec3 uWordsAt;       // quantité, répétitions, phase
uniform float uPx;           // taille d'un pixel à une unité de distance
${STUDIO_GLSL}
${EQUIRECT_GLSL}

const float S2 = 0.70710678;
const vec2 N8[8] = vec2[8](vec2(1.,0.), vec2(S2,S2), vec2(0.,1.), vec2(-S2,S2), vec2(-1.,0.), vec2(-S2,-S2), vec2(0.,-1.), vec2(S2,-S2));

float H8(int i, vec2 ab) {
  if (i == 0 || i == 4) return ab.x;
  if (i == 2 || i == 6) return ab.y;
  return (ab.x + ab.y - uBevel) * S2;
}

float fresnel(float c, float n1, float n2) {
  float s2 = (n1 / n2) * (n1 / n2) * (1.0 - c * c);
  if (s2 >= 1.0) return 1.0;
  float ct = sqrt(1.0 - s2);
  float rs = (n1 * c - n2 * ct) / (n1 * c + n2 * ct);
  float rp = (n1 * ct - n2 * c) / (n1 * ct + n2 * c);
  return 0.5 * (rs * rs + rp * rp);
}

vec3 tintAt(float s, float lane) {
  return texture(uTint, vec2(s, (lane * 2.0 + 0.5) / 3.0)).rgb;
}

// lumières à distance finie : le reflet glisse d'un bout à l'autre du logo
vec3 near3(vec3 d, vec3 p) { return normalize(d * 11.0 + p); }
vec3 env(vec3 d, float lod) { return textureLod(uEnv, dirToUv(near3(d, vPos)), lod).rgb; }

vec3 behind(vec3 p, vec3 d, float reach) {
  // hors du cadre : le noir du studio la nuit, le papier le jour
  vec3 off = vec3(1.12, 1.12, 1.18) * smoothstep(0.45, 1.0, uDay);
  vec4 c = uViewProj * vec4(p + d * reach, 1.0);
  if (c.w <= 0.0) return off;
  vec2 uv = c.xy / c.w * 0.5 + 0.5;
  vec2 e = smoothstep(vec2(0.0), vec2(0.04), uv) * smoothstep(vec2(1.0), vec2(0.96), uv);
  return mix(off, textureLod(uScene, clamp(uv, 0.0, 1.0), 0.0).rgb, e.x * e.y);
}

void main() {
  vec3 U = normalize(vU);
  vec3 V = normalize(vV - U * dot(vV, U));
  vec3 T = cross(U, V);
  vec2 ab = vLoc.zw;
  vec2 p = vLoc.xy;
  float s = fract(vNor.z);

  // arêtes adoucies : la normale tourne sur quelques centièmes, l'éclat ne casse jamais
  float px = uPx * length(vPos - cameraPosition);
  float rad = max(0.016, px * 1.5);
  vec2 n2 = vec2(0.0);
  float edge = 0.0;
  for (int i = 0; i < 8; i++) {
    float d = H8(i, ab) - dot(N8[i], p);
    float w = exp(-max(d, 0.0) / rad);
    n2 += N8[i] * w;
  }
  n2 = normalize(n2);
  edge = 1.0 - clamp(dot(n2, vNor.xy) * dot(n2, vNor.xy), 0.0, 1.0);

  vec3 N = U * n2.x + V * n2.y;
  vec3 I = normalize(vPos - cameraPosition);
  float cosI = clamp(-dot(N, I), 0.0, 1.0);
  if (dot(N, I) > 0.0) { N = -N; n2 = -n2; cosI = abs(dot(N, I)); }

  // abscisse transversale : quelle bande du logo regarde-t-on ?
  float strip = smoothstep(0.35, 0.65, -n2.x);
  float across = clamp((p.x / ab.x) * 0.5 + 0.5, 0.0, 1.0);
  float lane = mix(0.42 + across * 0.58, 0.0, strip);
  vec3 tint = tintAt(s, lane);

  vec3 R = reflect(I, N);
  // une facette vue par la tranche fait moins d'un pixel : on évite qu'elle scintille
  float graze = smoothstep(0.02, 0.26, abs(dot(U * vNor.x + V * vNor.y, I)));
  float F = fresnel(cosI, 1.0, 1.52) * mix(0.25, 1.0, graze);

  // pellicule irisée, très fine
  float film = cosI * 1.9 + s * 1.5 + p.y * 0.35;
  vec3 irid = 0.62 + 0.38 * cos(6.2831853 * (film + vec3(0.0, 0.33, 0.67)));
  vec3 spec = studio(near3(R, vPos)) * mix(vec3(1.0), irid, 0.34 * (1.0 - uDay * 0.5));

  vec3 body = vec3(0.0);
  float firstPath = 0.0;
  vec3 iors = vec3(1.492, 1.516, 1.548);
  vec3 sigma = -log(clamp(mix(vec3(1.0), tint * 0.92 + 0.06, uTintAmount), 0.02, 0.995));
  for (int c = 0; c < 3; c++) {
    float ior = c == 0 ? iors.r : (c == 1 ? iors.g : iors.b);
    vec3 dw = refract(I, N, 1.0 / ior);
    vec3 d = vec3(dot(dw, U), dot(dw, V), dot(dw, T));
    vec2 q = p - n2 * 1e-4;
    float path = 0.0;
    float along = 0.0;
    float thr = 1.0;
    float acc = 0.0;
    float sg = c == 0 ? sigma.r : (c == 1 ? sigma.g : sigma.b);
    for (int b = 0; b < BOUNCES; b++) {
      float tm = 1e5;
      vec2 nn = vec2(1.0, 0.0);
      for (int i = 0; i < 8; i++) {
        float dn = dot(N8[i], d.xy);
        if (dn > 1e-4) {
          float t = (H8(i, ab) - dot(N8[i], q)) / dn;
          if (t < tm) { tm = t; nn = N8[i]; }
        }
      }
      tm = max(tm, 0.0);
      q += d.xy * tm;
      path += tm;
      along += d.z * tm;
      if (b == 0 && c == 1) firstPath = tm;
      float ct = clamp(dot(nn, d.xy), 0.0, 1.0);
      float fo = fresnel(ct, ior, 1.0);
      if (fo < 0.999) {
        vec3 o = refract(d, vec3(-nn, 0.0), ior);
        vec3 ow = normalize(U * o.x + V * o.y + T * o.z);
        vec3 L = env(ow, 1.5);
        float fw = dot(ow, I);
        if (fw > 0.0) {
          float k = smoothstep(0.0, 0.35, fw);
          L = L * (1.0 - k * uDay) + behind(vPos, ow, 7.0) * k;
        }
        float a = exp(-sg * path * 0.9);
        acc += thr * (1.0 - fo) * (c == 0 ? L.r : (c == 1 ? L.g : L.b)) * a;
      }
      thr *= fo;
      if (thr < 0.02) break;
      d = reflect(d, vec3(nn, 0.0));
      q -= nn * 1e-4;
    }
    // dernier rebond : on ne perd pas l'énergie restante, elle prend la couleur de la masse
    acc += thr * exp(-sg * path) * 0.05;
    if (c == 0) body.r = acc; else if (c == 1) body.g = acc; else body.b = acc;
  }

  // la masse retient un peu de lumière teintée : cristal, pas vitre
  float mass = 1.0 - exp(-firstPath * 1.15);
  vec3 glow = tint * uGlow * (0.35 + 0.65 * mass) * (0.72 + 0.5 * strip);

  // le reflet blanc qui voyage : un trait net sur l'arête du logo, un voile doux sur la grande face
  float ds = abs(fract(s - uSweep + 0.5) - 0.5);
  float run = exp(-ds * ds * 620.0);
  float wide = exp(-ds * ds * 130.0);
  float corner = smoothstep(0.86, 0.995, dot(n2, vec2(-S2, -S2)));
  float bevels = edge * 0.6 + smoothstep(0.9, 0.99, abs(n2.x * n2.y) * 2.0) * 0.35;
  float sheen = step(n2.y, -0.5) * exp(-pow((p.x + ab.x * 0.55) / (ab.x * 0.55), 2.0));
  vec3 glint = vec3(1.0, 0.985, 1.0) * (run * (corner * 3.4 + bevels) + wide * (corner * 0.55 + sheen * 0.16));

  vec3 col = body * (1.0 - F) + spec * F + glow + glint * (1.0 - uDay * 0.55);

  // lecture graphique : aplat du logo, sans matière
  float soft = smoothstep(0.0, 0.9, across);
  vec3 flatCol = tint * mix(1.18, 0.62 + 0.5 * soft, 1.0 - strip) + glint * 0.55 + spec * F * 0.35;
  col = mix(col, flatCol, uFlat);

  // micro-gravure à l'intérieur de la petite boucle
  if (uEngraveOn > 0.0) {
    float u0 = (s - 0.405) / 0.135;
    float v0 = (p.y / (ab.y - uBevel)) * 0.5 + 0.5;
    if (n2.x < -0.9 && u0 > 0.0 && u0 < 1.0) {
      float e = texture(uEngrave, vec2(u0, v0)).r;
      col = mix(col, col * 0.4 + vec3(0.75, 0.72, 0.85) * (0.25 + 0.75 * run), e * 0.75 * uEngraveOn);
    }
  }

  if (uWordsAt.x > 0.0 && n2.y < -0.5) {
    float wv = p.x / 0.78;
    if (abs(wv) < 0.5) {
      vec2 wt = vec2(s * uWordsAt.y - uWordsAt.z, 0.5 - wv);
      float w = texture(uWords, wt).r;
      float halo = textureLod(uWords, wt, 4.5).r;
      col = mix(col, mix(vec3(1.9, 1.75, 2.2), vec3(0.10, 0.03, 0.62), uDay), w * uWordsAt.x);
      col += tint * halo * 1.3 * uWordsAt.x * (1.0 - uDay);
    }
  }

  // cristallisation le long du tracé
  float sg0 = fract(s - uGrowFrom);
  float g = smoothstep(0.0, uGrow.y, uGrow.x - sg0);
  float front = exp(-pow((uGrow.x - sg0 - uGrow.y * 0.5) / 0.022, 2.0)) * step(0.001, uGrow.x) * step(uGrow.x, 1.2);
  col += (tint * 2.0 + 0.9) * front * 1.4;
  float al = clamp(g, 0.0, 1.0) * uOpacity;
  if (al < 0.004) discard;
  col = max(col, 0.0);
  col /= 1.0 + max(col.r, max(col.g, col.b));
  outColor = vec4(col * al, al);
}
`;

export const ACCENT_VERT = /* glsl */ `
precision highp float;
in vec3 position;
in vec3 normal;
in vec2 aInfo;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
centroid out vec3 vPos;
centroid out vec3 vN;
centroid out vec2 vInfo;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vPos = w.xyz;
  vN = mat3(modelMatrix) * normal;
  vInfo = aInfo;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const ACCENT_FRAG = /* glsl */ `
precision highp float;
precision highp sampler2D;
centroid in vec3 vPos;
centroid in vec3 vN;
centroid in vec2 vInfo;
layout(location = 0) out vec4 outColor;
uniform vec3 cameraPosition;
uniform sampler2D uEnv;
uniform float uAccent;
uniform float uDay;
${STUDIO_GLSL}
${EQUIRECT_GLSL}
void main() {
  vec3 N = normalize(vN);
  vec3 I = normalize(vPos - cameraPosition);
  float c = clamp(-dot(N, I), 0.0, 1.0);
  float F = (0.04 + 0.6 * pow(1.0 - c, 4.0)) * smoothstep(0.0, 0.5, c);
  vec3 a = vec3(0.036, 0.018, 0.80);
  vec3 b = vec3(0.814, 0.044, 0.896);
  float t = vInfo.x;
  // les filets du logo vont du bleu au magenta
  vec3 tint = mix(a, b, smoothstep(0.1, 0.95, t));
  vec3 refr = refract(I, N, 1.0 / 1.5);
  vec3 body = textureLod(uEnv, dirToUv(refract(refr, -N, 1.5)), 2.0).rgb * (tint + 0.1);
  vec3 col = body + studio(reflect(I, N)) * F + tint * mix(0.62, 0.2, uDay) * (0.5 + 0.5 * c);
  float ends = smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.9, t);
  float al = uAccent * mix(0.35, 1.0, ends);
  col /= 1.0 + max(col.r, max(col.g, col.b));
  outColor = vec4(col * al, al);
}
`;
