// La caméra suit une seule trajectoire, du plan vu de dessus jusqu'au salon à hauteur d'œil.
// Chaque clé fixe un point visé, un angle et un recul ; une courbe monotone les relie, sans à-coup ni dépassement.
import * as THREE from '../vendor/three-r187.min.js';
import { borne, lisse, mix } from './etat.js';

const rad = Math.PI / 180;

// p : progression (0–100). Cadrage par l'emprise (l × h en mètres à faire tenir) ou par position explicite.
// dx, dy : décentrement en part d'écran, pour laisser respirer la légende.
// champ : demi-largeur maximale (tangente). Au-delà, un bout de lampe et trois feuilles d'olivier entrent par les bords.
// Deux jeux : paysage et portrait, mélangés pour les formats intermédiaires.
const PAYSAGE = [
  { p: 0, t: [0, 0, 5], el: 90, az: 0, fov: 16, l: 1, h: 1 },            // calées sur le titre de la page
  { p: 3.5, t: [0, 0, 5], el: 90, az: 0, fov: 16, l: 1, h: 1 },
  { p: 21, t: [.1, 0, .82], el: 90, az: 0, fov: 16, l: 13.6, h: 11.6, dx: 0.075 },
  { p: 25, t: [.1, 0, .82], el: 86, az: 3, fov: 17, l: 13.5, h: 11.5, dx: 0.075 },
  { p: 36, t: [.25, .5, .9], el: 52, az: 24, fov: 22, l: 15, h: 11.4, dx: 0.085 },
  { p: 46, t: [.35, .7, .9], el: 43, az: 32, fov: 24, l: 14.4, h: 10.4, dx: 0.090 },
  { p: 57, t: [.3, .7, .8], el: 41, az: 22, fov: 26, l: 13.6, h: 9.8, dx: 0.090 },
  { p: 68, t: [.2, .8, .7], el: 36, az: 8, fov: 28, l: 13, h: 9.2, dx: 0.080 },
  { p: 77, pos: [-1.6, 5.2, 14.2], t: [-.5, 1.0, .4], fov: 32, dx: .06 },
  { p: 85, pos: [-2.5, 1.95, 7.9], t: [-1.1, 1.35, .2], fov: 38 },
  { p: 91, pos: [-2.95, 1.55, 4.1], t: [.4, 1.28, -.7], fov: 43 },
  { p: 96, pos: [-3.02, 1.45, 1.95], t: [1.5, 1.17, -.5], fov: 46, champ: .772 },
  { p: 100, pos: [-3.05, 1.42, 1.45], t: [1.6, 1.14, -.45], fov: 46, champ: .772 },
];
const PORTRAIT = [
  { p: 0, t: [0, 0, 5], el: 90, az: 0, fov: 16, l: 1, h: 1 },
  { p: 3.5, t: [0, 0, 5], el: 90, az: 0, fov: 16, l: 1, h: 1 },
  { p: 21, t: [.35, 0, .9], el: 90, az: 0, fov: 16, l: 12.6, h: 13, dy: 0.080 },
  { p: 25, t: [.35, 0, .9], el: 86, az: 3, fov: 17, l: 12.5, h: 13, dy: 0.080 },
  { p: 36, t: [.25, .4, .9], el: 54, az: 28, fov: 22, l: 11.6, h: 14, dy: 0.080 },
  { p: 46, t: [.2, .5, .9], el: 46, az: 38, fov: 25, l: 11.9, h: 14, dy: 0.080 },
  { p: 57, t: [.1, .5, .8], el: 45, az: 28, fov: 28, l: 11.6, h: 13, dy: 0.080 },
  { p: 68, t: [0, .6, .7], el: 40, az: 10, fov: 32, l: 11, h: 12, dy: 0.080 },
  { p: 77, pos: [-1.6, 5.2, 14.2], t: [-.7, 1.0, .4], fov: 44, dy: 0.060 },
  { p: 85, pos: [-2.6, 1.95, 8.0], t: [-1.3, 1.4, .2], fov: 54 },
  { p: 91, pos: [-3.05, 1.6, 4.2], t: [.2, 1.25, -.7], fov: 62 },
  { p: 96, pos: [-3.3, 1.5, 2.0], t: [1.5, 1.12, -.4], fov: 67 },
  { p: 100, pos: [-3.35, 1.48, 1.6], t: [1.6, 1.08, -.4], fov: 68 },
];

