import { Matrix3, Vector3, Vector4 } from 'three';
import { LIGHTS } from './studio.glsl';

interface Softbox {
  /** azimut (0 = face à l'objet, + vers la droite), élévation, roulis — en degrés, vus depuis l'objet */
  az: number;
  el: number;
  roll?: number;
  /** demi-largeur, demi-hauteur, douceur, dégradé */
  size: [number, number, number, number];
  color: [number, number, number];
  /** sensibilité à la souris (degrés) */
  follow?: [number, number];
}

const BLUE: [number, number, number] = [0.05, 0.03, 1.0];
const VIOLET: [number, number, number] = [0.22, 0.045, 1.0];
const PINK: [number, number, number] = [1.0, 0.055, 0.95];
const mul = (c: [number, number, number], k: number): [number, number, number] => [c[0] * k, c[1] * k, c[2] * k];

/** Studio nuit : champ noir, l'arête s'allume, la masse reste profonde. */
export const NIGHT: Softbox[] = [
  { az: -46, el: 34, roll: 16, size: [0.1, 1.0, 0.05, 0.75], color: [5.2, 5.1, 5.6], follow: [16, 10] },
  { az: 58, el: 18, roll: -10, size: [0.045, 0.9, 0.01, 0.2], color: [5, 4.8, 5.4], follow: [12, 8] },
  { az: 0, el: 80, size: [1.2, 0.16, 0.05, 0], color: [2.6, 2.5, 3.2], follow: [0, 5] },
  { az: -105, el: 0, size: [0.24, 1.3, 0.22, 0.5], color: mul(BLUE, 9) },
  { az: 105, el: 0, size: [0.24, 1.3, 0.22, 0.5], color: mul(PINK, 6) },
  { az: 180, el: -60, size: [1.4, 0.22, 0.2, 0], color: mul(VIOLET, 5) },
  { az: 160, el: 38, size: [0.5, 0.1, 0.03, 0], color: [4, 3.6, 5] },
  { az: -150, el: 30, size: [0.12, 0.6, 0.08, 0], color: mul(BLUE, 7) },
  { az: 25, el: -52, size: [1.1, 0.05, 0.02, 0], color: [2.4, 1.9, 3.4] },
];

/** Champ clair : grand mur blanc, drapeaux noirs sur les côtés pour dessiner les arêtes. */
export const DAY: Softbox[] = [
  { az: -38, el: 34, roll: 12, size: [0.35, 1.1, 0.05, 0.2], color: [1.6, 1.6, 1.7], follow: [16, 10] },
  { az: 52, el: 22, roll: -8, size: [0.16, 0.9, 0.03, 0.2], color: [1.2, 1.2, 1.3], follow: [12, 8] },
  { az: 0, el: 82, size: [1.6, 0.9, 0.2, 0.2], color: [1.1, 1.1, 1.15] },
  { az: -118, el: 4, size: [0.55, 1.1, 0.2, 0.2], color: mul(BLUE, 1.3) },
  { az: 118, el: 8, size: [0.55, 1.1, 0.2, 0.2], color: mul(PINK, 1.1) },
  { az: 180, el: -58, size: [1.2, 0.5, 0.3, 0.0], color: [0.5, 0.45, 0.7] },
  { az: 180, el: 0, size: [1.5, 1.2, 0.35, 0.0], color: [0.95, 0.95, 1.0] },
  { az: -158, el: 26, size: [0.4, 0.5, 0.12, 0.0], color: [0.5, 0.5, 0.6] },
  { az: 20, el: -50, size: [0.9, 0.3, 0.1, 0.0], color: [0.6, 0.6, 0.65] },
];

const rad = Math.PI / 180;

/** Uniforms partagés par tous les matériaux qui lisent le studio. */
export class Lights {
  readonly uniforms = {
    uLm: { value: Array.from({ length: LIGHTS }, () => new Matrix3()) },
    uLs: { value: Array.from({ length: LIGHTS }, () => new Vector4()) },
    uLc: { value: Array.from({ length: LIGHTS }, () => new Vector3()) },
    uAmbient: { value: new Vector3() },
    uAmbientTop: { value: new Vector3() },
  };
  private readonly c = new Vector3();
  private readonly r = new Vector3();
  private readonly u = new Vector3();

  /** day : 0 → nuit, 1 → champ clair. mx, my : souris lissée [-1, 1]. sweep : balayage lent de la boîte étroite. */
  update(day: number, mx: number, my: number, sweep: number, gain = 1): void {
    const { c, r, u } = this;
    for (let i = 0; i < LIGHTS; i++) {
      const n = NIGHT[i];
      const d = DAY[i];
      const m = (a: number, b: number) => a + (b - a) * day;
      const follow = n.follow ?? [0, 0];
      const az = (m(n.az, d.az) + mx * follow[0] + (i === 0 ? sweep * 26 : 0)) * rad;
      const el = (m(n.el, d.el) + my * follow[1]) * rad;
      c.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      r.set(Math.cos(az), 0, -Math.sin(az));
      u.crossVectors(c, r);
      const roll = m(n.roll ?? 0, d.roll ?? 0) * rad;
      const cr = Math.cos(roll);
      const sr = Math.sin(roll);
      const rx = r.x * cr + u.x * sr, ry = r.y * cr + u.y * sr, rz = r.z * cr + u.z * sr;
      const ux = u.x * cr - r.x * sr, uy = u.y * cr - r.y * sr, uz = u.z * cr - r.z * sr;
      // lignes = axes : (M · d) donne (d·droite, d·haut, d·axe) ; ici on range en colonnes
      this.uniforms.uLm.value[i].set(rx, ux, c.x, ry, uy, c.y, rz, uz, c.z);
      this.uniforms.uLs.value[i].set(m(n.size[0], d.size[0]), m(n.size[1], d.size[1]), m(n.size[2], d.size[2]), m(n.size[3], d.size[3]));
      this.uniforms.uLc.value[i].set(m(n.color[0], d.color[0]), m(n.color[1], d.color[1]), m(n.color[2], d.color[2])).multiplyScalar(gain);
    }
    const k = (a: number, b: number) => a + (b - a) * day;
    this.uniforms.uAmbient.value.set(k(0.004, 0.34), k(0.0035, 0.34), k(0.012, 0.38));
    this.uniforms.uAmbientTop.value.set(k(0.02, 0.92), k(0.017, 0.92), k(0.05, 0.96));
  }
}
