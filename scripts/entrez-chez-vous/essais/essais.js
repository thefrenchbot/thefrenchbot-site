// Vérifie la page dans un vrai navigateur. Chaque essai répond OK ou ÉCHEC ; un seul échec et la commande sort en erreur.
//   node essais/essais.js [cas] [largeur hauteur]
//   cas : aller-retour | molette | reprise | zoom | allure | retard | titre | contact | sobre | sans3d | sansjs (tous si rien n'est précisé)
// La page doit être servie : npm run dev à la racine du site, ou SITE=… pour une autre adresse (http://… ou file://…).
const { chromium } = require('playwright');
const { createHash } = require('crypto');

const SITE = process.env.SITE || 'http://localhost:4321/demos/entrez-chez-vous/index.html';
const LOGICIEL = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];     // rendu sans carte graphique

const attendre = (p) => p.waitForFunction(() => /pret|sans3d/.test(document.documentElement.className) && (window.__aplomb || /sans3d/.test(document.documentElement.className)), null, { timeout: 120000, polling: 50 });
const avancee = (p) => p.evaluate(() => +__aplomb.t.progress().toFixed(3));
const course = (p) => p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const defiler = (p, y) => p.evaluate((y) => scrollTo(0, y), y);

// Une page dont on note les erreurs : la moindre fait échouer l'essai.
async function ouvrir(b, largeur, hauteur, options = {}) {
  const p = await b.newPage({ viewport: { width: largeur, height: hauteur }, ...options });
  p.on('pageerror', (e) => b.erreurs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && b.erreurs.push(m.text().slice(0, 300)));
  return p;
}

