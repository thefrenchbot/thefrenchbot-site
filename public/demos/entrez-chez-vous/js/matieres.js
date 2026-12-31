// Matières. Chaque surface est un MeshStandardMaterial auquel on greffe :
//   – les lightmaps précalculées (pièce vide, meublée, fermée) et leur fondu ;
//   – un soleil temps réel à pénombre variable ;
//   – l'état « papier » : avant la lumière, tout est blanc ou encre, sans relief.
import * as THREE from '../vendor/three-r187.min.js';
import { OMBRE, RENDU, FORMES } from './shaders.js';
import { PIECE, QUALITE } from './config.js';

const { ShaderChunk } = THREE;
const v3 = (...a) => new THREE.Vector3(...a);

// Uniformes communs : un seul objet, partagé par toutes les matières.
export const U = {
  uOmbreTex: { value: null }, uOmbreMM: { value: null }, uOmbreMat: { value: new THREE.Matrix4() }, uSoleil: { value: new THREE.Matrix3() },
  uOmbre: { value: new THREE.Vector4(12, 40, .04, .3) }, uTexel: { value: .004 }, uGrain: { value: 0 },
  uPas: { value: new THREE.Vector2(QUALITE.recherche, QUALITE.filtre) },
  uRendu: { value: v3(1, 2, 0) }, uLook: { value: new THREE.Vector2(1.4, 1.2) }, uBlancs: { value: v3(.96, 1, 1.04) },
  uJour: { value: 0 }, uMurs: { value: 0 }, uPoche: { value: 0 }, uTrait: { value: 0 },
  uToit: { value: 0 }, uPlat: { value: v3(.42, .44, .46) }, uTeinte: { value: 0 },
  uBeton: { value: 0 }, uTerrasse: { value: 0 }, uParquet: { value: 0 },
  uSonde: { value: null }, uSondePos: { value: v3() }, uSondeRange: { value: 1 },
  uPieces: { value: [] },                       // x, z, rayon, avancée de chaque meuble : ombres de contact
  uArt: { value: new THREE.Vector4() },         // canapé, bibliothèque en place, tableau en place, ensemble du mobilier
  uObjets: { value: 0 },
  uVoiles: { value: [new THREE.Vector4(), new THREE.Vector4()] },
  uTitre: { value: null }, uTitreRect: { value: new THREE.Vector4(0, 0, 1, 1) },
};
export const NB_PIECES = 8;
for (let i = 0; i < NB_PIECES; i++) U.uPieces.value.push(new THREE.Vector4(0, 0, 1, 0));

const remplacer = (src, paires) => {
  for (const [a, b] of paires) {
    if (!src.includes(a)) throw new Error('Shader Three.js modifié, morceau introuvable : ' + a.slice(0, 60));
    src = src.replace(a, () => b);
  }
  return src;
};

// ------------------------------------------------------------------ sommets
const SOMMET_ENTETE = /* glsl */`
#include <common>
varying vec3 vP;          // position dans le monde
varying vec3 vN0;         // normale géométrique dans le monde
varying float vMeuble;    // avancée du meuble le plus proche
#ifdef COUPE
varying float vHaut;      // hauteur finale, avant extrusion
#endif
uniform vec4 uPieces[${NB_PIECES}], uArt;
#ifdef UV_MATIERE
varying vec2 vUvM;
#endif
#ifdef LM_ATLAS
attribute vec2 lum;
varying vec2 vUvL;
#endif
#ifdef TEINTE_SOMMET
attribute vec4 teinte;
varying vec3 vTeinte;
#endif
${FORMES}`;

const SOMMET_CORPS = /* glsl */`
#include <project_vertex>
{
  vec4 w = modelMatrix * vec4(transformed, 1.);
  vP = w.xyz;
  vN0 = normalize(mat3(modelMatrix) * objectNormal);
  float a = .04, b = .04 * uArt.w;
  for (int i = 0; i < ${NB_PIECES}; i++) {
    vec4 q = uPieces[i];
    vec2 d = (w.xz - q.xy) / q.z;
    float g = exp(-dot(d, d));
    a += g; b += g * q.w;
  }
  vMeuble = b / a;
  #ifdef COUPE
  vHaut = (modelMatrix * vec4(position, 1.)).y;
  #endif
}
#ifdef UV_MATIERE
vUvM = uv * 14.;
#endif
#ifdef LM_ATLAS
vUvL = lum;
#endif
#ifdef TEINTE_SOMMET
vTeinte = teinte.rgb;
#endif`;

