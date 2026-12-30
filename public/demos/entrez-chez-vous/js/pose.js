// À l'arrêt, l'image s'affine comme une pose photo : on moyenne des vues décalées d'une fraction de pixel,
// chacune avec un grain d'ombre différent. Contours lisses, pénombres sans bruit. Puis plus rien ne tourne.
import * as THREE from '../vendor/three-r187.min.js';

const halton = (i, b) => { let f = 1, r = 0; for (; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); } return r; };
export const decalage = (i) => [halton(i + 1, 2) - .5, halton(i + 1, 3) - .5];

export function creerPose(renderer) {
  if (!renderer.extensions.has('EXT_color_buffer_float') && !renderer.extensions.has('EXT_color_buffer_half_float')) return null;
  const passe = (corps, o) => new THREE.ShaderMaterial({
    uniforms: { t: { value: null }, poids: { value: 1 } }, depthTest: false, depthWrite: false, toneMapped: false, ...o,
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D t; uniform float poids; void main() { vec3 c = texelFetch(t, ivec2(gl_FragCoord.xy), 0).rgb; ${corps} }`,
  });
  const verser = passe('gl_FragColor = vec4(c, poids);', { transparent: true });
  const montrer = passe('gl_FragColor = vec4(c + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255., 1.);');
  const scene = new THREE.Scene(), oeil = new THREE.PerspectiveCamera(), ecran = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), verser);
  ecran.frustumCulled = false; scene.add(ecran);
  const tracer = (mat, vers) => { ecran.material = mat; renderer.setRenderTarget(vers); renderer.render(scene, oeil); };
  let copie = null, somme = null;

  // Prend l'image qui vient d'être dessinée, l'ajoute à la moyenne, affiche la moyenne.
  return (i) => {
    const l = renderer.domElement.width, h = renderer.domElement.height;
    if (!copie || copie.image.width !== l || copie.image.height !== h) {
      copie?.dispose(); somme?.dispose();
      copie = new THREE.FramebufferTexture(l, h);
      somme = new THREE.WebGLRenderTarget(l, h, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    }
    renderer.copyFramebufferToTexture(copie);
    renderer.autoClear = false;
    verser.uniforms.t.value = copie; verser.uniforms.poids.value = 1 / (i + 1); tracer(verser, somme);
    montrer.uniforms.t.value = somme.texture; tracer(montrer, null);
    renderer.autoClear = true;
  };
}
