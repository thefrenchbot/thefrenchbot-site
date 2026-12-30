import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { ACCENTS, RIBBON, RIBBON_COLORS } from '../data/logo-path';

/** Distance entre le point de vue « logo » (premier et dernier plan) et le plan du logo. */
export const FINAL_DISTANCE = 30;

/** Rapport épaisseur / largeur du barreau de verre. */
const SLAB = 0.52;
/** Taille du biseau, en unités du logo. */
export const BEVEL = 0.105;

type Key = keyof typeof RIBBON;

/** Interpolation cubique périodique d'un canal du tracé. u ∈ [0, 1[. */
export function channel(key: Key, u: number): number {
  const a = RIBBON[key];
  const n = a.length;
  const t = (((u % 1) + 1) % 1) * n;
  const i = Math.floor(t);
  const f = t - i;
  const p0 = a[(i - 1 + n) % n];
  const p1 = a[i % n];
  const p2 = a[(i + 1) % n];
  const p3 = a[(i + 2) % n];
  return p1 + 0.5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0)));
}

/** Point du logo (plan z = 0) à l'abscisse u, décalé de `lane` demi-largeurs vers la droite du parcours. */
export function logoPoint(u: number, lane = 0): { x: number; y: number; tx: number; ty: number } {
  const e = 1 / 720;
  const x = channel('x', u);
  const y = channel('y', u);
  let tx = channel('x', u + e) - channel('x', u - e);
  let ty = channel('y', u + e) - channel('y', u - e);
  const l = Math.hypot(tx, ty) || 1;
  tx /= l;
  ty /= l;
  const w = channel('w', u) * lane;
  return { x: x + ty * w, y: y - tx * w, tx, ty };
}

/** Place un point du logo à la profondeur `k` sur le rayon issu du point de vue final : l'anamorphose. */
export function onRay(x: number, y: number, k: number, out = new Vector3()): Vector3 {
  return out.set(x * k, y * k, FINAL_DISTANCE * (1 - k));
}

const support = (a: number, b: number, c: number, nx: number, ny: number) => {
  // demi-extension d'un rectangle chanfreiné dans la direction (nx, ny)
  const x = Math.abs(nx);
  const y = Math.abs(ny);
  return Math.max(a * x + (b - c) * y, (a - c) * x + b * y);
};

export interface Section {
  p: Vector3;
  u: Vector3;
  v: Vector3;
  t: Vector3;
  a: number;
  b: number;
}

/** Section du barreau à l'abscisse s : position, repère local, demi-dimensions. */
export function sectionAt(s: number): Section {
  const eye = new Vector3(0, 0, FINAL_DISTANCE);
  const point = (q: number, o: Vector3) => {
    const z = channel('z', q);
    const f = (FINAL_DISTANCE - z) / FINAL_DISTANCE;
    return o.set(channel('x', q) * f, channel('y', q) * f, z);
  };
  const p = point(s, new Vector3());
  const e = 1 / 480;
  const t = point(s + e, new Vector3()).sub(point(s - e, new Vector3())).normalize();
  const view = eye.sub(p).normalize();
  const left = new Vector3().crossVectors(view, t).normalize();
  const front = new Vector3().crossVectors(t, left).normalize();
  const f = (FINAL_DISTANCE - p.z) / FINAL_DISTANCE;
  const w = channel('w', s) * f;
  const r = channel('r', s);
  const phi = Math.atan(r / (1 - r) / SLAB);
  const c = Math.cos(phi);
  const sn = Math.sin(phi);
  let a = (w * (1 - r)) / c;
  let b = a * SLAB;
  // le chanfrein rogne la silhouette : on compense pour rester calé sur le logo
  for (let i = 0; i < 3; i++) {
    const k = w / support(a, b, BEVEL, c, sn);
    a *= k;
    b *= k;
  }
  const u = left.clone().multiplyScalar(-c).addScaledVector(front, -sn);
  const v = left.clone().multiplyScalar(sn).addScaledVector(front, -c);
  return { p, u, v, t, a, b };
}

const hex = (s: string) => [0, 2, 4].map((i) => (parseInt(s.slice(i, i + 2), 16) / 255) ** 2.2);

/** Couleurs du logo le long du ruban : 48 × 3 (bande, grande face, bord intérieur), linéaires. */
export function ribbonColors(): { data: Float32Array; width: number; height: number } {
  const rows = RIBBON_COLORS.map((l) => l.split(' ').map(hex));
  const width = rows[0].length;
  const data = new Float32Array(width * 3 * 4);
  rows.forEach((row, j) => row.forEach((c, i) => data.set([...c, 1], (j * width + i) * 4)));
  return { data, width, height: 3 };
}