// ------------------------------------------------------------------ fragments
const FRAGMENT_ENTETE = /* glsl */`
#include <common>
varying vec3 vP;
varying vec3 vN0;
varying float vMeuble;
#ifdef COUPE
varying float vHaut;
#endif
uniform float uJour, uToit, uTeinte, uMurs, uPoche, uTrait;
uniform vec3 uPlat;
uniform vec4 uArt;
uniform float uObjets;
#ifdef UV_MATIERE
varying vec2 vUvM;
uniform vec4 uTuile;     // échelle et décalage de la texture
#endif
#ifdef TEXTURE
uniform sampler2D uTexC, uTexN;
uniform vec3 uRelief;     // relief, facteur et décalage de rugosité
#endif
#ifdef TEINTE_SOMMET
varying vec3 vTeinte;
#endif
#ifdef LM_ATLAS
varying vec2 vUvL;
#endif
#ifdef LM_PLAN
uniform vec4 uCarte, uCarteA;   // monde (x, z) -> lightmap
#endif
#if defined(LM_ATLAS) || defined(LM_PLAN)
#define LM
uniform sampler2D lmA, lmB, lmC;
uniform vec3 uPortee;
#endif
#ifdef LAMES
varying vec4 vBois;
varying vec2 vLame;
#endif
#ifdef COULE
uniform float uCoule;
#endif
#ifdef VIENT
uniform float uVient;
#endif
#ifdef TITRE
uniform sampler2D uTitre;
uniform vec4 uTitreRect;
#endif
#ifdef USE_ENVMAP
uniform samplerCube uSonde;
uniform vec3 uSondePos;
uniform float uSondeRange;
#endif
${OMBRE}
${RENDU}

float alea(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bruit(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(alea(i), alea(i + vec2(1, 0)), f.x), mix(alea(i + vec2(0, 1)), alea(i + vec2(1, 1)), f.x), f.y);
}
float luma(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }

mat3 repere(vec3 p, vec3 n, vec2 uv) {
  vec3 q0 = dFdx(p), q1 = dFdy(p);
  vec2 s0 = dFdx(uv), s1 = dFdy(uv);
  vec3 a = cross(q1, n), b = cross(n, q0);
  vec3 t = a * s0.x + b * s1.x, c = a * s0.y + b * s1.y;
  float d = max(dot(t, t), dot(c, c));
  float k = d == 0. ? 0. : inversesqrt(d);
  return mat3(t * k, c * k, n);
}

// Éclairage indirect précalculé (E / pi). n : normale avec relief ; n0 : normale de la surface, tournée vers l'œil
vec3 indirect(vec3 n, vec3 n0) {
#ifdef LM
  #ifdef LM_PLAN
  vec2 l = uCarte.xz + vP.xz * uCarte.yw, la = uCarteA.xz + vP.xz * uCarteA.yw;
  #else
  vec2 l = vUvL, la = vUvL;
  #endif
  vec3 e = vec3(0.);
  if (uToit < 1.) {
    vec3 b = texture2D(lmB, l).rgb; b *= b * uPortee.y;
    #ifndef SANS_A
    vec3 a = texture2D(lmA, la).rgb; a *= a * uPortee.x;
    // Derrière un meuble, la lightmap meublée est noire : on ne la montre qu'une fois la pièce en place.
    float k = vMeuble;
    #ifdef MUR
    k = vP.z > -2.78 ? uArt.w : vP.x > 2.25 ? uArt.y : (abs(vP.x - .6) < .78 && abs(vP.y - 1.72) < .54) ? uArt.z : uArt.x;
    #elif defined(COULE) && !defined(COULE_SOL)
    k = vP.z < -2.44 ? uArt.y : uObjets;
    #endif
    b = mix(a, b, k);
    #endif
    b = mix(uPlat, b, uMurs);
    e = mix(vec3(luma(b)) * vec3(.985, 1., 1.02), mix(vec3(luma(b)), b, .7), uTeinte);
  }
  if (uToit > 0.) {
    vec3 c = texture2D(lmC, l).rgb; c *= c * uPortee.z;
    e = mix(e, c, uToit);
  }
#else
  // objets sans lightmap : ciel au-dessus, rebond du sol en dessous
  vec3 e = mix(vec3(.40, .385, .36), uPlat * 1.05, n.y * .5 + .5);
  #ifdef INTERIEUR
  vec3 d = mix(vec3(.17, .15, .125), vec3(.62, .62, .62), clamp(n.z * .5 + .5, 0., 1.));
  e = mix(e, d, uToit);
  #endif
  #ifdef VOILE
  e = mix(vec3(.62), vec3(1.55, 1.55, 1.52), uToit);     // le ciel entier passe à travers
  #endif
#endif
  // le relief de la matière se lit aussi à l'ombre : la lumière vient surtout de la façade
  vec3 D = normalize(vec3(0., .55, .8));
  float g = max(dot(n, D) - dot(n0, D), -.8);
  return e * max(1. + .85 * g, .15);
}
`;

