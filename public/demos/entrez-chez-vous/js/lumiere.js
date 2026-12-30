// Le soleil : une position, une intensité, et le cadrage serré de sa carte d'ombre.
import * as THREE from '../vendor/three-r187.min.js';
import { U } from './matieres.js';
import { QUALITE } from './config.js';

const rad = Math.PI / 180;

export function creerSoleil(scene) {
  const l = new THREE.DirectionalLight(0xffffff, 5);
  l.color.setRGB(1, .93, .84, THREE.LinearSRGBColorSpace);
  l.castShadow = true;
  l.shadow.mapSize.set(QUALITE.ombre, QUALITE.ombre);
  l.shadow.camera.layers.enable(1);                        // calque 1 : ce qui fait de l'ombre sans se voir
  U.uOmbreMat.value = l.shadow.matrix;
  scene.add(l, l.target);
  const d = new THREE.Vector3(), dr = new THREE.Vector3(), ha = new THREE.Vector3(), c = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  let cle = '';

  // az : degrés depuis le sud vers l'ouest ; boites : volumes qui portent ombre [x0,y0,z0,x1,y1,z1]
  function placer(az, el, force, douceur, boites) {
    const a = az * rad, e = el * rad;
    d.set(-Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    dr.crossVectors(Y, d).normalize(); ha.crossVectors(d, dr);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const b of boites) for (let i = 0; i < 8; i++) {
      c.set(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]);
      const x = c.dot(dr), y = c.dot(ha), z = c.dot(d);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
    }
    const w = Math.max(x1 - x0, y1 - y0) + .4, prof = z1 - z0 + 12;     // 6 m au-dessus : le mobilier qui descend ; 6 m derrière : l'ombre au sol
    c.set(0, 0, 0).addScaledVector(dr, (x0 + x1) / 2).addScaledVector(ha, (y0 + y1) / 2).addScaledVector(d, z1 + 6);
    l.position.copy(c); l.target.position.copy(c).sub(d);
    l.intensity = force;
    const k = l.shadow.camera;
    k.left = k.bottom = -w / 2; k.right = k.top = w / 2; k.near = 0; k.far = prof;
    k.updateProjectionMatrix();
    U.uOmbre.value.set(w, prof, douceur, Math.min(.42, douceur * 9));
    U.uTexel.value = w / QUALITE.ombre;
    U.uSoleil.value.set(dr.x, dr.y, dr.z, ha.x, ha.y, ha.z, d.x, d.y, d.z);
    const n = [az, el, w, prof].map((v) => v.toFixed(4)).join();
    const change = n !== cle; cle = n;
    return change;
  }
  return { lumiere: l, placer };
}
