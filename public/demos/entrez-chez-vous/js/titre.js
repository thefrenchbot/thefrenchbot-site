// Le titre 3D est fabriqué à partir du <h1> de la page : même police, même texte, mêmes approches.
// On le dessine une fois en grand, puis il vit dans la matière de la terrasse.
import * as THREE from '../vendor/three-r187.min.js';
import { TITRE, LIGNE } from './config.js';

export const INTERLETTRE = -.036;    // en cadratins, doit suivre le CSS
const LARGEUR = 8.2;                 // place disponible sur la terrasse, en mètres
const FONTE = (px) => `600 ${px}px "Inter Display", "SF Pro Display", "Helvetica Neue", Arial, sans-serif`;

// Position de chaque glyphe : le crénage avec la lettre précédente est compris dans le préfixe
function poser(ctx, texte) {
  const l = (t) => ctx.measureText(t).width;
  return [...texte].map((c, i, t) => l(t.slice(0, i + 1).join('')) - l(c));
}

export function fabriquerTitre(texte, renderer) {
  const c = document.createElement('canvas');
  const max = Math.min(4096, renderer.capabilities.maxTextureSize);
  let ctx = c.getContext('2d');
  ctx.font = FONTE(200);
  const pos = poser(ctx, texte), der = texte.length - 1;
  const avance = (pos[der] + ctx.measureText(texte[der]).width) / 200 + INTERLETTRE * der;   // largeur en cadratins
  const marge = .12, haut = 1.0, bas = .32;                                                  // en cadratins, autour de la ligne de base
  const px = Math.floor(max / (avance + 2 * marge));
  c.width = Math.ceil((avance + 2 * marge) * px); c.height = Math.ceil((haut + bas) * px);
  ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.font = FONTE(px); ctx.fillStyle = '#fff'; ctx.textBaseline = 'alphabetic';
  [...texte].forEach((g, i) => ctx.fillText(g, (marge + pos[i] / 200 + INTERLETTRE * i) * px, haut * px));
  const d = ctx.getImageData(0, 0, c.width, c.height).data, a = new Uint8Array(c.width * c.height);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
  c.width = c.height = 0;
  const L = Math.ceil((avance + 2 * marge) * px), H = a.length / L;
  const tex = new THREE.DataTexture(a, L, H, THREE.RedFormat, THREE.UnsignedByteType);
  tex.unpackAlignment = 1;
  tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;
  const k = Math.min(1, LARGEUR / (avance * TITRE.corps));                                   // un titre plus large que la terrasse rétrécit, trait compris
  const F = TITRE.corps * k, base = LIGNE - (LIGNE - TITRE.base) * k, x0 = -avance * F / 2;
  return {
    tex, largeur: avance * F, x0, x1: -x0, base, corps: F, epaisseur: TITRE.epaisseur * k,
    rect: [x0 - marge * F, base - haut * F, 1 / ((avance + 2 * marge) * F), 1 / ((haut + bas) * F)],
  };
}
