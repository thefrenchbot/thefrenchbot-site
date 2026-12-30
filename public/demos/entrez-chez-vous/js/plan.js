// Le plan. Un seul geste : le soulignement du titre s'allonge des deux côtés, tourne aux angles de la
// terrasse, remonte, ferme la maison ; chaque fois que la plume passe une jonction, un trait en part.
import * as THREE from '../vendor/three-r187.min.js';
import { MURS, LIGNE, PORTE, VERRIERE, VITRES, TITRE } from './config.js';
import { U } from './matieres.js';

const V = .058;                    // durée de tracé d'un mètre (part de la séquence)
const GROS = .026, FIN = .011;     // graisses, en mètres
const ENC = 1, GRIS = .46;         // encre pleine, gris de dessin

const arc = (cx, cz, r, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => {
  const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
});
const cadre = (x0, z0, x1, z1, r = 0, rot = 0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2) => {
  let p;
  if (!r) p = [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]];
  else {
    const q = Math.PI / 2;
    p = [...arc(x1 - r, z0 + r, r, -q, 0, 6), ...arc(x1 - r, z1 - r, r, 0, q, 6), ...arc(x0 + r, z1 - r, r, q, 2 * q, 6), ...arc(x0 + r, z0 + r, r, 2 * q, 3 * q, 6)];
    p.push(p[0]);
  }
  if (!rot) return p;
  const c = Math.cos(rot), s = Math.sin(rot);
  return p.map(([x, z]) => [cx + (x - cx) * c + (z - cz) * s, cz - (x - cx) * s + (z - cz) * c]);
};

