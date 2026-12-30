/** Point d'entrée : la page est utilisable tout de suite, le film arrive quand il est prêt. */
import { T } from '../experience/beats';
import { Demo, paperView } from './demo';
import { probe, remember, wished, type Mode } from './device';
import type { Film } from './film';
import { carry, jump, startPage, tone } from './page';

const html = document.documentElement;
const root = document.querySelector<HTMLElement>('[data-film]')!;
const work = root.querySelector<HTMLElement>('[data-work]')!;
const bar = document.querySelector<HTMLElement>('[data-nav]')!;
const copy = root.querySelector<HTMLElement>('.hero-copy')!;
const wish = root.querySelector<HTMLFormElement>('[data-wish]')!;
const wishInput = wish.querySelector<HTMLInputElement>('input')!;
const switches = [...document.querySelectorAll<HTMLButtonElement>('[data-mode]')];

const paper = paperView(work);
const demo = new Demo(work, paper);
let film: Film | null = null;
let turn = 0;

// l'heure et la date des documents sont celles du visiteur
const now = new Date();
const clock = (d: Date) => d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const texts = {
  time: clock(new Date(now.getTime() - 9 * 60000)),
  time2: clock(now),
  date: now.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
};
const write = (q: string, v: string) => work.querySelectorAll(q).forEach((el) => (el.textContent = v));
write('[data-time]', texts.time);
write('[data-time2]', texts.time2);
write('[data-date]', texts.date);

// ───────────── progression ─────────────

function onTime(t: number, p: number): void {
  bar.style.setProperty('--p', p.toFixed(4));
  if (t < T.second[0] - 0.4) demo.reset();
}

/** Avant l'arrivée du moteur, ou sans lui : la barre et le premier texte suivent quand même. */
function follow(): void {
  if (film) return;
  const r = root.getBoundingClientRect();
  const span = r.height - innerHeight;
  bar.style.setProperty('--p', String(Math.min(1, Math.max(0, -r.top / span))));
  if (html.classList.contains('immersive')) copy.style.opacity = String(Math.max(0, 1 - scrollY / (innerHeight * 0.55)));
}
addEventListener('scroll', follow, { passive: true });

// ───────────── version immersive ou allégée ─────────────

const possible = 'WebGL2RenderingContext' in window;
function label(mode: Mode): void {
  switches.forEach((b) => {
    b.hidden = !possible;
    b.textContent = mode === 'immersive' ? 'Version allégée' : 'Version immersive';
  });
}

function light(): void {
  turn++;
  const t = film?.experience.t ?? 0;
  film?.stop();
  film = null;
  demo.view = paper;
  html.classList.remove('immersive', 'is-late');
  root.dataset.tone = 'night';
  copy.style.opacity = '';
  label('allegee');
  if (t > 0.6) {
    // on reprend l'histoire là où elle en était
    const scenes = [...root.querySelectorAll<HTMLElement>('.scene[data-at]:not(.film-only)')];
    scenes.sort((a, b) => Math.abs(Number(a.dataset.at) - t) - Math.abs(Number(b.dataset.at) - t))[0]?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  follow();
  tone();
}

async function immersive(asked: boolean): Promise<void> {
  const verdict = probe(asked);
  if (!verdict.able) return light();
  const mine = ++turn;
  html.classList.add('immersive');
  label('immersive');
  follow();
  const late = window.setTimeout(() => mine === turn && !film && html.classList.add('is-late'), 1200);
  const limit = window.setTimeout(() => mine === turn && !film && light(), asked ? 90000 : 15000);
  try {
    const { openFilm } = await import('./film');
    const next = await openFilm({ root, bar, quality: verdict.quality, texts, onTime, onTone: tone, onGiveUp: () => mine === turn && light(), patient: asked });
    if (mine !== turn) return next.stop();
    film = next;
    copy.style.opacity = '';
    demo.view = next.view;
    next.view.write(demo.surface, false);
    next.view.validate(demo.validated);
    if (wishInput.value.trim()) next.words(wishInput.value.trim());
    if (import.meta.env.DEV) Object.assign(window, { __film: next, __demo: demo });
  } catch (error) {
    console.warn('Version immersive indisponible, la version allégée prend le relais.', error);
    if (mine === turn) light();
  } finally {
    clearTimeout(late);
    clearTimeout(limit);
    html.classList.remove('is-late');
  }
}

switches.forEach((b) =>
  b.addEventListener('click', () => {
    const go: Mode = html.classList.contains('immersive') ? 'allegee' : 'immersive';
    remember(go);
    if (go === 'allegee') light();
    else {
      scrollTo({ top: 0, behavior: 'instant' });
      void immersive(true);
    }
  }),
);

// ───────────── la question finale ─────────────

let typing = 0;
wishInput.addEventListener('input', () => {
  clearTimeout(typing);
  typing = window.setTimeout(() => film?.words(wishInput.value.trim()), 140);
});
wish.addEventListener('submit', (e) => {
  e.preventDefault();
  carry(wishInput.value.trim());
  jump('rendez-vous');
  document.querySelector<HTMLElement>('#t-appel')?.focus({ preventScroll: true });
});

// au clavier, un élément du film amène le film jusqu'à lui
root.addEventListener('focusin', (e) => {
  const scene = (e.target as Element).closest<HTMLElement>('.scene[data-at]');
  if (film && scene && !scene.hasAttribute('data-on')) film.seek(Number(scene.dataset.at));
});

startPage({
  onJump: (id) => {
    if (id !== 'film' || !film) return false;
    jump('film', () => film!.seek(0));
    return true;
  },
});

if (html.classList.contains('immersive')) requestAnimationFrame(() => setTimeout(() => void immersive(wished() === 'immersive')));
else label('allegee');

console.info('%cVous lisez le code. On devrait bien s’entendre.', 'font:600 14px sans-serif', 'contact@thefrenchbot.com');
