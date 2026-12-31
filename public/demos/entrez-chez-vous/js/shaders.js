// Morceaux de GLSL partagés. Ils se greffent sur MeshStandardMaterial : le BRDF reste celui de Three.js.

// ------------------------------------------------------------------ soleil
// Ombres à pénombre variable : nettes au contact, douces au loin, comme en vrai.
export const OMBRE = /* glsl */`
uniform highp sampler2D uOmbreTex, uOmbreMM;
uniform mat4 uOmbreMat;
uniform mat3 uSoleil;     // repère du soleil : droite, haut, vers le soleil
uniform vec4 uOmbre;      // largeur du cadre (m), profondeur (m), tangente du demi-angle solaire, rayon maxi (m)
uniform float uTexel;     // taille d'un texel (m)
uniform float uGrain;     // décalage du grain, change à chaque image d'une pose
uniform vec4 uVoiles[2];  // voilages : gauche, droite, hauteur, plis par mètre
uniform ivec2 uPas;       // échantillons : recherche, filtre

float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }

vec2 vogel(int i, int n, float a0) {
  float r = sqrt((float(i) + .5) / float(n)), a = float(i) * 2.39996323 + a0;
  return vec2(cos(a), sin(a)) * r;
}

// Les voilages filtrent le soleil : une formule, ni texture ni grain. Plus les plis sont serrés, plus l'ombre est dense.
float filtre(vec3 p) {
  vec3 s = vec3(uSoleil[0].z, uSoleil[1].z, uSoleil[2].z);
  if (p.z > 2.55 || s.z < .05) return 1.;
  float t = (2.66 - p.z) / s.z, e = .01 + t * uOmbre.z, v = 1.;
  vec2 h = p.xy + s.xy * t;
  for (int i = 0; i < 2; i++) {
    vec4 q = uVoiles[i];
    float dans = smoothstep(-e, e, h.x - q.x) * smoothstep(-e, e, q.y - h.x) * smoothstep(-e, e, q.z - h.y);
    if (dans <= 0.) continue;
    float m = .31 * q.w * cos((h.x - q.x) * q.w * 6.2831853), c = abs(s.z - m * s.x) / sqrt(1. + m * m);
    float net = exp(-e * e * q.w * q.w * 16.);
    v *= 1. - dans * (1. - mix(.4, pow(.6, 1. / max(c, .2)), net));
  }
  return v;
}

float soleilVisible(vec3 p, vec3 n) {
  vec3 nl = uSoleil * n;
  if (nl.z < .01) return 0.;
  vec3 q = (uOmbreMat * vec4(p + n * (.003 + uTexel), 1.)).xyz;
  if (q.x <= 0. || q.x >= 1. || q.y <= 0. || q.y >= 1. || q.z >= 1.) return 1.;
  vec2 pente = clamp(nl.xy / nl.z, -4., 4.) / uOmbre.y;
  float a0 = (grain(gl_FragCoord.xy) + uGrain) * 6.2831853, biais = (.002 + uTexel) / uOmbre.y;
  // La carte min/max borne la recherche : pleine ombre certaine, ou rayon juste nécessaire
  vec4 mm = textureLod(uOmbreMM, q.xy, 0.);
  float proche = dot(mm.rg, vec2(65280., 255.)) / 65535., loin = dot(mm.ba, vec2(65280., 255.)) / 65535.;
  if (loin < q.z - biais - (abs(pente.x) + abs(pente.y)) * (uOmbre.w + uOmbre.x / 64.)) return 0.;
  float R = clamp((q.z - proche) * uOmbre.y * uOmbre.z * 1.25, uTexel, uOmbre.w);
  int nr = R < uTexel * 8. ? 6 : uPas.x;
  float som = 0., nb = 0.;
  for (int i = 0; i < nr; i++) {
    vec2 o = vogel(i, nr, a0) * R;
    float ref = q.z + dot(pente, o) - biais;
    float z = textureLod(uOmbreTex, q.xy + o / uOmbre.x, 0.).r;
    if (z < ref) { som += ref - z; nb += 1.; }
  }
  if (nb < .5) return filtre(p);                        // plein soleil
  if (nb > float(nr) - .5) return 0.;                   // pleine ombre : seul le bord coûte cher
  float r = clamp(som / nb * uOmbre.y * uOmbre.z, uTexel * 1.25, uOmbre.w), s = 0.;
  for (int i = 0; i < uPas.y; i++) {
    vec2 o = vogel(i, uPas.y, a0) * r;
    s += step(q.z + dot(pente, o) - biais, textureLod(uOmbreTex, q.xy + o / uOmbre.x, 0.).r);
  }
  return s / float(uPas.y) * filtre(p);
}
`;