// t0 : instant où la plume attaque le trait ; v : vitesse relative
export function traits(titre) {
  const { x0, x1, z0, z1 } = MURS, L = [], demi = titre.largeur / 2;
  const add = (pts, t0, o = {}) => L.push({ pts, t0, g: GROS, c: ENC, v: 1, tiret: 0, groupe: 0, ...o });
  // la ligne du titre, déjà là
  add([[titre.x0, LIGNE], [titre.x1, LIGNE]], -1, { g: TITRE.epaisseur, deja: true });
  const cote = x1 - demi;                                     // du bout du titre à l'angle
  const quand = (z) => (cote + (LIGNE - z)) * V;              // passage de la plume à la hauteur z
  for (const s of [-1, 1]) add([[s * demi, LIGNE], [s * x1, LIGNE], [s * x1, z0], [0, z0]], 0, { g: GROS });
  // refends : nu intérieur, partis de la façade
  const tf = quand(z1), tn = quand(z0);
  add([[-4.2, z1], [-4.2, -2.8], [PORTE.x0, -2.8]], tf + .01);
  add([[4.2, z1], [4.2, -2.8], [PORTE.x1, -2.8]], tf + .01);
  for (const x of [PORTE.x0, PORTE.x1]) add([[x, z0], [x, -2.8]], tn + .05);
  // façade : seuil, rails, vantaux
  add([[x0, z1], [0, z1]], tf, { g: FIN }); add([[x1, z1], [0, z1]], tf, { g: FIN });
  VITRES.forEach((v, i) => {
    add([[v.x0 + .02, v.z - .028], [v.x1 - .02, v.z - .028]], tf + .05 + i * .03, { g: FIN });
    add([[v.x0 + .02, v.z + .028], [v.x1 - .02, v.z + .028]], tf + .05 + i * .03, { g: FIN });
    for (const x of [v.x0 + .02, v.x1 - .02]) add([[x, v.z - .028], [x, v.z + .028]], tf + .08 + i * .03, { g: FIN });
  });
  // porte et son débattement
  add([[PORTE.x0 + .02, -2.8], [PORTE.x0 + .02, -1.85]], tn + .08, { g: FIN * 1.4 });
  add(arc(PORTE.x0, -2.8, .95, Math.PI / 2, 0), tn + .13, { g: FIN * .8, c: GRIS, v: 1.6 });
  // au-dessus du plan de coupe : verrière et débord de toiture, en tirets
  add([[VERRIERE, -2.8], [VERRIERE, 3.1]], tn + .06, { g: FIN * .8, c: GRIS, tiret: .16, v: 2 });
  add([[x0, 3.55], [VERRIERE, 3.55]], tf + .10, { g: FIN * .8, c: GRIS, tiret: .16, v: 2 });
  // foyer, banquette, bibliothèque
  add([[4.49, -1.05], [4.2, -1.05]], tn + .02, { g: FIN }); add([[4.49, .85], [4.2, .85]], tn - .05, { g: FIN });
  add([[4.2, 2.35], [3.74, 2.35], [3.74, -2.46]], tf + .10, { g: FIN });
  const m = { groupe: 1, g: FIN * .9, c: GRIS };
  add(cadre(2.32, -2.8, 4.2, -2.46), tn + .04, { ...m });
  for (const x of [2.95, 3.57]) add([[x, -2.8], [x, -2.46]], tn + .12, { ...m });
  // mobilier
  const t = tn + .02;
  add(cadre(-1.10, -1.65, 2.60, 1.05), t, { ...m, g: FIN * .7, v: 2.4 });
  add(cadre(-.875, -2.5, 2.075, -1.46, .07), t + .04, { ...m, v: 2.2 });
  add([[-.875, -2.33], [2.075, -2.33]], t + .10, { ...m, v: 2 });
  for (const x of [-.685, .172, 1.028, 1.885]) add([[x, -2.33], [x, -1.46]], t + .13, { ...m, v: 2 });
  add(arc(.72, -.38, .5, -Math.PI / 2, Math.PI * 1.5, 64), t + .07, { ...m, v: 2 });
  add(arc(1.30, .05, .3, -Math.PI / 2, Math.PI * 1.5, 48), t + .11, { ...m, v: 2 });
  for (const [x, z, r] of [[-.28, 1.02, 156], [1.72, 1.22, 200]]) {
    const a = r * Math.PI / 180;
    add(cadre(x - .36, z - .39, x + .36, z + .39, .06, a, x, z), t + .10, { ...m, v: 2 });
    add(cadre(x - .31, z - .28, x + .31, z - .22, 0, a, x, z), t + .16, { ...m, v: 2 });
  }
  add(arc(-1.32, -2.2, .23, 0, Math.PI * 2, 40), t + .10, { ...m, v: 1.6 });
  add([[-1.46, -2.2], [-1.18, -2.2]], t + .16, { ...m }); add([[-1.32, -2.34], [-1.32, -2.06]], t + .17, { ...m });
  // l'olivier : couronne irrégulière et charpentières
  const cour = Array.from({ length: 97 }, (_, i) => {
    const a = i / 96 * Math.PI * 2, r = 1.16 + .07 * Math.sin(a * 7) + .05 * Math.sin(a * 13 + 1);
    return [5.45 + Math.cos(a) * r, 5.05 + Math.sin(a) * r];
  });
  const arb = { groupe: 2, g: FIN * .8, c: GRIS, v: 2.4 };
  add(cour, quand(4.6), arb);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2 + .4;
    add([[5.45 + Math.cos(a) * .1, 5.05 + Math.sin(a) * .1], [5.45 + Math.cos(a + .1) * .55, 5.05 + Math.sin(a + .1) * .55], [5.45 + Math.cos(a) * .92, 5.05 + Math.sin(a) * .92]], quand(4.2) + i * .015, { ...arb, v: 1.4 });
  }
  // cotes
  const c = { groupe: 3, g: FIN * .7, c: GRIS };
  const tic = (x, z, d) => add([[x - .09, z + .09], [x + .09, z - .09]], d, { ...c, g: FIN * 1.3 });
  add([[0, -3.82], [-4.2, -3.82]], tn + .24, { ...c, v: 2.4 }); add([[0, -3.82], [4.2, -3.82]], tn + .24, { ...c, v: 2.4 });
  for (const x of [-4.2, 4.2]) { add([[x, -3.28], [x, -3.96]], tn + .32, { ...c }); tic(x, -3.82, tn + .34); }
  add([[-5.22, 0], [-5.22, -2.8]], tn + .20, { ...c, v: 2.4 }); add([[-5.22, 0], [-5.22, 2.8]], tn + .20, { ...c, v: 2.4 });
  for (const z of [-2.8, 2.8]) { add([[-4.68, z], [-5.36, z]], tn + .26, { ...c }); tic(-5.22, z, tn + .28); }
  // normalise : tout tient dans [0, 1]
  let fin = 0;
  for (const q of L) { q.long = 0; for (let i = 1; i < q.pts.length; i++) q.long += Math.hypot(q.pts[i][0] - q.pts[i - 1][0], q.pts[i][1] - q.pts[i - 1][1]); if (!q.deja) fin = Math.max(fin, q.t0 + q.long * V / q.v); }
  for (const q of L) { q.t1 = (q.t0 + q.long * V / q.v) / fin; q.t0 /= fin; }
  return L;
}

