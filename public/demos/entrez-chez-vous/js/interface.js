// Tout ce qui est HTML : légendes, bouton final, formulaire. Les fondus vivent dans la même timeline que la 3D.
import { CONTACT } from './config.js';

const $ = (s, r = document) => r.querySelector(s);

// Légendes : [sélecteur, entrée, sortie]
const LEGENDES = [
  ['#l1', 15.5, 25], ['#l2', 28.5, 40.5], ['#l3', null, 57.5], ['#l4', 60.5, 71], ['#l5', 73.5, 79], ['#l6', 96.7, null],
];

export function legender(t) {
  for (const [s, entre, sort] of LEGENDES) {
    const e = $(s);
    if (entre !== null) t.fromTo(e, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 2.4, ease: 'power2.out' }, entre);
    if (sort !== null) t.to(e, { autoAlpha: 0, y: -20, duration: 1.8, ease: 'power1.in' }, sort);
  }
  // un mot par matière, au moment où elle arrive
  t.set('#l3', { autoAlpha: 1, y: 0 }, 43);
  document.querySelectorAll('#l3 span').forEach((m, i) => t.fromTo(m, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 2, ease: 'power2.out' }, [43.5, 47.5, 53.5][i]));
  t.to('#indice', { autoAlpha: 0, duration: 1.6 }, .6);
  // la ligne revient et dessine le bouton
  t.fromTo('#fil path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 3, ease: 'sine.inOut' }, 96);
  t.fromTo('#appel', { autoAlpha: 0 }, { autoAlpha: 1, duration: .8 }, 97.6);
  t.fromTo('#appel', { '--plein': 0 }, { '--plein': 1, duration: .8 }, 99);
}

// Le fil : la ligne du début revient, souligne la dernière phrase et finit en bouton. Un seul tracé.
// Renvoie aussi le rectangle où l'image vient se poser, au-dessus de la phrase.
export function tracerFil() {
  const svg = $('#fil'), o = $('#fin').getBoundingClientRect(), b = $('#appel').getBoundingClientRect(), t = $('header').getBoundingClientRect();
  const x0 = b.left - o.left + 1, x1 = b.right - o.left - 1, y0 = b.top - o.top + 1, y1 = b.bottom - o.top - 1, r = (y1 - y0) / 2;
  $('path', svg).setAttribute('d', `M 0 ${y1} H ${x1 - r} A ${r} ${r} 0 0 0 ${x1 - r} ${y0} H ${x0 + r} A ${r} ${r} 0 0 0 ${x0 + r} ${y1}`);
  svg.setAttribute('width', o.width); svg.setAttribute('height', o.height);
  const haut = o.top + $('#l6').offsetTop;              // sans la translation d'entrée
  return { g: o.left, d: innerWidth - o.right, h: t.bottom, b: haut - Math.max(20, o.width * .022), r: Math.min(28, o.width * .05) };
}

export function brancherContact() {
  const boite = $('#contact'), form = $('form', boite), etat = $('#etat');
  const ouvrir = (e) => {
    if (CONTACT.mode === 'lien' && CONTACT.url) { location.href = CONTACT.url; return; }
    e.preventDefault(); boite.showModal();
  };
  document.querySelectorAll('[data-contact]').forEach((b) => b.addEventListener('click', ouvrir));
  $('#fermer').addEventListener('click', () => boite.close());
  boite.addEventListener('click', (e) => { if (e.target === boite) boite.close(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (CONTACT.mode !== 'post' || !CONTACT.url) { etat.textContent = 'Prototype : ce formulaire n’envoie rien pour l’instant.'; return; }
    etat.textContent = 'Envoi…';
    try {
      const r = await fetch(CONTACT.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      if (!r.ok) throw 0;
      form.reset(); etat.textContent = 'Bien reçu. On vous rappelle.';
    } catch { etat.textContent = 'L’envoi a échoué. Vos réponses sont toujours là : réessayez.'; }
  });
}