const FRAGMENT_REFLETS = /* glsl */`
#include <envmap_physical_pars_fragment>
#ifdef USE_ENVMAP
vec3 reflets(vec3 v, vec3 n, float rug) {
  vec3 r = normalize(mix(reflect(-v, n), n, rug * rug * rug * rug));
  float m = ENVMAP_MAX_LOD * rug * (2. - rug);
  vec3 c = vec3(0.);
  if (uToit < 1.) c = textureLod(envMap, r, m).rgb;
  if (uToit > 0.) {
    vec3 a = (vec3(${PIECE.x0.toFixed(2)}, 0., ${PIECE.z0.toFixed(2)}) - vP) / r, b = (vec3(${PIECE.x1.toFixed(2)}, 3., ${PIECE.z1.toFixed(2)}) - vP) / r;
    vec3 f = max(a, b);
    vec3 q = vP + r * max(min(min(f.x, f.y), f.z), 0.) - uSondePos;
    c = mix(c, textureLod(uSonde, q, m).rgb, uToit);
  }
  return c;
}
#endif
`;

const FRAGMENT_COULEUR = /* glsl */`
vec3 N0 = normalize(vN0);
#ifdef DOUBLE_SIDED
N0 *= gl_FrontFacing ? 1. : -1.;
#endif
vec3 nr = vec3(.5, .5, 1.);
vec2 uvT = vec2(0.);
float encre = 0., papier = 0.;    // part d'encre à la lumière, et sur le papier
float joint = 0.;
#ifdef UV_MATIERE
uvT = vUvM * uTuile.xy + uTuile.zw;
#endif
#ifdef LAMES
// Pointe de Hongrie : une rangée de l'atlas par lame, joints ombrés
if (abs(vP.x) > ${(PIECE.x1 + .008).toFixed(3)} || vP.z > 3.08) discard;
uvT = vec2(vLame.y * sign(vBois.w - .5) + vBois.y, (vBois.x + .5 + vLame.x / .0925) / 16.);
{
  vec2 bord = vec2(.045 - abs(vLame.x), (.39598 - abs(vLame.y)) * .7071);
  vec2 px = max(fwidth(vLame), vec2(1e-5));
  vec2 j = 1. - smoothstep(vec2(.0007), vec2(.0007) + max(px * 1.2, vec2(.0011)), bord);
  j *= min(vec2(1.), .0016 / px);
  joint = max(j.x, j.y);
}
#endif
#ifdef TEXTURE
diffuseColor.rgb = texture2D(uTexC, uvT).rgb * diffuse;
nr = texture2D(uTexN, uvT).rgb;
#endif
#ifdef LAMES
diffuseColor.rgb *= (1. + (vBois.z - .5) * vec3(.20, .17, .13)) * (1. - .62 * joint);
#endif
#ifdef TEINTE_SOMMET
diffuseColor.rgb *= vTeinte;
#endif
float rug = roughness, metal = metalness;
#ifdef TEXTURE
rug = clamp(nr.z * uRelief.y + uRelief.z, .06, 1.);
#endif
float relief = 1.;
#ifdef COULE
{
  // Béton coulé : le niveau monte, encore humide à la surface
  #ifdef COULE_SOL
  float y = 1. - (vP.z - 3.08) / 2.55 + .10 * (bruit(vP.xz * 1.6) - .5) + .03 * (bruit(vP.xz * 9.) - .5), h = uCoule * 1.25 - .05;
  #else
  float y = vP.y / 3. + .035 * (bruit(vec2(vP.z * 1.7, 4.)) - .5) + .012 * (bruit(vec2(vP.z * 11., 9.)) - .5), h = uCoule * 1.12 - .03;
  #endif
  float p = smoothstep(-.004, .004, h - y);
  float eau = p * exp(-max(h - y, 0.) * 7.) * (1. - smoothstep(.82, 1., uCoule));
  diffuseColor.rgb = mix(vec3(.86, .855, .845), diffuseColor.rgb * (1. - .45 * eau), p);
  rug = mix(.92, mix(rug, .24, eau), p);
  relief = p;
}
#endif
#ifdef MUR
// joint creux : 12 mm d'ombre entre le mur et le parquet
diffuseColor.rgb *= 1. - .82 * uTeinte * (1. - smoothstep(.0115, .0135, vP.y)) * step(abs(vP.x), 4.201) * step(-2.801, vP.z);
#endif
#ifdef VIENT
diffuseColor.rgb = mix(vec3(.86, .855, .845), diffuseColor.rgb, uVient);
rug = mix(.92, rug, uVient); relief = uVient;
#endif
#ifdef VOILE
// un voile est plus opaque quand on le regarde par la tranche
diffuseColor.a = 1. - pow(.42, 1. / clamp(abs(dot(N0, normalize(cameraPosition - vP))), .16, 1.));
#endif
#ifdef COUPE
// Murs coupés : le dessus reste noir, comme le poché d'un plan
{
  float d = .55 * (vP.x + 4.5) / 9. + .45 * (3.1 - vP.z) / 6.2;
  encre = step(.5, N0.y) * step(2.9, vHaut) * smoothstep(d - .06, d + .02, uPoche * 1.1 - .06);     // de rien du tout à partout
  papier = encre;
}
#endif
#ifdef CADRE
papier = smoothstep(.3, .8, uPoche);
#endif
#ifdef TITRE
{
  vec2 t = (vP.xz - uTitreRect.xy) * uTitreRect.zw, d = step(abs(t - .5), vec2(.5));
  encre = texture2D(uTitre, t).r * d.x * d.y * step(.5, N0.y);
}
papier = encre;
float inc = encre * relief;       // une fois la dalle coulée, le titre y est incrusté en bronze
encre *= 1. - relief;
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.105, .088, .070), inc);
rug = mix(rug, .34, inc); metal = mix(metal, .85, inc); nr.xy = mix(nr.xy, vec2(.5), inc);
#endif
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.0125), encre);
rug = mix(rug, .95, encre);
`;

