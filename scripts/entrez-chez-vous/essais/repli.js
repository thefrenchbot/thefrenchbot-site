// Refait les six images affichées quand la 3D est impossible (sans WebGL, sans JavaScript).
//   node essais/repli.js          la page doit être servie, voir essais.js
const { chromium } = require('playwright'); const { writeFileSync } = require('fs'); const { join } = require('path');

const SITE = process.env.SITE || 'http://localhost:4321/demos/entrez-chez-vous/index.html';
const DEST = process.env.DEST || join(__dirname, '../../../public/demos/entrez-chez-vous/assets/vues');
const VUES = [.21, .41, .569, .715, .79, 1];              // une image par légende

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } }), feuille = await b.newPage();
  await p.goto(`${SITE}?fige&dpr=1`); await p.waitForFunction(() => window.__aplomb, null, { timeout: 120000 });
  await p.addStyleTag({ content: 'header, main, main * { visibility: hidden !important }' });
  for (const [i, v] of VUES.entries()) {
    await p.evaluate((v) => { __aplomb.aller(v); if (v === 1) __aplomb.S.fin = 0; __aplomb.figer(14); }, v);      // la dernière, sans son cadre
    const png = (await p.screenshot()).toString('base64');
    const webp = await feuille.evaluate(async (d) => { const m = new Image(); m.src = 'data:image/png;base64,' + d; await m.decode(); const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); return c.toDataURL('image/webp', .8).split(',')[1]; }, png);
    writeFileSync(join(DEST, `${i + 1}.webp`), Buffer.from(webp, 'base64')); console.log(`${i + 1}.webp`);
  }
  await b.close();
})();
