// Parquet en pointe de Hongrie : chaque lame est une vraie pièce, posée l'une après l'autre.
import * as THREE from '../vendor/three-r187.min.js';
import { PIECE } from './config.js';

const LARG = .09 * Math.SQRT2, RANG = .56, EP = .014;

export function fabriquerLames() {
  const g = new THREE.InstancedBufferGeometry();
  const b = new THREE.BoxGeometry(LARG, EP, RANG).translate(0, -EP / 2, 0);
  g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal);
  let s = 7; const h = () => (s = (s * 16807) % 2147483647) / 2147483647;      // hasard reproductible
  const lame = [], bois = []; let prec = -1;
  for (let r = 0; r < 11; r++) {
    const z = PIECE.z0 + RANG * (r + .5), sens = r % 2 ? 1 : -1;
    for (let x = PIECE.x0 - RANG / 2; x < PIECE.x1 + RANG / 2 + LARG; x += LARG) {
      const d = Math.min(1, Math.hypot(x + 3.4, z - 2.9) / 9.2);
      let k; do k = Math.floor(h() * 16); while (k === prec); prec = k;
      lame.push(x, z, d * .9 + h() * .1, sens);
      bois.push(k, .4 + h() * .2, h(), h());
    }
  }
  g.instanceCount = lame.length / 4;
  g.setAttribute('aLame', new THREE.InstancedBufferAttribute(new Float32Array(lame), 4));
  g.setAttribute('aBois', new THREE.InstancedBufferAttribute(new Float32Array(bois), 4));
  return g;
}
