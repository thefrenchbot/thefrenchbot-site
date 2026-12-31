// Point d'entrée. Une page, une scène, une timeline : le scroll avance ou recule, l'image suit.
import * as THREE from '../vendor/three-r187.min.js';
import { S, lisse, mix } from './etat.js';
import { FIGE, QUALITE, SOBRE, TEST, SOCLE } from './config.js';
import { U } from './matieres.js';
import { charger } from './chargement.js';
import { fabriquerTitre } from './titre.js';
import { traits, fabriquerPlan, fabriquerNotes, fabriquerTableau } from './plan.js';
import { construire } from './maison.js';
import { creerSoleil } from './lumiere.js';
import { creerClassement } from './classement.js';
import { creerPose, decalage } from './pose.js';
import { creerCamera } from './camera.js';
import { composer } from './chronologie.js';
import { brancherContact, legender, tracerFil } from './interface.js';

const { gsap, ScrollTrigger, ajusterTitre } = window;
const racine = document.documentElement, canvas = document.getElementById('scene'), h1 = document.querySelector('h1');

// Course du soleil : azimut (depuis le sud, vers l'ouest), hauteur, intensité, tangente du demi-disque, couleur
const SOLEIL = [
  [-62, 40, 5, .045, 1, .975, .945],
  [-14, 46, 5, .040, 1, .975, .945],
  [ 26, 24, 7.6, .011, 1, .90, .77],
];

// Ce qui déplace une ombre : tout l'état, sauf le point de vue, le dessin et l'aspect des matières.
const PORTENT = Object.keys(S).filter((k) => !['cam', 'trait', 'poche', 'notes', 'jour', 'beton', 'terrasse', 'verre', 'rideaux', 'fin'].includes(k));

