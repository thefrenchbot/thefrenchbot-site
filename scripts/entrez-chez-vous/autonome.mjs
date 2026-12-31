// Rassemble la page dans un seul fichier HTML : il s'ouvre d'un double-clic, sans serveur ni connexion.
//   node autonome.mjs [sortie]          par défaut : out/entrez-chez-vous.html
// Rien à installer. Le code reste lisible, module par module ; seuls les accès aux fichiers sont adaptés.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url)), PAGE = join(ICI, '../../public/demos/entrez-chez-vous');
const SORTIE = process.argv[2] || join(ICI, 'out/entrez-chez-vous.html');

const texte = (f) => readFileSync(join(PAGE, f), 'utf8');
const base64 = (f) => readFileSync(join(PAGE, f)).toString('base64');
const donnee = (type, f) => `url(data:${type};base64,${base64(f)})`;
function changer(s, avant, apres) {
  const bouts = s.split(avant);
  if (bouts.length !== 2) throw new Error(`Attendu une fois, trouvé ${bouts.length - 1} : ${avant.slice(0, 80)}`);
  return bouts.join(apres);
}

// ---------------------------------------------------------------- code
// Là où la page allait chercher un fichier, tout est déjà dedans.
const RETOUCHES = {
  'js/chargement.js': [
    ['const r = await fetch(url);', 'const r = embarque(url);'],
    ["const base = new URL('../assets/', import.meta.url).href;", "const base = '';"],
  ],
  'js/main.js': [
    ["(a) => barre.style.setProperty('--charge', a.toFixed(3))", '() => {}'],       // la barre avance pendant la lecture du fichier, voir plus bas
    ["const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../css/sans3d.css', import.meta.url).href;\n  document.head.append(css);", "document.getElementById('repli').media = 'all';"],
  ],
};

// Chaque module devient une fonction rangée dans MODULES, après ceux dont il a besoin.
const modules = new Map(), encours = new Set();
function ajouter(f) {
  if (modules.has(f)) return f;
  if (encours.has(f)) throw new Error(`Imports en boucle : ${f}`);
  encours.add(f);
  const rendus = [], autre = (de) => ajouter(posix.join(posix.dirname(f), de));
  let s = texte(f);
  for (const [avant, apres] of RETOUCHES[f] || []) s = changer(s, avant, apres);
  s = s
    .replace(/^import \* as (\w+) from '(.+)';$/gm, (_, nom, de) => `const ${nom} = MODULES['${autre(de)}'];`)
    .replace(/^import \{(.+)\} from '(.+)';$/gm, (_, noms, de) => `const {${noms.replaceAll(' as ', ': ')}} = MODULES['${autre(de)}'];`)
    .replace(/\bimport\('(.+?)'\)/g, (_, de) => `MODULES['${autre(de)}']`)
    .replace(/^export (const|function|async function) (\w+)/gm, (_, genre, nom) => { rendus.push(nom); return `${genre} ${nom}`; })
    .replace(/\bexport ?\{([^{}]+)\};?/g, (_, noms) => { for (const n of noms.split(',')) { const [dedans, dehors] = n.trim().split(' as '); rendus.push(dehors ? `${dehors}: ${dedans}` : dedans); } return ''; });
  if (/^(import|export)\b|import\.meta/m.test(s)) throw new Error(`Import ou export d'une forme imprévue : ${f}`);
  modules.set(f, `// ${'='.repeat(60)} ${f}\nMODULES['${f}'] = (() => {\n${s.trim()}\n${rendus.length ? `return { ${rendus.join(', ')} };\n` : ''}})();\n`);
  return f;
}
ajouter('js/main.js');
const code = (garder) => [...modules].filter(([f]) => garder(f)).map(([, s]) => s).join('\n');

function script(contenu, attributs = '') {
  if (/<\/script|<!--/i.test(contenu)) throw new Error('Ce code fermerait sa propre balise');
  return `<script${attributs}>${contenu}</script>`;
}