// ------------------------------------------------------------------ rendu
// Dehors : neutre et lumineux, les blancs restent blancs. Dedans : courbe filmique AgX.
export const RENDU = /* glsl */`
uniform vec3 uRendu;      // exposition dehors, exposition dedans, mélange
uniform vec2 uLook;       // contraste et saturation, dedans
uniform vec3 uBlancs;     // balance des blancs, dedans

vec3 neutre(vec3 c) {
  float x = min(c.r, min(c.g, c.b));
  c -= x < .08 ? x - 6.25 * x * x : .04;
  float p = max(c.r, max(c.g, c.b));
  if (p < .76) return c;
  float q = 1. - .0576 / (p + .24 - .76);
  c *= q / p;
  return mix(c, vec3(q), 1. - 1. / (.15 * (p - q) + 1.));
}

vec3 agx(vec3 c) {         // même courbe que l'AgX de Blender (primaires Rec. 2020)
  const mat3 A = mat3(.54481208, .14041935, .08881714, .37379744, .75410778, .17885976, .08138096, .10539675, .73231543);
  const mat3 B = mat3(1.12710058, -.14132976, -.14132976, -.11060664, 1.15782370, -.11060664, -.01649394, -.01649394, 1.25193641);
  const mat3 C = mat3(1.6605, -.1246, -.0182, -.5876, 1.1329, -.1006, -.0728, -.0083, 1.1187);
  c = clamp((log2(max(A * c, 1e-10)) + 12.47393) / 16.5, 0., 1.);
  vec3 x2 = c * c, x4 = x2 * x2;
  c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + .4298 * x2 + .1191 * c - .00232;
  c = pow(max(c, vec3(0.)), vec3(uLook.x));                          // contraste
  c = mix(vec3(dot(c, vec3(.2627, .678, .0593))), c, uLook.y);       // saturation
  return C * pow(max(B * c, vec3(0.)), vec3(2.2));
}

vec3 rendu(vec3 c) {
  if (uRendu.z <= 0.) return clamp(neutre(c * uRendu.x), 0., 1.);
  if (uRendu.z >= 1.) return clamp(agx(c * uRendu.y * uBlancs), 0., 1.);
  return clamp(mix(neutre(c * uRendu.x), agx(c * uRendu.y * uBlancs), uRendu.z), 0., 1.);
}
`;

// ------------------------------------------------------------------ déformations (partagées avec la passe d'ombre)
export const FORMES = /* glsl */`
#ifdef MONTE
// Les murs montent en vague, depuis l'angle où le trait s'est refermé.
uniform float uMurs;
float monte(vec2 p) {
  float d = .55 * (p.x + 4.5) / 9. + .45 * (3.1 - p.y) / 6.2;
  float t = clamp(uMurs * 1.75 - d * .75, 0., 1.);
  return t * t * t * (t * (t * 6. - 15.) + 10.);
}
#endif

#ifdef TAPIS
uniform vec3 uRoule;      // position du rouleau (0 roulé, 1 à plat), hauteur, longueur
#endif

#ifdef LAMES
attribute vec4 aLame;     // x, z, retard, sens de la coupe
attribute vec4 aBois;     // rangée dans l'atlas, décalage, teinte, hasard
uniform float uParquet;
varying vec4 vBois;
varying vec2 vLame;
#endif

void former(inout vec3 p, inout vec3 n) {
#ifdef MONTE
  vec4 w = modelMatrix * vec4(p, 1.);
  p.y = w.y * monte(w.xz) - modelMatrix[3].y;             // depuis le sol, où que soit le pivot
#endif
#ifdef TAPIS
  float L = uRoule.z, u = p.x + L * .5, s = L * uRoule.x, e = .0235;
  if (u > s && uRoule.x < 1.) {
    float r0 = .035, R = sqrt(r0 * r0 + e * (L - s) / PI);
    float r = sqrt(max(r0 * r0, R * R - e * (u - s) / PI));
    float a = (R - r) * 6.2831853 / e, q = r - p.y;
    p.x = s - L * .5 + sin(a) * q;
    p.y = R - cos(a) * q;
    n = vec3(n.x * cos(a) - n.y * sin(a), n.x * sin(a) + n.y * cos(a), n.z);
  }
  p.y += uRoule.y;
#endif
#ifdef LAMES
  float t = clamp((uParquet * 1.28 - aLame.z) / .28, 0., 1.);
  float k = 1. - pow(1. - t, 3.), h = 1. - k;
  vBois = aBois;
  vLame = vec2(p.x, p.z) * .70710678;                   // largeur, longueur (m) dans le repère de la lame
  vLame.y *= 2.;
  float al = (aBois.w - .5) * h;
  p *= smoothstep(0., .22, t);
  p.y += h * (.75 + .5 * aBois.w) + p.z * al * 1.6 + p.x * al * 5.;
  p.x += p.z * aLame.w;
  p.xz += aLame.xy;
#endif
}
`;
