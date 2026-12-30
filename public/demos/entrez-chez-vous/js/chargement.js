// Chargement. Chaque fichier compte pour son poids : la barre de progression est le soulignement du titre.
import * as THREE from '../vendor/three-r187.min.js';
import { QUALITE } from './config.js';

const TEXTURES = ['oakfloor', 'oak', 'concrete', 'terrace', 'boucle', 'wool', 'leather', 'travertine'];
const LUMIERES = ['A_room', 'B_room', 'C_room', 'B_furn', 'C_furn'];

async function lire(url, suivi) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} : ${r.status}`);
  const total = +r.headers.get('content-length') || 0;
  if (!r.body || !total) { const b = await r.arrayBuffer(); suivi(1); return b; }
  const lecteur = r.body.getReader(), bouts = []; let n = 0;
  for (;;) {
    const { done, value } = await lecteur.read(); if (done) break;
    bouts.push(value); n += value.length; suivi(Math.min(1, n / total));
  }
  const b = new Uint8Array(n); let i = 0; for (const c of bouts) { b.set(c, i); i += c.length; }
  suivi(1);
  return b.buffer;
}

const image = (buf, o = {}) => createImageBitmap(new Blob([buf], { type: 'image/webp' }), { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...o });

function pixels(bmp) {
  const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0);
  return x.getImageData(0, 0, c.width, c.height);
}

// Panorama en radiance -> environnement préfiltré par rugosité
function environnement(renderer, l, h, remplir) {
  const d = new Uint16Array(l * h * 4), demi = THREE.DataUtils.toHalfFloat;
  remplir((x, y, r, g, b) => { const i = (y * l + x) * 4; d[i] = demi(r); d[i + 1] = demi(g); d[i + 2] = demi(b); d[i + 3] = 15360; });
  const t = new THREE.DataTexture(d, l, h, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.LinearSRGBColorSpace;
  t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true;
  const g = new THREE.PMREMGenerator(renderer), rt = g.fromEquirectangular(t);
  t.dispose(); g.dispose();
  return rt.texture;
}

export async function charger(renderer, avancement) {
  const poids = {}, faits = {};
  const prendre = (url, ko) => {
    poids[url] = ko; faits[url] = 0;
    return lire(url, (f) => {
      faits[url] = f; let a = 0, b = 0;
      for (const k in poids) { a += poids[k] * faits[k]; b += poids[k]; }
      avancement(a / b);
    });
  };
  const base = new URL('../assets/', import.meta.url).href;
  const aniso = Math.min(QUALITE.aniso, renderer.capabilities.getMaxAnisotropy());

  const texture = async (nom, ko) => {
    const t = new THREE.Texture(await image(await prendre(`${base}tex/${nom}.webp`, ko)));
    t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso;
    t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
    if (nom.endsWith('_c')) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  const lumiere = async (nom, ko) => {
    const buf = await prendre(`${base}lum/lm_${nom}.webp`, ko);
    let b = await image(buf);
    if (QUALITE.lumiere < 1 && b.width > 1024) b = await image(buf, { resizeWidth: b.width * QUALITE.lumiere, resizeHeight: b.height * QUALITE.lumiere, resizeQuality: 'high' });
    const t = new THREE.Texture(b);
    t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    return t;
  };

  const tex = {}, lum = {};
  const [glb, meta, sondeMeta, sondeBuf, contact] = await Promise.all([
    prendre(`${base}salon.glb`, 1200),
    prendre(`${base}lum/meta.json`, 1), prendre(`${base}lum/probe.json`, 1),
    prendre(`${base}lum/probe.webp`, 20), prendre(`${base}lum/contact.webp`, 20),
    ...TEXTURES.flatMap((n) => ['_c', '_n'].map(async (s) => { tex[n + s] = await texture(n + s, 55); })),
    ...LUMIERES.map(async (n) => { lum[n] = await lumiere(n, 180); }),
  ]);
  const json = (b) => JSON.parse(new TextDecoder().decode(b));

  const c = new THREE.Texture(await image(contact));
  c.flipY = false; c.generateMipmaps = false; c.minFilter = c.magFilter = THREE.LinearFilter; c.needsUpdate = true;
  lum.contact = c;

  // Dehors : une page blanche, un ciel clair.
  const env = environnement(renderer, 128, 64, (poser) => {
    for (let y = 0; y < 64; y++) for (let x = 0; x < 128; x++) {
      const e = Math.sin((y + .5 - 32) / 64 * Math.PI);            // -1 sol, 1 zénith
      const k = e < 0 ? .82 : .95 - .25 * e; poser(x, y, k * (e < 0 ? 1 : .97), k * .99, k * (e < 0 ? .98 : 1.04));
    }
  });
  // Dedans : panorama de la pièce, calculé avec les lightmaps.
  const sm = json(sondeMeta), px = pixels(await image(sondeBuf, { resizeWidth: 512, resizeHeight: 256, resizeQuality: 'high' }));
  const sonde = {
    pos: sm.pos,
    tex: environnement(renderer, 512, 256, (poser) => {
      for (let y = 0; y < 256; y++) for (let x = 0; x < 512; x++) {
        const i = ((255 - y) * 512 + x) * 4, f = (v) => (v / 255) ** 2 * sm.range;
        poser(x, y, f(px.data[i]), f(px.data[i + 1]), f(px.data[i + 2]));
      }
    }),
  };

  // Certains environnements bloquent WebAssembly : on bascule alors sur le décodeur JavaScript.
  let decodeur = THREE.MeshoptDecoder;
  try { await decodeur.ready; if (!decodeur.supported) throw 0; } catch { decodeur = (await import('../vendor/meshopt-reference.js')).MeshoptDecoder; }
  const gltf = await new THREE.GLTFLoader().setMeshoptDecoder(decodeur).parseAsync(glb, '');
  return { gltf, tex, lum, env, sonde, cartes: json(meta) };
}
