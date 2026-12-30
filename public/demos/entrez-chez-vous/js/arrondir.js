// Adoucit une silhouette à facettes : chaque triangle devient une petite surface courbe, guidée par ses normales
// (triangles « PN »). Le galbe des vases est calculé au chargement plutôt que téléchargé ; les lightmaps restent justes.
import * as THREE from '../vendor/three-r187.min.js';

export function arrondir(g, n) {
  const A = Object.keys(g.attributes), sortie = Object.fromEntries(A.map((k) => [k, []])), index = [];
  const V = () => new THREE.Vector3(), P = [V(), V(), V()], N = [V(), V(), V()], E = V(), M = V(), r = V();
  const nb = (n + 1) * (n + 2) / 2;
  for (let f = 0; f < g.index.count; f += 3) {
    const s = [0, 1, 2].map((k) => g.index.getX(f + k));
    s.forEach((i, k) => { P[k].fromBufferAttribute(g.attributes.position, i); N[k].fromBufferAttribute(g.attributes.normal, i).normalize(); });
    // points de contrôle des arêtes : de i vers j, au tiers du chemin
    const arete = (i, j) => V().copy(P[i]).multiplyScalar(2).add(P[j]).addScaledVector(N[i], -r.subVectors(P[j], P[i]).dot(N[i])).divideScalar(3);
    const c01 = arete(0, 1), c10 = arete(1, 0), c12 = arete(1, 2), c21 = arete(2, 1), c20 = arete(2, 0), c02 = arete(0, 2);
    E.set(0, 0, 0); for (const c of [c01, c10, c12, c21, c20, c02]) E.addScaledVector(c, 1 / 6);
    M.copy(P[0]).add(P[1]).add(P[2]).divideScalar(3);
    const coeur = V().copy(E).multiplyScalar(1.5).addScaledVector(M, -.5), base = sortie.position.length / 3;
    for (let a = 0; a <= n; a++) for (let b = 0; b <= n - a; b++) {
      const u = a / n, v = b / n, w = 1 - u - v;
      r.set(0, 0, 0)
        .addScaledVector(P[0], w * w * w).addScaledVector(P[1], u * u * u).addScaledVector(P[2], v * v * v)
        .addScaledVector(c01, 3 * w * w * u).addScaledVector(c10, 3 * w * u * u).addScaledVector(c02, 3 * w * w * v)
        .addScaledVector(c12, 3 * u * u * v).addScaledVector(c20, 3 * w * v * v).addScaledVector(c21, 3 * u * v * v)
        .addScaledVector(coeur, 6 * u * v * w);
      sortie.position.push(r.x, r.y, r.z);
      for (const k of A) if (k !== 'position') {
        const t = g.attributes[k];
        for (let c = 0; c < t.itemSize; c++) sortie[k].push(t.getComponent(s[0], c) * w + t.getComponent(s[1], c) * u + t.getComponent(s[2], c) * v);
      }
    }
    // rangées de n+1, n, … 1 sommets
    for (let a = 0, i = base; a < n; a++) {
      const l = n - a + 1;
      for (let b = 0; b < l - 1; b++) { index.push(i + b, i + l + b, i + b + 1); if (b < l - 2) index.push(i + b + 1, i + l + b, i + l + b + 1); }
      i += l;
    }
  }
  const h = new THREE.BufferGeometry();
  for (const k of A) h.setAttribute(k, new THREE.BufferAttribute(new Float32Array(sortie[k]), g.attributes[k].itemSize));
  h.setIndex(new THREE.BufferAttribute(new Uint32Array(index), 1));
  h.computeBoundingSphere(); h.computeBoundingBox();
  return h;
}
