/** Où vit chaque document : sa place cachée derrière le logo, puis sa place dans le désordre. */

/** direction à l'écran (-1 → 1) et distance, vues depuis la sortie de la boucle */
export type Spot = [x: number, y: number, distance: number];

export interface Slot {
  key: string;
  /** profondeur sur le rayon du point de vue final */
  k: number;
  at?: Spot;
}

/** L'ordre des documents le long du ∞. Les quatre « @ » jouent l'histoire. */
export const RING: Slot[] = [
  { key: 'facture-a', k: 2.35, at: [0.84, 0.24, 22] },
  { key: 'heures', k: 1.7, at: [-0.47, -0.33, 12.5] },
  { key: 'note', k: 2.7, at: [-0.24, 0.84, 27] },
  { key: 'relance', k: 2.05, at: [0.03, 0.62, 18] },
  { key: 'chat', k: 1.95, at: [-0.45, 0.3, 14] },
  { key: 'commande', k: 2.5, at: [0.36, 0.72, 28] },
  { key: 'planning', k: 1.85, at: [0.53, -0.36, 19] },
  { key: 'conditions', k: 2.95, at: [-0.88, -0.5, 31] },
  { key: 'boite', k: 2.1, at: [-0.82, 0.06, 19] },
  { key: 'reunion', k: 1.6, at: [0.47, 0.36, 19] },
  { key: 'planning-mail', k: 2.6, at: [0.74, -0.66, 29] },
  { key: '@second', k: 1.62 },
  { key: '@mail', k: 1.5 },
  { key: '@sheet', k: 1.5 },
  { key: '@quote', k: 2.3 },
  { key: 'contacts', k: 1.8, at: [-0.05, -0.64, 15.5] },
  { key: 'devis-b', k: 2.75, at: [-0.66, 0.74, 29] },
  { key: 'heures', k: 2.2, at: [0.2, -0.94, 23] },
];

export interface Under extends Slot {
  /** rang, dans RING, du document qui le cache */
  behind: number;
  at: Spot;
  /** place pendant la scène de travail, vue depuis la caméra qui la filme */
  work?: Spot;
}

/** Une seconde nappe, cachée exactement derrière la première vue du point final. */
export const UNDER: Under[] = [
  { behind: 0, key: 'planning-mail', k: 1.36, at: [-1.0, -0.12, 5.4], work: [-0.92, 0.5, 24] },
  { behind: 1, key: 'commande', k: 3.3, at: [0.12, 0.36, 42] },
  { behind: 2, key: 'boite', k: 1.5, at: [1.0, 0.06, 6.6], work: [0.72, -0.86, 27] },
  { behind: 3, key: 'devis-b', k: 3.0, at: [0.64, 0.04, 37] },
  { behind: 4, key: 'contacts', k: 2.7, at: [-0.2, -0.2, 35] },
  { behind: 5, key: 'heures', k: 1.42, at: [0.8, -0.74, 4.2], work: [-0.3, -0.92, 28] },
  { behind: 6, key: 'reunion', k: 2.6, at: [-1.0, 0.42, 28] },
  { behind: 7, key: 'relance', k: 1.34, at: [-0.66, -0.92, 4.8], work: [0.12, 0.92, 24] },
  { behind: 8, key: 'facture-a', k: 3.1, at: [0.3, -0.24, 40] },
  { behind: 9, key: 'planning', k: 2.85, at: [-0.14, 0.42, 37] },
  { behind: 10, key: 'note', k: 1.3, at: [0.6, 0.88, 4.5], work: [0.97, 0.36, 31] },
  { behind: 11, key: 'conditions', k: 2.5, at: [0.95, 0.76, 27] },
  { behind: 13, key: 'chat', k: 2.6, at: [1.02, -0.24, 31] },
  { behind: 14, key: 'boite', k: 3.3, at: [-0.5, 0.0, 42] },
  { behind: 15, key: 'facture-a', k: 1.38, at: [-0.8, 0.66, 3.5], work: [-0.66, -0.4, 31] },
  { behind: 17, key: 'relance', k: 3.2, at: [-0.4, -0.64, 40] },
];

/** abscisse du premier mail sur le tracé : le brin arrière, juste après le croisement */
export const MAIL_S = 0.655;