async function demarrer() {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.ticker.lagSmoothing(0);                             // machine lente : l'image rejoint le défilement au lieu de courir derrière

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0xffffff, 1);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap; renderer.shadowMap.autoUpdate = false;

  const barre = document.getElementById('ligne');
  const [res] = await Promise.all([charger(renderer, (a) => barre.style.setProperty('--charge', a.toFixed(3))), document.fonts.ready]);

  const scene = new THREE.Scene(), camera = creerCamera(), soleil = creerSoleil(scene);
  const titre = fabriquerTitre(h1.textContent.trim(), renderer);
  U.uTitre.value = titre.tex; U.uTitreRect.value.fromArray(titre.rect);
  const lignes = traits(titre), plan = fabriquerPlan(lignes), notes = fabriquerNotes(renderer, plan.uni);
  const maison = construire({ ...res, titre, tableau: fabriquerTableau(lignes, renderer) });
  scene.add(maison.G, plan.mesh, notes.groupe);

  // Entre la passe d'ombre et le premier objet dessiné (la page blanche) : on résume la carte d'ombre.
  let classer = creerClassement(renderer), aClasser = false;
  maison.papier.frustumCulled = false;
  maison.papier.onBeforeRender = () => {
    const o = soleil.lumiere.shadow.map; if (!o || !aClasser) return;
    aClasser = false; U.uOmbreTex.value = o.depthTexture; classer(o.depthTexture);
  };

  // ---------------------------------------------------------------- une image
  let L = 0, H = 0, carte = null, net = 1, dpr = 0, sale = true, cleOmbre = '';      // net : pleine définition, dpr : celle du moment
  const boites = [[-4.6, -SOCLE, -3.2, 4.6, 3.4, 5.6], [4.2, -SOCLE, 3.8, 6.7, 4.2, 6.3]];

  // À la fin, l'image se pose sur la page blanche : même rendu, cadre plus petit.
  function encadrer(f) {
    if (f <= 0) { canvas.style.clipPath = ''; return { s: 1, x: 0, y: 0 }; }
    const g = carte.g * f, h = carte.h * f, d = L - carte.d * f, b = mix(H, carte.b, f);
    canvas.style.clipPath = `inset(${h}px ${L - d}px ${H - b}px ${g}px round ${carte.r * f}px)`;
    return { s: (d - g) / L, x: (g + d) / L - 1, y: 1 - (h + b) / H };
  }

  const regard = { x: 0, y: 0, vx: 0, vy: 0 }, sous = [0, 0];            // parallaxe à la souris, dedans seulement
  function image() {
    maison.appliquer(S);
    camera.placer(S.cam, encadrer(S.fin), regard, sous);
    const i = Math.min(1, Math.floor(S.soleil)), v = SOLEIL[i].map((a, k) => mix(a, SOLEIL[i + 1][k], S.soleil - i));
    soleil.placer(v[0], v[1], v[2], v[3], boites);
    soleil.lumiere.color.setRGB(v[4], v[5], v[6], THREE.LinearSRGBColorSpace);
    U.uRendu.value.set(QUALITE.expoDehors, QUALITE.expoDedans, S.dedans);
    plan.uni.uNotes.value = S.notes; plan.uni.uEp.value = 1 - lisse(0, .3, S.trait);
    plan.mesh.visible = S.murs < 1 || S.terrasse < 1;
    notes.groupe.visible = S.notes > 0 && S.trait > .5;
    notes.opacites.forEach((o, k) => { o.value = lisse(.86 + k * .03, .94 + k * .03, S.trait); });

    // l'ombre n'est recalculée que si quelque chose a bougé
    let cle = ''; for (const k of PORTENT) cle += S[k].toFixed(5);
    if (S.jour > 0 && cle !== cleOmbre) { renderer.shadowMap.needsUpdate = aClasser = true; cleOmbre = cle; }
    renderer.render(scene, camera.cam);
  }

  // Une vue de plus dans la pose : décalée de moins d'un pixel, avec un autre grain
  const poser = creerPose(renderer), POSES = poser && !FIGE ? QUALITE.poses : 0;
  function affiner(i) {
    const [x, y] = decalage(i); sous[0] = x * 2 / (L * dpr); sous[1] = y * 2 / (H * dpr); U.uGrain.value = i * .618034 % 1;
    image(); poser?.(i);
    sous[0] = sous[1] = U.uGrain.value = 0;
  }

  function definir(d) {
    if (d === dpr) return;
    dpr = d; renderer.setPixelRatio(d); renderer.setSize(L, H, false); plan.uni.uVue.value = renderer.domElement.height;
  }

  // Le titre 3D se cale au pixel sur le <h1> : c'est la page qui commande.
  function cadrer() {
    L = canvas.clientWidth; H = canvas.clientHeight;
    net = Math.min(devicePixelRatio, QUALITE.dpr); dpr = 0; definir(net);
    ajusterTitre();
    const r = h1.getBoundingClientRect(), base = h1.querySelector('i').getBoundingClientRect().bottom;
    const ppm = parseFloat(getComputedStyle(h1).fontSize) / titre.corps;
    camera.cadrer(L, H, { ppm, x: titre.x0 - (r.left - L / 2) / ppm, z: titre.base - (base - H / 2) / ppm });
    carte = tracerFil(); sale = true;
  }

  // ---------------------------------------------------------------- partition
  const t = composer(gsap);
  legender(t);
  t.eventCallback('onUpdate', () => { sale = true; });
  const st = { trigger: '#recit', start: 'top top', end: 'bottom bottom' };
  let declencheur, ou;                                     // ou() : l'endroit où la page veut l'animation, là, maintenant
  if (SOBRE) {
    // Mouvement réduit : des tableaux fixes, reliés par un fondu. Chaque étape tombe sur un état stable, légende comprise.
    const stations = [0, .21, .405, .57, .71, .785, .86, 1]; let ici = -1;
    t.progress(1).progress(0);
    declencheur = ScrollTrigger.create({ ...st, onUpdate(s) {
      let k = 0; stations.forEach((v, i) => { if (Math.abs(v - s.progress) < Math.abs(stations[k] - s.progress)) k = i; });
      if (k === ici) return; const avant = ici; ici = k;
      if (avant < 0) { t.progress(stations[k]); return; }
      gsap.to(canvas, { opacity: 0, duration: .25, overwrite: true, onComplete() { t.progress(stations[k]); sale = true; gsap.to(canvas, { opacity: 1, duration: .35 }); } });
    } });
    ou = () => stations[ici = Math.max(ici, 0)];
  } else {
    declencheur = ScrollTrigger.create({ ...st, animation: t, scrub: .7 });
    ou = () => { declencheur.getTween()?.progress(1); return declencheur.progress; };
  }

  // ---------------------------------------------------------------- allure
  // Si la machine peine, on allège pendant le mouvement : d'abord les ombres, puis la définition.
  // À l'arrêt, l'image revient en pleine définition et s'affine.
  const PALIERS = [[1, 1], [1, .5], [.84, .5], [.7, .5], [.59, .4], [.5, .4]];      // définition, échantillons d'ombre
  const COUT = PALIERS.map(([d, o]) => d * d * (.35 + .65 * o));
  let palier = 0, base = 0, verrou = FIGE, avant = 0, vain = 0, suite = 0, somme = 0, nb = 0;
  function regler(k) {
    const [d, o] = PALIERS[k];
    U.uPas.value.set(Math.max(6, Math.round(QUALITE.recherche * o)), Math.round(QUALITE.filtre * o));
    definir(Math.max(net * d, Math.min(net, QUALITE.dprMin)));
  }
  function ombreLegere() {
    if (QUALITE.ombre <= 2048) return;
    const o = soleil.lumiere.shadow; QUALITE.ombre = 2048;
    o.map?.dispose(); o.map = null; o.mapSize.set(2048, 2048); classer = creerClassement(renderer); cleOmbre = '';
  }
  function mesurer(dt) {
    if (verrou || ++suite < 4) return;                     // les premières images d'une reprise ne comptent pas
    somme += dt; nb++;
    if (nb < 20 && (nb < 4 || somme < 400)) return;        // vingt images, moins si elles traînent
    const moy = somme / nb; somme = nb = 0;
    if (moy < 21) return;
    // 30 images par seconde tout rond, malgré deux crans : la machine se bride (économie d'énergie), inutile d'abîmer l'image
    vain = moy > 32 && moy < 35 && Math.abs(moy - avant) < 1 ? vain + 1 : 0; avant = moy;
    if (vain > 1) { palier = base; verrou = true; } else palier = Math.min(palier + (moy > 45 ? 2 : 1), PALIERS.length - 1);
    ombreLegere();
  }
  // Une image dessinée pour de vrai, ombres comprises, jusqu'à ce que la puce graphique ait fini
  const gl = renderer.getContext(), pixel = new Uint8Array(4);
  const chrono = () => { const a = performance.now(); cleOmbre = ''; image(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return performance.now() - a; };

  // ---------------------------------------------------------------- chauffe : tout compiler et charger avant de montrer
  cadrer();
  await renderer.compileAsync(scene, camera.cam);
  definir(net / 4);                                        // en petit : seules comptent la compilation et la mise en mémoire
  for (const p of [.6, .9, .99, .75, .5, .3]) { t.progress(p); image(); await new Promise(requestAnimationFrame); }
  if (!FIGE) {
    // La vue la plus lourde donne l'allure de départ. Seuil large : une puce au repos démarre toujours lentement.
    t.progress(.9); definir(net); chrono(); const ms = chrono();
    while (palier < PALIERS.length - 1 && ms * COUT[palier] > 24) palier++;
    base = palier; if (palier) ombreLegere();
  }
  // Page rechargée en cours de route : le navigateur rétablit le défilement pendant la chauffe, on lui demande donc la position après.
  ScrollTrigger.update();
  const depart = ou();
  t.progress(depart); regler(0); affiner(0); image();

  if (depart > .01) { canvas.style.transition = 'opacity .6s'; setTimeout(() => { canvas.style.transition = ''; }, 700); }
  racine.classList.add('pret');
  if (matchMedia('(pointer: fine)').matches && !SOBRE && !FIGE) addEventListener('pointermove', (e) => { regard.vx = e.clientX / innerWidth * 2 - 1; regard.vy = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  let hier = performance.now(), calme = 0, pose = 0;
  gsap.ticker.add(() => {
    const ici = performance.now(), dt = ici - hier; hier = ici;      // l'horloge de GSAP lisse les retards : elle cacherait une machine à la peine
    const k = S.dedans; regard.x += (regard.vx * k - regard.x) * .06; regard.y += (regard.vy * k - regard.y) * .06;
    if (Math.abs(regard.vx * k - regard.x) + Math.abs(regard.vy * k - regard.y) > .002) sale = true;
    if (sale) { sale = false; calme = pose = 0; regler(palier); image(); mesurer(dt); }
    else if (pose < POSES && (calme += dt) > 180) { suite = 0; regler(0); affiner(pose++); }
  });

  addEventListener('resize', () => { if (canvas.clientWidth !== L || canvas.clientHeight !== H || Math.min(devicePixelRatio, QUALITE.dpr) !== net) cadrer(); });
  document.addEventListener('visibilitychange', () => { suite = 0; });
  canvas.addEventListener('webglcontextrestored', () => { cleOmbre = ''; sale = true; });

  // Outils de test : ?p=0.5 s'arrête à mi-parcours, __aplomb.aller(p) saute n'importe où.
  if (!TEST) return;
  const aller = (p) => { declencheur.disable(false); t.progress(p); image(); sale = false; return p; };
  const essai = (az, el, f = 7.6) => { Object.assign(SOLEIL[2], { 0: az, 1: el, 2: f }); cleOmbre = ''; image(); };
  const figer = (n = 16) => { for (let i = 0; i < n; i++) affiner(i); };
  window.__aplomb = { aller, figer, essai, SOLEIL, S, U, t, renderer, scene, camera, maison, image, cadrer, THREE, allure: () => ({ palier, verrou, avant: Math.round(avant), ombre: QUALITE.ombre }) };
  const p = new URLSearchParams(location.search).get('p'); if (p !== null) aller(+p);
}

brancherContact();
demarrer().catch((e) => {
  // Pas de WebGL, ou un fichier manquant : le récit reste lisible, en images fixes.
  console.error(e);
  if (window.ScrollTrigger) ScrollTrigger.getAll().forEach((d) => d.kill());
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../css/sans3d.css', import.meta.url).href;
  document.head.append(css); racine.classList.remove('pret'); racine.classList.add('sans3d');
});
