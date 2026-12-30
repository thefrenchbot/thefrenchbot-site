/**
 * Le plan-séquence dans la page : le défilement donne le temps, GSAP synchronise les textes,
 * le moteur 3D calcule l'image. Rien ne se joue tout seul : le visiteur tient le rythme.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DEMO } from '../config';
import { T } from '../experience/beats';
import { Experience, type Texts } from '../experience/experience';
import { QUALITIES, type Quality } from '../experience/stage';
import { Track, clamp, mix, smooth } from '../experience/track';
import { Dawn } from './dawn';
import type { DemoView } from './demo';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/** Le rythme : [instant du film, part de défilement pour l'atteindre]. */
const PACE: [number, number][] = [
  [T.hero, 0],
  [T.reveal, 0.66],
  [T.near, 0.86],
  [T.beyond, 0.94],
  [T.mail, 1.1],
  [T.flight[0], 0.7],
  [T.flight[1], 0.8],
  [T.total[1], 0.45],
  [T.hold, 1.05],
  [T.play[0], 0.55],
  [T.play[1], 1.35],
  [T.back[1], 1.4],
  [T.closed[0], 0.62],
  [T.ask[0], 0.7],
  [T.task[0], 0.75],
  [T.day[0], 0.95],
  [T.day[1], 0.85],
  [T.end, 0.5],
];

/** Plafonds de pixels calculés, par qualité : la netteté s'adapte à l'écran, pas l'inverse. */
const BUDGET: Record<Quality['name'], number> = { high: 5.2e6, medium: 2.7e6, low: 1.15e6 };

const pause = (): Promise<void> => new Promise((done) => requestAnimationFrame(() => setTimeout(done)));

export interface FilmOptions {
  root: HTMLElement;
  quality: Quality['name'];
  texts: Texts;
  bar: HTMLElement;
  /** appelé à chaque image : instant, puis progression globale de 0 à 1 */
  onTime: (t: number, progress: number) => void;
  onTone: (tone: 'day' | 'night') => void;
  /** l'appareil ne suit pas, ou le contexte graphique est perdu */
  onGiveUp: () => void;
  /** tolère les machines lentes (choix explicite du visiteur) */
  patient: boolean;
}

export interface Film {
  readonly experience: Experience;
  readonly view: DemoView;
  seek(t: number): void;
  scrollFor(t: number): number;
  words(text: string): void;
  stop(): void;
}