function resoudre(cles, aspect) {
  let prec = 0;
  return cles.map((k) => {
    const o = { p: k.p / 100, tx: k.t[0], ty: k.t[1], tz: k.t[2], fov: k.fov, dx: k.dx || 0, dy: k.dy || 0 };
    if (k.champ) o.fov = mix(Math.min(k.fov, 2 * Math.atan(k.champ / aspect) / rad), k.fov, lisse(2.2, 2.37, aspect));   // en 21:9, tout le monde tient
    if (k.pos) {
      const d = [k.pos[0] - k.t[0], k.pos[1] - k.t[1], k.pos[2] - k.t[2]], r = Math.hypot(...d);
      o.r = Math.log(r); o.el = Math.asin(d[1] / r) / rad; o.az = -Math.atan2(d[0], d[2]) / rad;
      while (o.az - prec > 180) o.az -= 360; while (o.az - prec < -180) o.az += 360;
    } else {
      const v = Math.tan(k.fov * rad / 2);
      o.r = Math.log(Math.max(k.h / (2 * v), k.l / (2 * v * aspect))); o.el = k.el; o.az = k.az;
    }
    prec = o.az; return o;
  });
}

// Interpolation cubique monotone (Fritsch–Carlson)
function courbe(x, y) {
  const n = x.length, d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  m[0] = 0; m[n - 1] = 0;
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) { m[i] = 0; continue; }
    const a = x[i] - x[i - 1], b = x[i + 1] - x[i], w1 = 2 * b + a, w2 = b + 2 * a;
    m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  }
  return (t) => {
    let i = 0; while (i < n - 2 && t > x[i + 1]) i++;
    const h = x[i + 1] - x[i], s = borne((t - x[i]) / h), s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * y[i] + (s3 - 2 * s2 + s) * h * m[i] + (3 * s2 - 2 * s3) * y[i + 1] + (s3 - s2) * h * m[i + 1];
  };
}

export function creerCamera() {
  const cam = new THREE.PerspectiveCamera(16, 1, .1, 200);
  cam.rotation.order = 'YXZ';
  let f = null; const K = ['tx', 'ty', 'tz', 'fov', 'r', 'el', 'az', 'dx', 'dy'];
  return {
    cam,
    // titre : échelle (px/m) et point visé, mesurés sur le <h1>
    cadrer(l, h, titre) {
      const aspect = l / h, a = resoudre(PAYSAGE, aspect), b = resoudre(PORTRAIT, aspect), q = lisse(.62, 1.25, aspect);
      for (const c of [a, b]) for (const i of [0, 1]) Object.assign(c[i], { tx: titre.x, tz: titre.z, r: Math.log(h / (2 * Math.tan(c[i].fov * rad / 2) * titre.ppm)) });
      f = {}; for (const k of K) f[k] = courbe(a.map((o) => o.p), a.map((o, i) => mix(b[i][k], o[k], q)));
      cam.aspect = aspect;
    },
    // cadre : portion de l'écran où l'image doit tenir (échelle, centre x, centre y en coordonnées -1..1)
    // regard : léger pas de côté à la souris ; sous : décalage d'une fraction de pixel, pour l'affinage
    placer(p, cadre, regard, sous) {
      const o = {}; for (const k of K) o[k] = f[k](p);
      const r = Math.exp(o.r), e = o.el * rad, y = -o.az * rad;
      cam.position.set(o.tx + r * Math.sin(y) * Math.cos(e), o.ty + r * Math.sin(e), o.tz + r * Math.cos(y) * Math.cos(e));
      cam.rotation.set(-e, y, 0);
      if (regard && (regard.x || regard.y)) {
        const a = regard.x * .055, b = regard.y * -.03;        // on se décale, l'œil reste sur le même point
        cam.position.x += Math.cos(y) * a; cam.position.z -= Math.sin(y) * a; cam.position.y += b;
        cam.rotation.set(-e - b / r, y + a / r * .55, 0);
      }
      cam.fov = o.fov; cam.near = Math.max(.05, r * .12 - .9); cam.far = r + 160;
      cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      // décentrement, comme une chambre photographique : le sujet se décale sans se déformer
      const m = cam.projectionMatrix.elements;
      m[0] *= cadre.s; m[5] *= cadre.s; m[8] = sous[0] - cadre.x - o.dx * 2; m[9] = sous[1] - cadre.y - o.dy * 2;
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      return o;
    },
  };
}
