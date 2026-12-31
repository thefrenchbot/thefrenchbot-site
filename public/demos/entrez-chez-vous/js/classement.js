// Carte min/max de l'ombre : pour chaque zone, l'occulteur le plus proche du soleil et la surface la plus lointaine.
// Elle dit d'un seul accès si un point est en pleine ombre, et borne la recherche de pénombre partout ailleurs.
import * as THREE from '../vendor/three-r187.min.js';
import { U } from './matieres.js';
import { QUALITE } from './config.js';

const COTE = 128, CODE = /* glsl */`
vec2 lire(vec4 c) { return vec2(dot(c.rg, vec2(65280., 255.)), dot(c.ba, vec2(65280., 255.))); }
vec4 ecrire(vec2 v) { vec2 h = floor(v / 256.); return vec4(h.x, v.x - h.x * 256., h.y, v.y - h.y * 256.) / 255.; }`;

export function creerClassement(renderer) {
  const cible = (n) => new THREE.WebGLRenderTarget(n, n, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  const passe = (corps, uniforms, defines = {}) => new THREE.ShaderMaterial({
    uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform highp sampler2D t; ${CODE}\nvoid main() { ivec2 ici = ivec2(gl_FragCoord.xy); vec2 m = vec2(65535., 0.); ${corps} gl_FragColor = ecrire(m); }`,
  });
  const n1 = QUALITE.ombre / 8, a = cible(n1), b = cible(COTE), c = cible(COTE), d = cible(COTE);
  const lire = passe(`
    for (int y = 0; y < 8; y++) for (int x = 0; x < 8; x++) {
      float z = texelFetch(t, ici * 8 + ivec2(x, y), 0).r * 65535.;
      m = vec2(min(m.x, floor(z)), max(m.y, ceil(z)));
    }`, { t: { value: null } });
  const reduire = passe(`
    for (int y = 0; y < K; y++) for (int x = 0; x < K; x++) {
      vec2 v = lire(texelFetch(t, ici * K + ivec2(x, y), 0));
      m = vec2(min(m.x, v.x), max(m.y, v.y));
    }`, { t: { value: a.texture } }, { K: n1 / COTE });
  const elargir = passe(`
    for (int i = -9; i <= 9; i++) {
      if (i < -rayon || i > rayon) continue;
      vec2 v = lire(texelFetch(t, clamp(ici + pas * i, ivec2(0), ivec2(${COTE - 1})), 0));
      m = vec2(min(m.x, v.x), max(m.y, v.y));
    }`, { t: { value: null }, pas: { value: new THREE.Vector2() }, rayon: { value: 5 } });
  elargir.fragmentShader = 'uniform ivec2 pas; uniform int rayon;\n' + elargir.fragmentShader;

  const scene = new THREE.Scene(), oeil = new THREE.PerspectiveCamera(), ecran = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lire);
  ecran.frustumCulled = false; scene.add(ecran);
  const tracer = (mat, vers) => { ecran.material = mat; renderer.setRenderTarget(vers); renderer.render(scene, oeil); };
  U.uOmbreMM.value = d.texture;

  return (profondeur) => {
    const avant = renderer.getRenderTarget();
    lire.uniforms.t.value = profondeur; tracer(lire, a);
    tracer(reduire, b);
    const u = elargir.uniforms;
    u.rayon.value = Math.min(9, Math.ceil(U.uOmbre.value.w / U.uOmbre.value.x * COTE) + 1);
    u.t.value = b.texture; u.pas.value.set(1, 0); tracer(elargir, c);
    u.t.value = c.texture; u.pas.value.set(0, 1); tracer(elargir, d);
    renderer.setRenderTarget(avant);
  };
}
