// La maison : charge le modèle, l'habille, et place chaque pièce selon l'état S.
import * as THREE from '../vendor/three-r187.min.js';
import { U, habiller, profondeur, matiereSol, matiereVerre } from './matieres.js';
import { fabriquerLames } from './parquet.js';
import { arrondir } from './arrondir.js';
import { VITRES, SOCLE, HAUTEUR, PORTE, PIECE, MOBILE } from './config.js';
import { borne, etape, lisse, sortie, mix } from './etat.js';

const F = new THREE.Vector3();
const std = (o) => new THREE.MeshStandardMaterial(o);
const lin = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);
const tuile = (l, h = l, ox = 0, oy = 0) => ({ uTuile: { value: new THREE.Vector4(1 / l, 1 / h, ox, oy) } });

// Le GLB est quantifié : on repasse en mètres, autour du pivot d'origine.
// Le gros œuvre est recalé au millimètre, sinon des jours apparaissent entre deux murs.
function enMetres(mesh, pivot, caler) {
  mesh.updateWorldMatrix(true, false);
  const s = mesh.geometry, g = new THREE.BufferGeometry(), p = s.attributes.position, a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { F.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld); if (caler) F.multiplyScalar(1000).round().divideScalar(1000); F.sub(pivot); a.set([F.x, F.y, F.z], i * 3); }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  g.setAttribute('normal', s.attributes.normal);
  if (s.attributes.uv) g.setAttribute('uv', s.attributes.uv);
  if (s.attributes.uv1) g.setAttribute('lum', s.attributes.uv1);
  if (s.attributes.color) g.setAttribute('teinte', s.attributes.color);
  g.index = s.index; g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}

// Les plis d'un voilage se voient les uns à travers les autres : on les dessine du mur vers le centre de la pièce,
// donc du plus loin au plus près de l'œil. Dans le désordre, la transparence forme des carreaux.
function ordonner(g, x0) {
  const p = g.attributes.position, s = g.index.array, n = s.length / 3, t = new s.constructor(s.length);
  const loin = Float32Array.from({ length: n }, (_, f) => Math.abs(3 * x0 + p.getX(s[f * 3]) + p.getX(s[f * 3 + 1]) + p.getX(s[f * 3 + 2])));
  [...loin.keys()].sort((a, b) => loin[a] - loin[b]).forEach((f, i) => t.set(s.subarray(f * 3, f * 3 + 3), i * 3));
  g.setIndex(new THREE.BufferAttribute(t, 1));
}

