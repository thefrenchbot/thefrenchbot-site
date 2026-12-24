// Illustrations du blog : node scripts/illustrations/blog.cjs <sortie> [filtre]
// Lit blog-specs.txt (une ligne = slug~nom~gabarit|arguments), écrit <sortie>/<slug>/<nom>.png
// Nécessite Playwright + Chromium. Les icônes (Lucide, licence ISC) sont dans blog-icons.json.
const fs = require('node:fs'), path = require('node:path');
const { chromium } = require('playwright');
(async () => {
  const [out, filter] = process.argv.slice(2);
  const icons = JSON.parse(fs.readFileSync(path.join(__dirname, 'blog-icons.json')));
  const specs = fs.readFileSync(path.join(__dirname, 'blog-specs.txt'), 'utf8').split('\n').filter((l) => l && l[0] !== '#' && (!filter || new RegExp(filter).test(l)));
  const browser = await chromium.launch();
  let i = 0;
  const work = async () => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 675 }, deviceScaleFactor: 4 / 3 });
    await page.goto('file://' + path.join(__dirname, 'blog.html'));
    while (i < specs.length) {
      const [slug, name, spec] = specs[i++].split('~');
      const [layout, ...args] = spec.split('|');
      const seed = [...slug + name].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 997, 7);
      try {
        const z = await page.evaluate(([l, a, ic, s]) => window.draw(l, a, ic, s), [layout, args, icons, seed]);
        if (z[2] < 0.72) console.log('PETIT', z[2].toFixed(2), slug, name);
        await page.evaluate(() => document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))));
        fs.mkdirSync(path.join(out, slug), { recursive: true });
        await page.screenshot({ path: path.join(out, slug, name + '.png') });
      } catch (e) { console.log('ERREUR', slug, name, e.message.split('\n')[0]); }
    }
  };
  await Promise.all(Array.from({ length: 4 }, work));
  await browser.close();
})();
