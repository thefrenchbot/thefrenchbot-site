export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** plus doux aux extrémités : accélération nulle au départ et à l'arrivée */
export const smoother = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const lin = (a: number, b: number, x: number): number => clamp((x - a) / (b - a));
/** monte puis redescend */
export const bump = (a: number, b: number, c: number, d: number, x: number): number => smooth(a, b, x) * (1 - smooth(c, d, x));

/**
 * Courbe cubique monotone (Fritsch-Carlson) : la caméra ne s'arrête jamais net,
 * ne dépasse jamais sa cible et repasse exactement par les mêmes points en remontant.
 */
export class Track {
  private readonly m: number[][] = [];
  constructor(private readonly t: number[], private readonly v: number[][]) {
    const n = t.length;
    const dim = v[0].length;
    for (let d = 0; d < dim; d++) {
      const s: number[] = [];
      for (let i = 0; i < n - 1; i++) s.push((v[i + 1][d] - v[i][d]) / (t[i + 1] - t[i]));
      const m = new Array<number>(n).fill(0);
      for (let i = 1; i < n - 1; i++) {
        if (s[i - 1] * s[i] <= 0) m[i] = 0;
        else {
          const h0 = t[i] - t[i - 1];
          const h1 = t[i + 1] - t[i];
          m[i] = (3 * (h0 + h1)) / ((2 * h1 + h0) / s[i - 1] + (h1 + 2 * h0) / s[i]);
        }
      }
      this.m.push(m);
    }
  }
  at(x: number, out: number[] = []): number[] {
    const { t, v, m } = this;
    const n = t.length;
    let i = 0;
    if (x <= t[0]) i = -1;
    else if (x >= t[n - 1]) i = n;
    else while (x > t[i + 1]) i++;
    for (let d = 0; d < v[0].length; d++) {
      if (i === -1) out[d] = v[0][d];
      else if (i === n) out[d] = v[n - 1][d];
      else {
        const h = t[i + 1] - t[i];
        const u = (x - t[i]) / h;
        const u2 = u * u;
        const u3 = u2 * u;
        out[d] = (2 * u3 - 3 * u2 + 1) * v[i][d] + (u3 - 2 * u2 + u) * h * m[d][i] + (-2 * u3 + 3 * u2) * v[i + 1][d] + (u3 - u2) * h * m[d][i + 1];
      }
    }
    return out;
  }
}

/** générateur pseudo-aléatoire stable : la scène est la même à chaque visite */
export const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