const FRAGMENT_NORMALE = /* glsl */`
#ifdef TEXTURE
{
  vec3 m = vec3((nr.xy * 2. - 1.) * vec2(1., -1.) * uRelief.x * relief, 0.);
  m.z = sqrt(max(1. - dot(m.xy, m.xy), .05));
  normal = normalize(repere(-vViewPosition, normal, uvT) * m);
}
#endif
#ifdef LAMES
normal = normalize(normal + (viewMatrix * vec4(vBois.w - .5, 0., fract(vBois.w * 7.3) - .5, 0.)).xyz * .012);
#endif
vec3 Nm = transformNormalByInverseViewMatrix(normal, viewMatrix);
`;

// Le soleil de Three.js, mais avec nos ombres.
const DIRECT = ShaderChunk.lights_fragment_begin.replace(
  /directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*;/,
  `
  #ifdef FEUILLAGE
  float face = dot(N0, vec3(uSoleil[0].z, uSoleil[1].z, uSoleil[2].z));
  float vis = soleilVisible(vP, face < 0. ? -N0 : N0);
  traverse = directLight.color * vis * max(-face, 0.);
  #else
  float vis = uJour > 0. ? soleilVisible(vP, N0) : 1.;
  #endif
  directLight.color *= vis;`);
if (DIRECT === ShaderChunk.lights_fragment_begin) throw new Error('Three.js : lights_fragment_begin a changé');

const INDIRECT = /* glsl */`
vec3 E = indirect(Nm, N0);
irradiance += E * PI;
#ifdef FEUILLAGE
irradiance += traverse * TRAVERSE;
#endif
#ifdef USE_ENVMAP
{
  vec3 vw = transformDirectionByInverseViewMatrix(geometryViewDir, viewMatrix);
  // les creux sombres ne reflètent pas la fenêtre
  float oc = mix(1., clamp(luma(E) * 4.5, 0., 1.), clamp(uToit + .35, 0., 1.));
  radiance += reflets(vw, Nm, material.roughness) * oc * envMapIntensity;
}
#endif
`;

const SORTIE = /* glsl */`
gl_FragColor.rgb = rendu(gl_FragColor.rgb);
#include <colorspace_fragment>
#ifdef PAPIER
if (uJour < 1.) gl_FragColor.rgb = mix(mix(vec3(1.), vec3(.1137, .1137, .1216), papier), gl_FragColor.rgb, uJour);
#endif
`;