export function construire({ gltf, tex, lum, cartes, env, sonde, titre, tableau }) {
  const G = new THREE.Group();
  const R = 2048;
  // monde -> lightmap pour les grandes surfaces planes
  const carte = (c) => {
    const [x, y, w, h] = c.px, kx = (w - 1) / R / (c.x1 - c.x0), kz = (h - 1) / R / (c.z1 - c.z0);
    return new THREE.Vector4((x + .5) / R - c.x0 * kx, kx, 1 - (y + .5) / R - c.z1 * kz, kz);
  };
  const lumPiece = { lmA: { value: lum.A_room }, lmB: { value: lum.B_room }, lmC: { value: lum.C_room }, uPortee: { value: new THREE.Vector3(...['A_room', 'B_room', 'C_room'].map((k) => cartes.ranges[k])) } };
  const lumMeuble = { lmB: { value: lum.B_furn }, lmC: { value: lum.C_furn }, uPortee: { value: new THREE.Vector3(1, cartes.ranges.B_furn, cartes.ranges.C_furn) } };
  const T = (n) => ({ uTexC: { value: tex[n + '_c'] }, uTexN: { value: tex[n + '_n'] } });
  const rel = (r, f = 1, d = 0) => ({ uRelief: { value: new THREE.Vector3(r, f, d) } });

  Object.assign(U.uSonde, { value: sonde.tex }); U.uSondePos.value.fromArray(sonde.pos);
  const M = {};
  const cree = (nom, o, defs, uni) => (M[nom] = habiller(std({ envMap: env, envMapIntensity: 1, ...o }), { defs, uni }));

  // --- gros œuvre
  const piece = { LM_ATLAS: '' }, blanc = lin(.86, .855, .845);
  cree('plaster', { color: blanc, roughness: .92 }, { ...piece, MONTE: '', COUPE: '', MUR: '' }, lumPiece);
  cree('concrete', { color: 0xffffff, roughness: .62 }, { ...piece, MONTE: '', COUPE: '', COULE: '', UV_MATIERE: '', TEXTURE: '' },
    { ...lumPiece, ...T('concrete'), ...tuile(5.9, 3, -3.9 / 5.9, -1 / 3), ...rel(.9), uCoule: U.uBeton });
  cree('steelmur', { color: lin(.022, .022, .023), roughness: .5, metalness: .6 }, { ...piece, MONTE: '' }, lumPiece);
  cree('chape', { color: blanc, roughness: .92 }, piece, lumPiece);
  cree('ceiling', { color: lin(.88, .88, .875), roughness: .95 }, piece, lumPiece);
  const dalle = { ...T('terrace'), ...tuile(2), ...rel(.7), uCoule: U.uTerrasse };
  cree('terrace', { color: 0xffffff, roughness: .75 }, { LM_PLAN: '', UV_MATIERE: '', TEXTURE: '', COULE: '', COULE_SOL: '', TITRE: '' },
    { ...lumPiece, ...dalle, uCarte: { value: carte(cartes.charts.terrace) }, uCarteA: { value: carte(cartes.charts.terrace) } });
  cree('slab', { color: 0xffffff, roughness: .75 }, { ...piece, UV_MATIERE: '', TEXTURE: '', COULE: '', COULE_SOL: '' }, { ...lumPiece, ...dalle });
  cree('porte', { color: 0xffffff, roughness: .5 }, { ...piece, MONTE: '', UV_MATIERE: '', TEXTURE: '', VIENT: '' }, { ...lumPiece, ...T('oak'), ...tuile(1, .5), ...rel(.8), uVient: { value: 0 } });
  cree('bronze', { color: lin(.055, .050, .046), roughness: .42, metalness: .75 }, { MONTE: '', CADRE: '' });
  const sol = carte(cartes.charts.floor);
  cree('lames', { color: 0xffffff, roughness: .4 }, { LM_PLAN: '', LAMES: '', TEXTURE: '' },
    { ...lumPiece, ...T('oakfloor'), ...rel(.55, .86, .02), uCarte: { value: sol }, uCarteA: { value: sol } });
  const roule = { value: new THREE.Vector3(0, 0, 3.7) };
  cree('wool', { color: lin(1.02, 1., .97), roughness: 1 }, { LM_PLAN: '', TAPIS: '', UV_MATIERE: '', TEXTURE: '' },
    { ...lumPiece, ...T('wool'), ...tuile(.42), ...rel(1.2), uCarte: { value: carte(cartes.charts.rug) }, uCarteA: { value: sol }, uRoule: roule });

  // --- mobilier
  const meuble = { LM_ATLAS: '', SANS_A: '' }, tx = { ...meuble, UV_MATIERE: '', TEXTURE: '' };
  cree('oak', { color: 0xffffff }, tx, { ...lumMeuble, ...T('oak'), ...tuile(1, .5), ...rel(.8) });
  cree('fabric', { color: lin(1.04, 1.03, 1.0), roughness: .95 }, tx, { ...lumMeuble, ...T('boucle'), ...tuile(.30), ...rel(1.3) });
  cree('leather', { color: 0xffffff }, tx, { ...lumMeuble, ...T('leather'), ...tuile(.34), ...rel(.8, .9, .0) });
  cree('laine', { color: lin(1.02, 1., .97), roughness: 1 }, tx, { ...lumMeuble, ...T('wool'), ...tuile(.30), ...rel(1.1) });
  cree('throw', { color: lin(.86, .81, .73), roughness: 1 }, tx, { ...lumMeuble, ...T('wool'), ...tuile(.20), ...rel(1.3) });
  cree('travertine', { color: 0xffffff }, tx, { ...lumMeuble, ...T('travertine'), ...tuile(1), ...rel(.8) });
  cree('steel', { color: lin(.022, .022, .023), roughness: .48, metalness: .6 }, meuble, lumMeuble);
  cree('ceramic', { color: lin(.80, .77, .72), roughness: .52 }, meuble, lumMeuble);
  cree('ceramicdark', { color: lin(.05, .047, .045), roughness: .42 }, meuble, lumMeuble);
  cree('book', { color: 0xffffff, roughness: .75 }, { ...meuble, TEINTE_SOMMET: '' }, lumMeuble);
  cree('paper', { color: 0xffffff, roughness: .85 }, tx, { ...lumMeuble, uTexC: { value: tableau.c }, uTexN: { value: tableau.n }, uRelief: { value: new THREE.Vector3(0, 1, 0) }, uTuile: { value: new THREE.Vector4(1 / 1.456, 1 / .976, (-7 + .128) / 1.456, (-7 + 2.208) / .976) } });

  // --- végétal et voilages : pas de lightmap, mais la lumière les traverse
  cree('leaf', { color: lin(.17, .20, .11), roughness: .55, side: THREE.DoubleSide }, { FEUILLAGE: '', TRAVERSE: '.9' });
  cree('bark', { color: lin(.2, .16, .12), roughness: .9 });
  M.leafIn = habiller(std({ envMap: env, color: lin(.17, .20, .11), roughness: .55, side: THREE.DoubleSide }), { defs: { FEUILLAGE: '', INTERIEUR: '', TRAVERSE: '.9' } });
  M.barkIn = habiller(std({ envMap: env, color: lin(.2, .16, .12), roughness: .9 }), { defs: { INTERIEUR: '' } });
  cree('linen', { color: lin(.90, .885, .86), roughness: 1, side: THREE.DoubleSide, transparent: true, depthWrite: true, forceSinglePass: true }, { FEUILLAGE: '', INTERIEUR: '', VOILE: '', TRAVERSE: '.75' });

  // --- passes d'ombre
  const dMonte = profondeur({ MONTE: '' });
  const dLames = profondeur({ LAMES: '' });
  const dTapis = profondeur({ TAPIS: '' }, { uRoule: roule });
  const dFeuille = profondeur({ DOUBLE: '' });

  // --- pièces
  const P = {}, dedans = new Set(['olive']);
  for (const n of [...gltf.scene.children]) {
    const g = new THREE.Group(); g.name = n.name;
    const pivot = new THREE.Vector3().fromArray(n.userData.pivot || [0, 0, 0]);
    n.traverse((o) => {
      if (!o.isMesh) return;
      let k = o.material.name;
      if (k === 'oak' && n.name === 'door') k = 'porte';
      if (k === 'steel' && (n.name === 'firebox' || n.name === 'door')) k = 'steelmur';
      if (k === 'terrace' && n.name === 'slab') k = 'slab';
      if (k === 'wool') k = 'laine';
      if (k === 'oakfloor') k = 'chape';
      if (dedans.has(n.name) && (k === 'leaf' || k === 'bark')) k += 'In';
      if (n.name === 'gobo') k = 'leaf';
      const mat = M[k]; if (!mat) throw new Error('Matière inconnue : ' + o.material.name + ' (' + n.name + ')');
      let geo = enMetres(o, pivot, /^(wall|floor|slab|terrace|roof|hearth|fire|frame|door)/.test(n.name));
      if (/^(vase|bowl)/.test(n.name)) geo = arrondir(geo, MOBILE ? 2 : 3);
      if (k === 'linen') ordonner(geo, pivot.x);
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = k !== 'linen';                         // l'ombre des voilages est calculée par formule (shaders.js)
      if (mat.defines.MONTE !== undefined) m.customDepthMaterial = dMonte;
      if (k === 'leaf' || k === 'bark' || k === 'leafIn') m.customDepthMaterial = dFeuille;
      g.add(m);
    });
    g.position.copy(pivot); g.userData.base = pivot.clone();
    P[n.name] = g; G.add(g);
  }
  P.floor.position.y = -.0165; P.floor.children[0].castShadow = false;
  P.terrace.children[0].castShadow = true;
  P.gobo.traverse((o) => o.layers.set(1));
  // Couvre-joint au dos du battant : sans lui, les 5 mm de jeu de la porte laissent voir la page blanche.
  P.door.add(new THREE.Mesh(new THREE.PlaneGeometry(PORTE.x1 - PORTE.x0 + .002, HAUTEUR).translate((PORTE.x0 + PORTE.x1) / 2, HAUTEUR / 2, PIECE.z0 - .056)
    .translate(-P.door.position.x, -P.door.position.y, -P.door.position.z), M.bronze));

  const lames = new THREE.Mesh(fabriquerLames(), M.lames);
  lames.customDepthMaterial = dLames; lames.frustumCulled = false; lames.name = 'lames'; G.add(lames);

  const gt = new THREE.BoxGeometry(3.7, .022, 2.7, 150, 1, 20).translate(0, .011, 0);
  { const p = gt.attributes.position, uv = gt.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 7) / 14, (p.getZ(i) + 7) / 14); }
  const tapis = new THREE.Mesh(gt, M.wool); tapis.position.set(.75, 0, -.30); tapis.customDepthMaterial = dTapis; tapis.castShadow = true; tapis.frustumCulled = false; G.add(tapis);

  // --- vitrages
  const vitres = VITRES.map((v, i) => {
    const uni = { uVu: { value: 0 } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(v.x1 - v.x0 - .08, HAUTEUR - .085), matiereVerre(uni));
    m.position.set((v.x0 + v.x1) / 2, HAUTEUR / 2 - .008, v.z); m.renderOrder = 10; G.add(m);
    return { m, uni, x: m.position.x, i };
  });

  // --- la page blanche
  const papier = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), matiereSol(lum.contact));
  papier.name = 'papier'; papier.renderOrder = -1; G.add(papier);

  // ------------------------------------------------------------------ mise en place
  // [pièce, ordre d'arrivée] : le gros d'abord, les gestes ensuite
  const ordre = ['library', 'sofa', 'chair2', 'tableA', 'chair1', 'lamp', 'tableB', 'art'];
  // ce qui voyage avec un meuble : le canapé arrive garni, la table dressée
  const avec = { sofa: ['seat0', 'seat1', 'seat2', 'back0', 'back1', 'back2', 'pillow1', 'pillow2', 'throw'], tableA: ['cb0', 'cb1', 'vase1', 'bowl'] };
  const suites = ['vase2', 'olive', 'vase3'];
  const livres = Array.from({ length: 12 }, (_, i) => 'books' + i).filter((k) => P[k]);
  const pose = (g, t, haut, tour = 0) => {
    const e = sortie(t, 3.2);
    g.visible = t > 0;
    g.position.y = g.userData.base.y + (1 - e) * haut;
    g.rotation.y = (1 - e) * tour;
    return e;
  };
  const zones = { sofa: [.6, -1.98, 1.15], tableA: [.72, -.38, .62], tableB: [1.3, .05, .42], chair1: [-.28, 1.02, .55], chair2: [1.72, 1.22, .55], lamp: [-1.32, -2.2, .35], library: [3.26, -2.63, .95] };

  // Dedans, l'exposition monte : on densifie le chêne et le cuir pour qu'ils gardent leur couleur au soleil.
  const nu = lin(1, 1, 1), dense = [[M.lames, lin(.80, .73, .64)], [M.leather, lin(.66, .50, .38)]];

  function appliquer(S) {
    U.uJour.value = S.jour; U.uTrait.value = S.trait; U.uPoche.value = S.poche; U.uMurs.value = S.murs;
    U.uParquet.value = S.parquet; U.uBeton.value = S.beton; U.uTerrasse.value = S.terrasse;
    U.uToit.value = lisse(.35, 1, S.toit); U.uTeinte.value = lisse(.1, .8, S.parquet);
    papier.position.y = -SOCLE * S.socle - .004;

    // la porte se referme le long de l'arc tracé sur le plan
    P.door.rotation.y = -Math.PI / 2 * (1 - S.porte);
    M.porte.userData.uni.uVient.value = S.porte;

    lames.visible = S.parquet > 0; lames.castShadow = S.parquet > 0 && S.parquet < 1;
    P.floor.visible = S.parquet < 1;

    tapis.visible = S.tapis > 0;
    const a = borne(S.tapis / .3), b = lisse(.25, 1, S.tapis);
    roule.value.set(b, (1 - sortie(a, 3)) * 6, 3.7);

    let av = {};
    ordre.forEach((k, i) => { av[k] = pose(P[k], etape(S.meubles, i, ordre.length, .62), k === 'art' ? 5 : 7, [0, 0, -.5, 0, .5, 0, 0, 0][i]); });
    for (const k in avec) for (const j of avec[k]) { P[j].visible = P[k].visible; P[j].position.y = P[j].userData.base.y + P[k].position.y - P[k].userData.base.y; }
    suites.forEach((k, i) => pose(P[k], etape(S.objets, i, suites.length, .6), 5));
    U.uObjets.value = lisse(.92, 1, S.objets);
    livres.forEach((k, i) => pose(P[k], etape(S.livres, i, livres.length, .7), 5));
    Object.keys(zones).forEach((k, i) => { const z = zones[k], t = av[k]; U.uPieces.value[i].set(z[0], z[1], z[2], t * t * t); });
    U.uArt.value.set(av.sofa, av.library >= .999 ? 1 : 0, av.art >= .999 ? 1 : 0, Math.min(1, S.meubles));

    // voilages tirés le long du rail
    const r = lisse(0, 1, S.rideaux), ke = mix(.16, 1, r), kw = mix(.5, 1, r), hv = sortie(borne(S.rideaux * 3)), E = P.curtainE, W = P.curtainW;
    E.visible = W.visible = S.rideaux > 0;
    E.scale.set(ke, hv, mix(1.3, 1, r)); W.scale.set(kw, hv, 1);
    U.uVoiles.value[0].set(E.position.x - 1.67 * ke, E.position.x, hv ? 2.98 * hv : -9, 6 / ke);       // largeur déployée, plis au mètre
    U.uVoiles.value[1].set(W.position.x, W.position.x + .42 * kw, hv ? 2.98 * hv : -9, 19 / kw);

    P.tree.visible = S.arbre > 0; P.tree.scale.setScalar(Math.max(1e-3, sortie(S.arbre, 2.4))); P.tree.rotation.y = (1 - S.arbre) * -.7;
    P.tree.position.y = papier.position.y;

    // la dalle de toiture descend sur ses murs
    P.roof.visible = S.toit > 0; P.roof.position.y = P.roof.userData.base.y - .004 + (1 - sortie(S.toit, 2.2)) * 11;

    // vantaux : le vitrage glisse dans son cadre, puis le premier s'ouvre
    const dx = 2.62 * S.ouvre;
    P.frame1.position.x = P.frame1.userData.base.x + dx;
    for (const v of vitres) {
      const t = etape(S.verre, v.i, 3, .5), e = sortie(t, 3);
      v.m.visible = t > 0; v.uni.uVu.value = lisse(0, .35, t);
      v.m.position.y = HAUTEUR / 2 - .008 + (1 - e) * 3.2; v.m.position.x = v.x + (v.i ? 0 : dx);
    }

    // feuillage hors champ : n'existe que par son ombre, à l'intérieur
    P.gobo.visible = S.dedans > 0;
    for (const [m, c] of dense) m.color.copy(nu).lerp(c, S.dedans);
    P.gobo.position.set(-1.4 - 3.4 * (1 - S.dedans), 3.5 + 1.6 * (1 - S.dedans), 5.4);
  }
  return { G, P, M, appliquer, papier, tapis, lames, vitres };
}