// Chaque essai rend [réussi, ce qu'on a vu].
const CAS = {
  // On descend, puis on remonte par le vrai défilement : même position, même image, au pixel.
  async 'aller-retour'(b, L = 480, H = 300) {
    const p = await ouvrir(b, +L, +H);
    await p.goto(`${SITE}?fige&dpr=1`); await attendre(p);
    const max = await course(p), points = [0, .05, .12, .19, .25, .31, .38, .45, .52, .58, .63, .68, .75, .80, .85, .9, .95, .97, 1];
    const photo = async (v) => {
      const y = Math.round(v * max);
      await defiler(p, y);
      await p.waitForFunction((q) => Math.abs(__aplomb.t.progress() - q) < 2e-5, y / max, { timeout: 30000 });
      await p.waitForTimeout(120);
      return createHash('md5').update(await p.screenshot()).digest('hex');
    };
    const aller = [], retour = [];
    for (const v of points) aller.push(await photo(v));
    for (const v of [...points].reverse()) retour.unshift(await photo(v));
    const differents = points.filter((_, i) => aller[i] !== retour[i]), distinctes = new Set(aller).size;
    return [!differents.length && distinctes === points.length, `${points.length - differents.length}/${points.length} images identiques à l'aller et au retour${differents.length ? `, différentes à ${differents}` : ''}`];
  },

  // La page ne bouge que si on la fait défiler, et elle suit la molette dans les deux sens.
  async molette(b) {
    const p = await ouvrir(b, 640, 400);
    await p.goto(`${SITE}?test`); await attendre(p);
    const y0 = await p.evaluate(() => scrollY); await p.waitForTimeout(1500);
    const seul = await p.evaluate(() => scrollY) !== y0, bas = [], haut = [];
    await p.mouse.move(320, 200);
    for (let i = 0; i < 14; i++) { await p.mouse.wheel(0, 340); await p.waitForTimeout(160); bas.push(await avancee(p)); }
    for (let i = 0; i < 8; i++) { await p.mouse.wheel(0, -500); await p.waitForTimeout(160); haut.push(await avancee(p)); }
    const suit = bas.at(-1) > .3 && haut.at(-1) < bas.at(-1) - .3 && bas.every((v, i) => !i || v >= bas[i - 1]) && haut.every((v, i) => !i || v <= haut[i - 1]);
    return [!seul && suit, `défilement automatique : ${seul ? 'OUI' : 'aucun'} ; suit la molette : ${suit ? 'oui' : `NON (${bas} puis ${haut})`}`];
  },

  // Page rechargée en cours de route : on reprend au même endroit, sans rejouer le film.
  async reprise(b) {
    const p = await ouvrir(b, 480, 300), vus = []; let ok = true;
    await p.goto(`${SITE}?test`); await attendre(p);
    for (const v of [.5, 1]) {
      await defiler(p, await course(p) * v); await p.waitForTimeout(1500);
      await p.reload(); await attendre(p);
      const debut = await avancee(p); await p.waitForTimeout(1000); const suite = await avancee(p);
      ok &&= Math.abs(debut - v) < .01 && Math.abs(suite - v) < .01; vus.push(`rechargée à ${v}, reprise à ${debut} puis ${suite}`);
    }
    return [ok, vus.join(' ; ')];
  },

  // Zoom du navigateur et changement de format : la définition suit.
  async zoom(b) {
    const p = await ouvrir(b, 800, 500);
    await p.goto(`${SITE}?fige`); await attendre(p);
    const c = await p.context().newCDPSession(p), vus = []; let ok = true;
    for (const [width, height, deviceScaleFactor] of [[400, 250, 2], [800, 500, 1], [500, 800, 1.5]]) {
      await c.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: false }); await p.waitForTimeout(700);
      const [l, h] = await p.evaluate(() => { const e = __aplomb.renderer.domElement; return [e.width, e.height]; });
      const net = l === width * deviceScaleFactor && h === height * deviceScaleFactor;
      ok &&= net; vus.push(`${width}×${height} à ${deviceScaleFactor} : ${net ? 'net' : `FLOU (${l}×${h})`}`);
    }
    return [ok, vus.join(', ')];
  },

  // Machine à la peine : la page s'allège en mouvement, revient en pleine définition à l'arrêt, puis ne calcule plus rien.
  async allure(b, L = 400, H = 250) {
    const p = await ouvrir(b, +L, +H, { deviceScaleFactor: 2 });
    await p.goto(`${SITE}?test`); await attendre(p);
    const lire = () => p.evaluate(() => ({ definition: __aplomb.renderer.getPixelRatio(), images: __aplomb.renderer.info.render.frame, ...__aplomb.allure() }));
    await p.mouse.move(L / 2, H / 2); let mini = 9;
    for (let i = 0; i < 60; i++) { await p.mouse.wheel(0, 60); await p.waitForTimeout(100); mini = Math.min(mini, (await lire()).definition); }
    for (let i = 1; i < 40; i++) {
      const x = await lire(); await p.waitForTimeout(1000); const y = await lire();
      if (x.images === y.images) return [y.definition >= 1.5 && mini <= y.definition, `en mouvement : définition ${mini.toFixed(2)} (palier ${y.palier}) ; à l'arrêt : ${y.definition}, plus aucun calcul après ${i} s`];
    }
    return [false, 'la page calcule encore après 40 s sans rien toucher'];
  },

  // Sans carte graphique, l'image rejoint le défilement en quelques images : elle ne court pas derrière.
  async retard(b) {
    const p = await ouvrir(b, 1280, 800);
    await p.goto(`${SITE}?test`); await attendre(p);
    const [ms, images] = await p.evaluate(() => new Promise((fin) => {
      const t0 = performance.now(); let n = 0; scrollTo(0, 1e6);
      const suivre = () => { const ms = Math.round(performance.now() - t0); n++; if (__aplomb.t.progress() > .998 || ms > 20000) fin([ms, n]); else requestAnimationFrame(suivre); };
      requestAnimationFrame(suivre);
    }));
    return [ms < 1500 || images <= 4, `du haut au bas de la page : l'image arrive en ${ms} ms, ${images} images`];
  },

  // On change le titre : il tient à l'écran, et la 3D se pose toujours dessus.
  async titre(b) {
    const vus = []; let ok = true;
    // étendue des pixels sombres, en-tête et pied de page exclus
    const encre = async (p, l, h) => p.evaluate(async (png) => {
      const i = new Image(); i.src = `data:image/png;base64,${png}`; await i.decode();
      const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d'); c.drawImage(i, 0, 0);
      const d = c.getImageData(0, 0, i.width, i.height).data, r = [1e4, 1e4, 0, 0];
      for (let k = 0; k < d.length; k += 4) if (d[k] < 128) { const x = k / 4 % i.width, y = Math.floor(k / 4 / i.width); r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y); }
      return r;
    }, (await p.screenshot({ clip: { x: 0, y: 80, width: l, height: h - 160 } })).toString('base64'));
    for (const [l, h, texte] of [[390, 780, 'Entrez chez vous.'], [390, 780, 'Bienvenue dans votre maison.'], [1000, 600, 'Et si vous rentriez enfin chez vous ?']]) {
      const p = await ouvrir(b, l, h);
      await p.addInitScript((t) => new MutationObserver((_, o) => { const n = document.querySelector('h1')?.firstChild; if (n) { o.disconnect(); n.data = t; } }).observe(document, { childList: true, subtree: true }), texte);
      await p.goto(`${SITE}?fige&dpr=1`); await attendre(p);
      const en3d = await encre(p, l, h); await p.evaluate(() => document.documentElement.classList.remove('pret')); await p.waitForTimeout(400); const page = await encre(p, l, h);
      const ecart = Math.max(...en3d.map((v, i) => Math.abs(v - page[i]))), tient = page[0] > l * .03 && page[2] < l * .97;
      ok &&= tient && ecart <= 1; vus.push(`${texte.length} signes sur ${l} px : ${tient ? 'tient' : 'COUPÉ'}, écart avec la 3D ${ecart} px`);
      await p.close();
    }
    return [ok, vus.join(' ; ')];
  },

  // Le formulaire répond et se ferme au clavier. Rien ne part : l'envoi, s'il est branché, est intercepté.
  async contact(b) {
    const p = await ouvrir(b, 390, 844);
    await p.route('**', (r) => (r.request().method() === 'GET' ? r.continue() : r.fulfill({ status: 200, body: '{}' })));
    await p.goto(`${SITE}?fige`); await attendre(p);
    await p.click('header [data-contact]'); await p.fill('[name=nom]', 'Camille Martin'); await p.fill('[name=email]', 'camille@exemple.fr'); await p.click('.plein'); await p.waitForTimeout(300);
    const dit = await p.evaluate(() => document.getElementById('etat').textContent); await p.keyboard.press('Escape');
    const ferme = await p.evaluate(() => !document.getElementById('contact').open);
    return [!!dit && ferme, `« ${dit} » ; fermé au clavier : ${ferme ? 'oui' : 'NON'}`];
  },

  // Réglage système « réduire les animations » : des tableaux fixes, reliés par un fondu.
  async sobre(b) {
    const p = await ouvrir(b, 640, 400, { reducedMotion: 'reduce' });
    await p.goto(`${SITE}?test`); await attendre(p);
    const max = await course(p), vus = new Set();
    for (let i = 0; i <= 10; i++) { await defiler(p, max * i / 10); await p.waitForTimeout(1100); vus.add(await avancee(p)); }
    const bouton = await p.evaluate(() => getComputedStyle(document.getElementById('appel')).visibility);
    return [[...vus].join(' ') === '0 0.21 0.405 0.57 0.71 0.785 0.86 1' && bouton === 'visible', `tableaux : ${[...vus].join(' ')} ; bouton : ${bouton}`];
  },

  async sans3d(b) {
    const p = await b.newPage({ viewport: { width: 1200, height: 800 } });        // l'absence de WebGL est signalée en console : normal ici
    await p.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await p.goto(SITE); await attendre(p); await p.waitForTimeout(500);
    const [classe, bouton] = await p.evaluate(() => [document.documentElement.className, getComputedStyle(document.getElementById('appel')).visibility]);
    return [classe === 'sans3d' && bouton === 'visible', `sans WebGL : ${classe}, bouton ${bouton}`];
  },

  async sansjs(b) {
    const p = await ouvrir(b, 390, 844, { javaScriptEnabled: false }); let vues = 0;
    await p.goto(SITE); await p.waitForTimeout(800);
    for (let i = 1; i <= 6; i++) vues += (await p.locator(`#l${i}`).screenshot()).length > 16000;      // la photo d'un bloc sans son image pèse moins de 14 Ko
    return [vues === 6, `sans JavaScript : ${vues}/6 images de repli`];
  },
};

(async () => {
  const [cas, ...reste] = process.argv.slice(2), b = await chromium.launch({ args: LOGICIEL });
  for (const nom of cas ? [cas] : Object.keys(CAS)) {
    b.erreurs = [];
    let ok, dit; try { [ok, dit] = await CAS[nom](b, ...reste); } catch (e) { ok = false; dit = e.message.slice(0, 300); }
    if (b.erreurs.length) { ok = false; dit += ` ; erreurs : ${b.erreurs.join(' | ')}`; }
    if (!ok) process.exitCode = 1;
    console.log(ok ? 'OK   ' : 'ÉCHEC', nom.padEnd(13), dit);
  }
  await b.close();
})();
