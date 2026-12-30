/** Tout ce qui vit hors du film : navigation, apparitions, onglets, film de présentation, formulaire. */
import { LINKS } from '../config';
import { calm } from './device';

const all = <E extends Element = HTMLElement>(q: string, from: ParentNode = document) => [...from.querySelectorAll<E>(q)];
const one = <E extends Element = HTMLElement>(q: string, from: ParentNode = document) => from.querySelector<E>(q);
const html = document.documentElement;

export interface PageOptions {
  /** le film a-t-il besoin d'être amené quelque part avant de montrer une cible ? */
  onJump?: (id: string) => boolean;
}

// ───────────── barre de navigation ─────────────

const bar = one('[data-nav]')!;
const chrome = one<HTMLMetaElement>('meta[name="theme-color"]');
/** La barre prend la couleur de ce qui passe dessous. */
export function tone(): void {
  // le plus précis l'emporte : une zone claire peut vivre au bas d'une section de nuit
  const under = all('[data-tone]').filter((e) => {
    const r = e.getBoundingClientRect();
    return e !== bar && r.top <= 40 && r.bottom > 40;
  }).pop();
  const film = under?.closest('[data-film]');
  bar.dataset.tone = under?.dataset.tone ?? 'night';
  // sur mobile, le bandeau du navigateur passe de la nuit au jour en même temps que la page
  if (chrome) chrome.content = bar.dataset.tone === 'day' ? '#f5f5fa' : '#0b0a14';
  bar.toggleAttribute('data-veil', scrollY > 24 && !(film && html.classList.contains('immersive')));
}

function menu(): void {
  const burger = one<HTMLButtonElement>('[data-burger]')!;
  const main = one('main')!;
  const set = (open: boolean) => {
    bar.toggleAttribute('data-open', open);
    burger.setAttribute('aria-expanded', String(open));
    html.style.overflow = open ? 'hidden' : '';
    main.inert = open;
  };
  burger.addEventListener('click', () => set(!bar.hasAttribute('data-open')));
  one('[data-menu]')!.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) set(false);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bar.hasAttribute('data-open')) {
      set(false);
      burger.focus();
    }
  });
  matchMedia('(min-width: 821px)').addEventListener('change', (e) => e.matches && set(false));

  const links = all<HTMLAnchorElement>('[data-link]');
  const spy = new IntersectionObserver((list) => {
    for (const e of list) {
      const link = links.find((l) => l.hash === `#${e.target.id}`);
      if (e.isIntersecting) link?.setAttribute('aria-current', 'true');
      else link?.removeAttribute('aria-current');
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((l) => {
    const target = one(l.hash);
    if (target) spy.observe(target);
  });
}

// ───────────── grands sauts : un fondu, pas dix écrans qui défilent ─────────────

type Transition = Document & { startViewTransition?: (run: () => void) => { finished: Promise<void> } };

export function jump(id: string, land?: () => void): void {
  const go = () => {
    if (land) land();
    else one(`#${id}`)?.scrollIntoView({ behavior: 'instant', block: 'start' });
    tone();
  };
  const doc = document as Transition;
  if (doc.startViewTransition && !calm() && !document.hidden) doc.startViewTransition(go).finished.catch(() => undefined);
  else go();
}

function anchors(onJump: PageOptions['onJump']): void {
  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = link.hash.slice(1);
    const target = one(`#${id}`);
    if (!target) return;
    e.preventDefault();
    if (!onJump?.(id)) jump(id);
    const title = one('h1, h2[tabindex], h2', target);
    if (title) {
      if (!title.hasAttribute('tabindex')) title.setAttribute('tabindex', '-1');
      title.focus({ preventScroll: true });
    }
    try {
      history.replaceState(null, '', id === 'film' ? location.pathname + location.search : `#${id}`);
    } catch {
      /* cadre isolé : l'adresse ne change pas */
    }
  });
}

// ───────────── apparitions ─────────────

function reveals(): void {
  const eye = new IntersectionObserver((list) => {
    for (const e of list) {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
      e.target.classList.add('is-in');
      eye.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.01 });
  all('[data-reveal], .film .scene, .case').forEach((el) => eye.observe(el));

  const views = all('[data-view]');
  const ways = new IntersectionObserver((list) => {
    const on = list.find((e) => e.isIntersecting)?.target as HTMLElement | undefined;
    if (on) views.forEach((v) => v.classList.toggle('is-on', v.dataset.view === on.dataset.way));
  }, { rootMargin: '-48% 0px -48% 0px' });
  all('[data-way]').forEach((w) => ways.observe(w));
}

/** Ce qui se dessine avec le défilement, dans une seule boucle d'affichage. */
function drawn(): void {
  const words = all('[data-words] .w');
  const path = one('[data-path]')!;
  let queued = false;
  const run = () => {
    queued = false;
    tone();
    const h = innerHeight;
    const zone = words[0]?.closest('section')?.getBoundingClientRect();
    if (zone && zone.top < h && zone.bottom > 0) for (const w of words) w.classList.toggle('is-in', w.getBoundingClientRect().top < h * 0.72);
    const r = path.getBoundingClientRect();
    if (r.top < h && r.bottom > 0) path.style.setProperty('--q', String(Math.min(1, Math.max(0, (h * 0.86 - r.top) / (h * 0.62)))));
  };
  const ask = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(run);
    }
  };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask, { passive: true });
  run();
}