export async function openFilm(o: FilmOptions): Promise<Film> {
  const { root } = o;
  const frameEl = root.querySelector<HTMLElement>('[data-sky]')!;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const sample = 'Bonjour 48 52 m² × 32 € é è à ç ’';
  await Promise.all(['400 20px "TFB Sans"', '600 20px "TFB Sans"', '700 20px "TFB Slab"'].map((f) => document.fonts.load(f, sample)));

  const x = new Experience(canvas, QUALITIES[o.quality], o.texts);
  const panel = root.querySelector<HTMLElement>('.panel')!;
  const task = root.querySelector<HTMLElement>('.task')!;
  const dawn = new Dawn(root, o.bar, o.onTone);

  // ───────────── cadre et netteté ─────────────
  let scale = 1;
  let slow = 0;
  let quick = 0;
  let settled = 0;
  /** la nouvelle définition s'applique juste avant l'image suivante : redimensionner efface le canevas */
  let refit = false;
  const fit = (): void => {
    const w = frameEl.clientWidth;
    const h = frameEl.clientHeight;
    if (!w || !h) return;
    const wanted = Math.min(window.devicePixelRatio || 1, QUALITIES[o.quality].dpr);
    const dpr = Math.max(0.7, Math.min(wanted, Math.sqrt(BUDGET[o.quality] / (w * h))) * scale);
    // la caméra compose avec ce que l'interface laisse libre : navigation en haut, panneau ou question en bas
    x.resize(w, h, dpr, o.bar.offsetHeight / h, (panel.offsetHeight + 26) / h, 1 - task.offsetTop / h);
  };
  fit();

  // ───────────── défilement → temps ─────────────
  let sum = 0;
  const steps = PACE.map(([, s]) => (sum += s));
  const pace = new Track(steps.map((s) => s / sum), PACE.map(([t]) => [t]));
  const goalAt = (p: number): number => pace.at(clamp(p))[0];
  let goal = 0;
  const read = (s: ScrollTrigger): void => {
    goal = goalAt(s.progress);
  };
  const trigger = ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom bottom', onUpdate: read, onRefresh: read });
  read(trigger);
  const progressFor = (t: number): number => {
    let a = 0;
    let b = 1;
    for (let i = 0; i < 30; i++) {
      const m = (a + b) / 2;
      if (goalAt(m) < t) a = m;
      else b = m;
    }
    return b;
  };
  const scrollFor = (t: number): number => Math.round(trigger.start + (trigger.end - trigger.start) * progressFor(t));

  // ───────────── les textes suivent la même horloge ─────────────
  const tl = gsap.timeline({ paused: true });
  root.querySelectorAll<HTMLElement>('[data-cue]').forEach((el) => {
    const [a, b, c, d] = el.dataset.cue!.split(' ').map(Number);
    if (el.querySelector('.line')) {
      // un titre se comporte comme l'image : il entre dans le net, puis en sort. Jamais de lettre coupée, où que l'on s'arrête.
      const size = parseFloat(getComputedStyle(el).fontSize);
      const soft = `blur(${o.quality === 'low' ? 0 : Math.min(14, size * 0.18).toFixed(1)}px)`;
      const sharp = 'blur(0px)';
      if (Number.isFinite(a)) tl.fromTo(el, { opacity: 0, y: size * 0.3, filter: soft }, { opacity: 1, y: 0, filter: sharp, duration: b - a, ease: 'power2.out' }, a);
      if (Number.isFinite(c)) tl.fromTo(el, { opacity: 1, y: 0, filter: sharp }, { opacity: 0, y: size * -0.3, filter: soft, duration: d - c, ease: 'power1.in', immediateRender: false }, c);
      return;
    }
    const fade = el.hasAttribute('data-fade');
    if (Number.isFinite(a)) tl.fromTo(el, { opacity: 0, y: fade ? 0 : 26 }, { opacity: 1, y: 0, duration: b - a, ease: fade ? 'sine.inOut' : 'power3.out' }, a);
    if (Number.isFinite(c)) tl.to(el, { opacity: 0, y: fade ? 0 : -34, duration: d - c, ease: 'power1.in' }, c);
  });
  tl.to({}, { duration: 0.001 }, T.end);

  const scenes = [...root.querySelectorAll<HTMLElement>('[data-live]')].map((el) => {
    const [a, b] = el.dataset.live!.split(' ').map(Number);
    return { el, a, b, at: Number(el.dataset.at) };
  });

  // ───────────── la démonstration, vue en 3D ─────────────
  const view: DemoView = {
    fly: (from, surface) => {
      x.demo.from = from;
      x.demo.incoming = surface;
      return new Promise((done) => {
        gsap.fromTo(x.demo, { flying: 0 }, { flying: 1, duration: 1.7, ease: 'none', onComplete: () => { x.demo.flying = null; done(); } });
      });
    },
    write: (surface, gently) => {
      const d = x.demo;
      gsap.killTweensOf(d, 'amount,pulse,deltaAlpha');
      d.surface = surface;
      const total = surface * DEMO.rate;
      const gap = surface === DEMO.first ? 0 : 1;
      if (!gently) {
        d.amount = total;
        d.deltaAlpha = gap;
        d.pulse = 0;
        return;
      }
      d.pulse = 1;
      gsap.to(d, { pulse: 0, duration: 1.5, ease: 'power1.out' });
      gsap.to(d, { amount: total, duration: 1.1, ease: 'power3.out', delay: 0.25 });
      gsap.to(d, { deltaAlpha: gap, duration: 0.7, ease: 'power2.out', delay: gap ? 0.8 : 0 });
    },
    validate: (on) => {
      gsap.to(x.demo, { validated: on ? 1 : 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto' });
    },
  };

  // ───────────── image par image ─────────────
  const touch = matchMedia('(pointer: coarse)').matches;
  const inertia = touch ? 0.085 : 0.17;
  let now = goal;
  let seen = true;
  let open = false;
  let still = 0;
  let odd = false;
  let last = '';

  const mouse = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') return;
    x.mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    still = 0;
  };
  addEventListener('pointermove', mouse, { passive: true });

  const place = (): void => {
    tl.time(clamp(now, 0, T.end));
    const live = scenes.filter((s) => now >= s.a && now <= s.b).map((s) => s.el);
    const key = scenes.map((s) => (live.includes(s.el) ? 1 : 0)).join('');
    if (key !== last) {
      last = key;
      scenes.forEach((s) => s.el.toggleAttribute('data-on', live.includes(s.el)));
    }
    dawn.update(now, x);
    o.onTime(now, now / T.end);
  };

  const tick = (_time: number, delta: number): void => {
    if (!open || !seen || document.hidden) return;
    const dt = Math.min(delta, 100) / 1000;
    const gap = goal - now;
    // le retard se resserre à l'approche du jour : la nuit ne déborde jamais sur la page claire
    const lag = mix(2.6, 0.06, smooth(T.task[1] - 0.5, T.day[1], goal));
    now = Math.abs(gap) > 3.2 ? goal : now + gap * (1 - Math.exp(-dt / inertia));
    now = clamp(now, goal - lag, goal + lag);
    if (Math.abs(goal - now) < 0.0004) now = goal;
    const busy = Math.abs(gap) > 0.002 || x.demo.flying !== null || x.demo.pulse > 0.01 || gsap.isTweening(x.demo);
    still = busy ? 0 : still + dt;
    place();
    // scène au repos : une image sur deux suffit au mouvement lent des reflets
    odd = !odd;
    if (still > 1.2 && odd) return;
    if (refit) {
      refit = false;
      fit();
    }
    x.update(now, still > 1.2 ? dt * 2 : dt);
    x.render();

    // netteté adaptative : on baisse si l'appareil peine, on ne remonte qu'une fois sûr
    settled += dt;
    if (settled < 1.2 || still > 0.6) return;
    if (delta > 26) slow += delta > 42 ? 2 : 1;
    else slow = Math.max(0, slow - 0.5);
    quick = delta < 18.5 ? quick + 1 : 0;
    if (slow > 24) {
      slow = 0;
      quick = 0;
      settled = 0;
      if (scale > 0.56) {
        scale *= 0.84;
        refit = true;
      } else if (!o.patient && delta > 55) o.onGiveUp();
    } else if (quick > 900 && scale < 1) {
      quick = 0;
      settled = 0;
      scale = Math.min(1, scale * 1.1);
      refit = true;
    }
  };

  const eyes = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) now = Math.abs(goal - now) > 1.5 ? goal : now;
  }, { rootMargin: '10% 0px' });
  eyes.observe(root);

  let resizing = 0;
  const sizes = new ResizeObserver(() => {
    cancelAnimationFrame(resizing);
    resizing = requestAnimationFrame(() => {
      fit();
      if (open) {
        x.update(now, 0);
        x.render();
      }
    });
  });

  const lost = (e: Event): void => {
    e.preventDefault();
    o.onGiveUp();
  };
  canvas.addEventListener('webglcontextlost', lost);

  await x.warm(pause);
  now = goal;
  x.update(now, 0.016);
  x.render();
  await pause();
  open = true;
  place();
  gsap.ticker.add(tick);
  sizes.observe(frameEl);
  ScrollTrigger.refresh();
  root.setAttribute('data-open', '');

  return {
    experience: x,
    view,
    scrollFor,
    seek: (t) => {
      scrollTo({ top: scrollFor(t), behavior: 'instant' });
      ScrollTrigger.update();
      goal = goalAt(trigger.progress);
      now = goal;
      place();
    },
    words: (text) => {
      x.words(text);
      still = 0;
    },
    stop: () => {
      open = false;
      gsap.ticker.remove(tick);
      trigger.kill();
      dawn.stop();
      tl.pause(0).kill();
      root.querySelectorAll<HTMLElement>('[data-cue], [data-cue] .line > span').forEach((el) => gsap.set(el, { clearProps: 'all' }));
      scenes.forEach((s) => s.el.removeAttribute('data-on'));
      eyes.disconnect();
      sizes.disconnect();
      removeEventListener('pointermove', mouse);
      canvas.removeEventListener('webglcontextlost', lost);
      root.removeAttribute('data-open');
      x.dispose();
    },
  };
}