export function fabriquerPlan(L) {
  const P = [], N = [], A = [], B = [], I = [];
  for (const q of L) {
    const n = q.pts.length, base = P.length / 3; let s = 0;
    const ferme = Math.hypot(q.pts[0][0] - q.pts[n - 1][0], q.pts[0][1] - q.pts[n - 1][1]) < 1e-6;
    for (let i = 0; i < n; i++) {
      const p = q.pts[i], av = q.pts[i - 1] || (ferme ? q.pts[n - 2] : null), ap = q.pts[i + 1] || (ferme ? q.pts[1] : null);
      const u = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
      const d0 = av ? u(av, p) : u(p, ap), d1 = ap ? u(p, ap) : u(av, p);
      let nx = -(d0[1] + d1[1]), nz = d0[0] + d1[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
      const k = Math.min(2.5, 1 / Math.max(.3, nx * -d0[1] + nz * d0[0]));   // onglet
      if (i) s += Math.hypot(p[0] - q.pts[i - 1][0], p[1] - q.pts[i - 1][1]);
      const t = q.deja ? -1 : q.t0 + (q.t1 - q.t0) * (q.long ? s / q.long : 0);
      for (const c of [-1, 1]) {
        P.push(p[0], 0, p[1]); N.push(nx * k, nz * k, c);
        A.push(t, q.g / 2, q.c, q.groupe); B.push(s, q.tiret);
      }
      if (i) { const a = base + i * 2; I.push(a - 2, a - 1, a, a - 1, a + 1, a); }
    }
  }
  const g = new THREE.BufferGeometry();
  const at = (nom, d, n) => g.setAttribute(nom, new THREE.BufferAttribute(new Float32Array(d), n));
  at('position', P, 3); at('aN', N, 3); at('aA', A, 4); at('aB', B, 2); g.setIndex(I);
  const uni = { uVue: { value: 800 }, uNotes: { value: 1 }, uEp: { value: 1 }, uTrait: U.uTrait, uParquet: U.uParquet, uMurs: U.uMurs, uTerrasse: U.uTerrasse };
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: uni,
    vertexShader: /* glsl */`
      attribute vec3 aN; attribute vec4 aA; attribute vec2 aB;
      uniform float uVue, uEp;
      varying vec4 vA; varying vec2 vB, vD; varying vec3 vP;
      void main() {
        vec4 c = modelViewMatrix * vec4(position, 1.);
        float ppm = projectionMatrix[1][1] * uVue * .5 / max(-c.z, .1);      // pixels par mètre
        float w = aA.x < 0. ? mix(${(.026 / 2).toFixed(4)}, aA.y, uEp) : aA.y;    // la ligne du titre rejoint la graisse du plan
        float d = max(w * ppm, .55), e = d + .9;
        vec3 p = position + vec3(aN.x, 0., aN.y) * aN.z * e / ppm;
        vA = aA; vB = aB; vD = vec2(aN.z * e, d); vP = p;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: /* glsl */`
      uniform float uTrait, uNotes, uParquet, uMurs, uTerrasse;
      varying vec4 vA; varying vec2 vB, vD; varying vec3 vP;
      void main() {
        if (vA.x > uTrait) discard;
        float a = clamp(vD.y - abs(vD.x) + .5, 0., 1.);
        if (vB.y > 0.) { float f = fract(vB.x / vB.y); a *= smoothstep(0., .08, f) * (1. - smoothstep(.55, .63, f)); }
        // chaque trait s'efface quand la matière prend sa place
        float o = 1.;
        bool piece = vP.x > -4.21 && vP.x < 4.21 && vP.z > -2.81 && vP.z < 3.085;
        if (vA.w > 2.5) o = uNotes;
        else if (vA.w > 1.5) o = 1. - smoothstep(.15, .5, uMurs);
        else if (piece) {
          float d = clamp(length(vP.xz - vec2(-3.4, 2.9)) / 9.2, 0., 1.);
          o = 1. - smoothstep(d - .02, d + .1, uParquet * 1.25);
        } else o = 1. - smoothstep(.35, .8, uMurs) * (vP.z < 3.2 ? 1. : 0.) - step(3.2, vP.z) * smoothstep(.0, .35, uTerrasse);
        vec3 c = mix(vec3(.60, .60, .62), vec3(.1137, .1137, .1216), step(.9, vA.z));
        gl_FragColor = vec4(c, a * clamp(o, 0., 1.));
      }`,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.position.y = .004; mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.name = 'plan';
  return { mesh, uni };
}

// Cotes et nom de pièce : de vrais textes, dessinés dans la police du site puis posés à plat.
export function fabriquerNotes(renderer, uni) {
  const g = new THREE.Group();
  const poser = (lignes, x, z, h, rot = 0) => {
    const k = 128, c = document.createElement('canvas'), ctx = c.getContext('2d');
    const F = (t) => `500 ${k * t.e}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    let w = 0; for (const t of lignes) { ctx.font = F(t); w = Math.max(w, ctx.measureText(t.s).width); }
    c.width = Math.ceil(w + k * .4); c.height = Math.ceil(lignes.reduce((a, t) => a + t.e * 1.32, .2) * k);
    let y = 0;
    for (const t of lignes) { ctx.font = F(t); ctx.fillStyle = t.c; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; y += t.e * 1.32 * k; ctx.fillText(t.s, c.width / 2, y - t.e * .55 * k); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { t: { value: tex }, uNotes: uni.uNotes, uA: { value: 0 } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D t; uniform float uNotes, uA; varying vec2 u; void main(){ vec4 c = texture2D(t, u); gl_FragColor = vec4(c.rgb / max(c.a, .001), c.a * uNotes * uA); \n#include <colorspace_fragment>\n}',
    });
    tex.premultiplyAlpha = true;
    const q = new THREE.Mesh(new THREE.PlaneGeometry(h * c.width / k, h * c.height / k), m);
    q.rotation.set(-Math.PI / 2, 0, rot); q.position.set(x, .006, z); q.renderOrder = 6; g.add(q);
    return m.uniforms.uA;
  };
  const gris = '#86868b', encre = '#1d1d1f';
  const n = [
    poser([{ s: '8,40', e: 1, c: gris }], 0, -4.04, .24),
    poser([{ s: '5,60', e: 1, c: gris }], -5.44, 0, .24, Math.PI / 2),
    poser([{ s: 'Séjour', e: 1, c: encre }, { s: '47 m²', e: .8, c: gris }], -2.72, .42, .30),
  ];
  return { groupe: g, opacites: n };
}

// Le tableau du salon : le plan lui-même, encadré.
export function fabriquerTableau(L, renderer) {
  const l = 1024, h = 686, c = document.createElement('canvas'); c.width = l; c.height = h;
  const x = c.getContext('2d'), k = 56;
  x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, l, h);
  x.translate(l / 2 - .25 * k, h / 2 - 1.25 * k); x.strokeStyle = '#26262a'; x.lineCap = 'round'; x.lineJoin = 'round';
  for (const q of L) {
    if (q.groupe === 3 || q.deja) continue;
    x.globalAlpha = q.c === 1 ? 1 : .55; x.lineWidth = Math.max(1.1, q.g * k * 1.5); x.setLineDash(q.tiret ? [5, 4] : []);
    x.beginPath(); q.pts.forEach(([a, b], i) => (i ? x.lineTo(a * k, b * k) : x.moveTo(a * k, b * k))); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const n = new THREE.DataTexture(new Uint8Array([128, 128, 215, 255]), 1, 1); n.needsUpdate = true;
  return { c: t, n };
}