export function habiller(mat, { defs = {}, uni = {} } = {}) {
  mat.defines = { STANDARD: '', PAPIER: '', TRAVERSE: '1.', ...defs };
  mat.userData.uni = uni;
  mat.dithering = true;
  mat.toneMapped = false;
  mat.shadowSide = THREE.FrontSide;            // sinon la lumière fuit au ras des plafonds
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, uni);
    sh.vertexShader = remplacer(sh.vertexShader, [
      ['#include <common>', SOMMET_ENTETE],
      ['#include <beginnormal_vertex>', 'vec3 objectNormal = normal, forme = position;\nformer(forme, objectNormal);'],
      ['#include <begin_vertex>', 'vec3 transformed = forme;'],
      ['#include <project_vertex>', SOMMET_CORPS],
    ]);
    sh.fragmentShader = remplacer(sh.fragmentShader, [
      ['#include <common>', FRAGMENT_ENTETE],
      ['#include <envmap_physical_pars_fragment>', FRAGMENT_REFLETS],
      ['#include <map_fragment>', FRAGMENT_COULEUR],
      ['#include <roughnessmap_fragment>', 'float roughnessFactor = rug;'],
      ['#include <metalnessmap_fragment>', 'float metalnessFactor = metal;'],
      ['#include <normal_fragment_maps>', FRAGMENT_NORMALE],
      ['#include <lights_fragment_begin>', 'vec3 traverse = vec3(0.);\n' + DIRECT],
      ['#include <lights_fragment_maps>', INDIRECT],
      ['#include <tonemapping_fragment>', ''],
      ['#include <colorspace_fragment>', SORTIE],
    ]);
  };
  return mat;
}

// Même déformation dans la passe d'ombre
export function profondeur(defs = {}, uni = {}) {
  const m = new THREE.MeshDepthMaterial({ side: defs.DOUBLE ? THREE.DoubleSide : THREE.FrontSide });
  m.defines = { ...defs };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, uni);
    sh.vertexShader = remplacer(sh.vertexShader, [
      ['#include <common>', '#include <common>\n' + FORMES],
      ['#include <begin_vertex>', 'vec3 transformed = position, nn = vec3(0., 1., 0.);\nformer(transformed, nn);'],
    ]);
  };
  return m;
}

// ------------------------------------------------------------------ le sol blanc : la page elle-même
export function matiereSol(ombreSol) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uContact: { value: ombreSol } },
    vertexShader: `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`
      varying vec3 vP;
      uniform float uJour, uMurs, uToit;
      uniform sampler2D uContact;
      ${OMBRE}
      void main() {
        vec3 c = vec3(1.);
        if (uJour > 0. && length(vP.xz - vec2(0., 1.)) < 30.) {
          float v = soleilVisible(vP, vec3(0., 1., 0.));
          vec2 u = vec2((vP.x + 12.) / 24., (vP.z + 10.8) / 24.), d = step(abs(u - .5), vec2(.5));
          float a = mix(1., textureLod(uContact, u, 0.).r, (.3 + .7 * uMurs) * d.x * d.y);
          vec3 o = mix(vec3(.800, .812, .838), vec3(1.), v);
          c = mix(vec3(1.), o * mix(vec3(.70, .705, .72), vec3(1.), a), uJour);
        }
        c += (grain(gl_FragCoord.xy + 17.) - .5) / 255.;
        gl_FragColor = vec4(c, 1.);
      }`,
  });
}

// ------------------------------------------------------------------ verre : un voile de reflets, presque rien
export function matiereVerre(uni) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { ...U, ...uni },
    vertexShader: `varying vec3 vP; varying vec2 vU; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vU = uv; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`
      varying vec3 vP; varying vec2 vU;
      uniform float uToit, uVu;
      void main() {
        vec3 v = normalize(cameraPosition - vP);
        float c = abs(v.z), f = .04 + .96 * pow(1. - c, 5.);
        f = 2. * f / (1. + f);                                  // deux faces
        vec3 r = reflect(-v, vec3(0., 0., 1.));
        // dehors, le verre reflète un ciel clair barré d'un dégradé ; dedans, la pièce est trop sombre pour s'y voir
        float bande = smoothstep(-.25, .15, sin((vP.x + vP.y * .55) * 1.05 + 1.2)) * .5 + .5;
        vec3 ciel = mix(vec3(.80, .85, .89), vec3(.98, .99, 1.), smoothstep(-.1, .7, r.y) * bande);
        float dehors = step(0., v.z);
        float a = mix(.02, clamp(min(f, .17) + .05 * bande, 0., 1.), dehors);
        a *= smoothstep(.35, 1.6, length(cameraPosition - vP));   // on passe au travers sans buée
        // tranche légèrement verte
        vec2 e = min(vU, 1. - vU) * vec2(2.8, 3.);
        float t = 1. - smoothstep(.004, .012, min(e.x, e.y));
        gl_FragColor = vec4(mix(ciel, vec3(.55, .68, .64), t * .6), max(a, t * .35) * uVu);
      }`,
  });
}