/** Barreau de verre : section octogonale balayée le long du tracé, facettes nettes, continu en longueur. */
export function buildRibbon(segments: number, from = 0, to = 1): BufferGeometry {
  const n = Math.max(8, Math.round(segments * (to - from)));
  const faces = 8;
  const verts = (n + 1) * faces * 2;
  const pos = new Float32Array(verts * 3);
  const loc = new Float32Array(verts * 4); // u, v, a, b
  const nor = new Float32Array(verts * 3); // normale locale (2) + s
  const au = new Float32Array(verts * 3);
  const av = new Float32Array(verts * 3);
  const idx: number[] = [];
  const q = new Vector3();
  for (let i = 0; i <= n; i++) {
    const s = from + ((to - from) * i) / n;
    const { p, u, v, a, b } = sectionAt(s);
    const c = BEVEL;
    const ring = [
      [a, -b + c], [a, b - c], [a - c, b], [-a + c, b],
      [-a, b - c], [-a, -b + c], [-a + c, -b], [a - c, -b],
    ];
    const k = Math.SQRT1_2;
    const normals = [[1, 0], [k, k], [0, 1], [-k, k], [-1, 0], [-k, -k], [0, -1], [k, -k]];
    for (let f = 0; f < faces; f++) {
      for (let e = 0; e < 2; e++) {
        const o = (i * faces + f) * 2 + e;
        const [x, y] = ring[(f + e) % 8];
        q.copy(p).addScaledVector(u, x).addScaledVector(v, y);
        pos.set([q.x, q.y, q.z], o * 3);
        loc.set([x, y, a, b], o * 4);
        nor.set([normals[f][0], normals[f][1], s], o * 3);
        au.set([u.x, u.y, u.z], o * 3);
        av.set([v.x, v.y, v.z], o * 3);
      }
      if (i < n) {
        const o = (i * faces + f) * 2;
        const m = o + faces * 2;
        idx.push(o, m, o + 1, o + 1, m, m + 1);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('aLoc', new BufferAttribute(loc, 4));
  g.setAttribute('aNor', new BufferAttribute(nor, 3));
  g.setAttribute('aU', new BufferAttribute(au, 3));
  g.setAttribute('aV', new BufferAttribute(av, 3));
  g.setIndex(idx);
  return g;
}

/** Les quatre filets du logo, en fils de verre effilés. */
export function buildAccents(ringSegments = 10): BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const inf: number[] = [];
  const idx: number[] = [];
  const side = new Vector3();
  const tan = new Vector3();
  const up = new Vector3(0, 0, 1);
  ACCENTS.forEach((stroke, k) => {
    const steps = 48;
    const base = pos.length / 3;
    const at = (t: number, c: number) => {
      const m = stroke.length - 1;
      const f = Math.min(Math.max(t, 0), 1) * m;
      const i = Math.min(Math.floor(f), m - 1);
      const g = f - i;
      const p = (j: number) => stroke[Math.min(Math.max(j, 0), m)][c];
      const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
      return p1 + 0.5 * g * (p2 - p0 + g * (2 * p0 - 5 * p1 + 4 * p2 - p3 + g * (3 * (p1 - p2) + p3 - p0)));
    };
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      tan.set(at(t + 0.01, 0) - at(t - 0.01, 0), at(t + 0.01, 1) - at(t - 0.01, 1), 0).normalize();
      side.crossVectors(tan, up);
      const w = Math.max(at(t, 2), 0.002);
      for (let j = 0; j <= ringSegments; j++) {
        const a = (j / ringSegments) * Math.PI * 2;
        const c = Math.cos(a);
        const s = Math.sin(a);
        pos.push(at(t, 0) + side.x * c * w, at(t, 1) + side.y * c * w, s * w);
        nor.push(side.x * c, side.y * c, s);
        inf.push(t, k);
        if (i < steps && j < ringSegments) {
          const o = base + i * (ringSegments + 1) + j;
          const m = o + ringSegments + 1;
          idx.push(o, o + 1, m, m, o + 1, m + 1);
        }
      }
    }
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('aInfo', new BufferAttribute(new Float32Array(inf), 2));
  g.setIndex(idx);
  return g;
}