// ---------------------------------------------------------------- page
const page = texte('index.html'), corps = page.match(/<body>\n([\s\S]*)<\/body>/)[1];
const metas = page.slice(0, page.indexOf('<body>')).match(/^<meta (?!charset).*>$/gm).join('\n');
let style = texte('css/style.css');
const polices = style.match(/^@font-face .*$/gm);
for (const p of polices) style = changer(style, `${p}\n`, '');
const repli = texte('css/sans3d.css').replace(/url\(\.\.\/assets\/vues\/(\d)\.webp\)/g, 'var(--vue$1)');

const fichiers = readdirSync(join(PAGE, 'assets'), { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile()).map((e) => posix.join(e.parentPath.slice(join(PAGE, 'assets').length + 1), e.name)).filter((f) => !f.startsWith('vues/')).sort();

const blocs = [
  script(`const MODULES = {}, charge = (part) => document.getElementById('ligne').style.setProperty('--charge', part);`),
  '<!-- Bibliothèques : GSAP et ScrollTrigger, meshoptimizer, Three.js -->',
  script(texte('vendor/gsap.min.js')), script(texte('vendor/ScrollTrigger.min.js')),
  script(`\n${code((f) => f.startsWith('vendor/'))}`, ' type="module"'),
  '<!-- Le code de la page -->',
  script(`
// Textures et modèle voyagent dans la page, en base64, sous ce code : on les lit là, puis on libère la place.
function embarque(nom) {
  const e = document.querySelector(\`[data-fichier="\${nom}"]\`), t = atob(e.textContent), b = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i);
  e.remove(); return new Response(b);
}

${code((f) => f.startsWith('js/'))}`, ' type="module"'),
  '<!-- Textures, lumières précalculées et modèle 3D -->',
  ...fichiers.map((f) => script(base64(f.startsWith('/') ? f : `assets/${f}`), ` type="text/plain" data-fichier="${f}"`)),
  '<!-- Les images fixes, pour les navigateurs sans 3D ou sans JavaScript -->',
  `<style>:root {\n${[1, 2, 3, 4, 5, 6].map((n) => `  --vue${n}: ${donnee('image/webp', `assets/vues/${n}.webp`)};`).join('\n')}\n}</style>`,
];
// Le soulignement du titre reste une vraie barre de chargement : il avance à mesure que le navigateur lit le fichier.
const total = blocs.join('').length; let lu = 0;
const suite = blocs.map((b) => { lu += b.length; return b.length > 20000 ? `${b}\n${script(`charge(${(lu / total).toFixed(3)})`)}` : b; }).join('\n');

const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Entrez chez vous</title>
<!--
  Prototype, version en un seul fichier. Il s'ouvre dans un navigateur, sans serveur ni connexion.
  Dans l'ordre : les styles, la page, les bibliothèques, le code, puis les textures et le modèle 3D.

  Changer un texte : il est juste après <body>, en clair. La 3D se cale seule sur le titre.
  Brancher le formulaire : cherchez « const CONTACT ». Pour l'instant, il n'envoie rien et le dit.
  Avant une mise en ligne : remplacer « Aplomb », un nom fictif, et retirer la balise « robots ».

  Fichier produit par scripts/entrez-chez-vous/autonome.mjs, qui l'écrase à chaque passage.
-->
${metas}
<style>
${style.trim()}
</style>
<style id="repli" media="not all">
${repli.trim()}
</style>
<noscript><style>
${repli.trim()}
</style></noscript>
<style>
/*
${texte('fonts/LICENCE-Inter.txt').trim()}
*/
${polices.map((p) => p.replace(/url\(\.\.\/(fonts\/[\w-]+\.woff2)\)/, (_, f) => donnee('font/woff2', f))).join('\n')}
</style>
</head>
<body>
${corps}
${suite}
</body>
</html>
`;
if (/(?:src|href)="(?!#)(?!data:)/.test(corps)) throw new Error('La page pointe encore vers un fichier extérieur');
mkdirSync(dirname(SORTIE), { recursive: true });
writeFileSync(SORTIE, html);
console.log(`${SORTIE}  ${(Buffer.byteLength(html) / 1e6).toFixed(1)} Mo, ${modules.size} modules, ${fichiers.length} fichiers embarqués`);