// ───────────── film de présentation ─────────────

function reel(): void {
  const box = one('[data-reel]')!;
  const video = one<HTMLVideoElement>('video', box)!;
  const button = one<HTMLButtonElement>('button', box)!;
  const show = () => {
    const on = !video.paused && !video.ended;
    box.toggleAttribute('data-playing', on);
    button.setAttribute('aria-label', on ? 'Mettre le film en pause' : 'Lire le film');
  };
  button.addEventListener('click', () => {
    if (video.paused || video.ended) void video.play().catch(show);
    else video.pause();
  });
  video.addEventListener('playing', () => {
    box.setAttribute('data-ready', '');
    show();
  });
  video.addEventListener('pause', show);
  video.addEventListener('ended', () => {
    box.removeAttribute('data-ready');
    video.currentTime = 0;
    show();
  });
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) video.pause();
  }).observe(box);
}

// ───────────── clients ─────────────

function tabs(): void {
  const root = one('[data-tabs]')!;
  const list = all<HTMLButtonElement>('[role="tab"]', root);
  const wide = matchMedia('(min-width: 1001px)');
  const strip = one('[role="tablist"]', root)!;
  const orient = () => strip.setAttribute('aria-orientation', wide.matches ? 'vertical' : 'horizontal');
  wide.addEventListener('change', orient);
  orient();
  const pick = (tab: HTMLButtonElement, focus = false) => {
    list.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      one(`#${t.getAttribute('aria-controls')}`)!.classList.toggle('is-on', on);
    });
    if (focus) tab.focus({ preventScroll: true });
    if (!wide.matches) strip.scrollTo({ left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2, behavior: calm() ? 'instant' : 'smooth' });
  };
  list.forEach((tab, i) => {
    tab.addEventListener('click', () => pick(tab));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : step ? (i + step + list.length) % list.length : -1;
      if (next < 0) return;
      e.preventDefault();
      pick(list[next], true);
    });
  });
}

// ───────────── rendez-vous ─────────────

/** La tâche tapée devant la sculpture suit le visiteur jusqu'au formulaire. */
export function carry(task: string): void {
  const echo = one('[data-echo]')!;
  const text = one<HTMLTextAreaElement>('#m-message')!;
  echo.hidden = !task;
  one('b', echo)!.textContent = task;
  if (task && (!text.value || text.dataset.auto === text.value)) {
    text.value = `Bonjour Julian, voici la tâche que j’aimerais arrêter de refaire chaque semaine : ${task}`;
    text.dataset.auto = text.value;
  }
}

function booking(): void {
  const start = Date.now();
  const spent = one('[data-time-spent]')!;
  new IntersectionObserver(([e]) => {
    const min = Math.round((Date.now() - start) / 60000);
    if (!e.isIntersecting || min < 1) return;
    spent.textContent = `Vous venez de passer ${min} minute${min > 1 ? 's' : ''} ici. L’appel en dure 30.`;
    spent.hidden = false;
  }).observe(one('.call-plan')!);

  const form = one<HTMLFormElement>('[data-mail]')!;
  const say = one('[data-mail-say]', form)!;
  const send = one<HTMLButtonElement>('button[type="submit"]', form)!;
  const fields = all<HTMLInputElement | HTMLTextAreaElement>('[required]', form);
  const check = (f: (typeof fields)[number]): boolean => {
    const bad = !f.value.trim() || !f.validity.valid;
    const err = one(`#e-${f.name}`, form)!;
    err.hidden = !bad;
    if (bad) {
      f.setAttribute('aria-invalid', 'true');
      f.setAttribute('aria-describedby', err.id);
    } else {
      f.removeAttribute('aria-invalid');
      f.removeAttribute('aria-describedby');
    }
    return !bad;
  };
  fields.forEach((f) => f.addEventListener('input', () => f.hasAttribute('aria-invalid') && check(f)));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const wrong = fields.filter((f) => !check(f));
    if (wrong.length) {
      wrong[0].focus();
      return;
    }
    send.disabled = true;
    send.textContent = 'Envoi en cours';
    say.textContent = '';
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      send.textContent = 'Message envoyé';
      say.textContent = 'Bien reçu. Réponse sous 24 h.';
    } catch {
      send.disabled = false;
      send.textContent = 'Envoyer le message';
      say.textContent = `L’envoi n’a pas abouti. Écrivez-nous directement à ${LINKS.mail}.`;
    }
  });
}

// ───────────── le détail que personne n'attend ─────────────

function toast(): void {
  const box = one('[data-toast]')!;
  let done = false;
  let timer = 0;
  document.addEventListener('copy', () => {
    const what = String(getSelection() ?? '').trim();
    if (done || what.length < 3) return;
    done = true;
    box.textContent = what.includes('@') ? 'Adresse copiée. Celui-là, on vous l’autorise.' : 'Copier-coller détecté. Votre temps vaut mieux que ça.';
    box.classList.add('is-on');
    clearTimeout(timer);
    timer = window.setTimeout(() => box.classList.remove('is-on'), 4200);
  });
}

function expire(): void {
  const event = one('[data-event-end]');
  if (event && Date.now() > new Date(`${event.dataset.eventEnd}T23:59:59`).getTime()) event.remove();
}

export function startPage(o: PageOptions = {}): void {
  menu();
  anchors(o.onJump);
  reveals();
  drawn();
  reel();
  tabs();
  booking();
  toast();
  expire();
}
