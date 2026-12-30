/**
 * L'aube balaie la page. Chaque texte passe du blanc à l'encre à l'endroit exact où la lumière
 * du décor 3D le touche : même centre, même front, même formule que le fond (voir stage.ts).
 */
import { T } from '../experience/beats';
import type { Experience } from '../experience/experience';
import { smooth } from '../experience/track';

/** Point du front où l'encre devient plus lisible que le blanc (contrastes égaux). */
const TURN = 0.355;
/** 2.25 et 0.95 : vitesse du front et étirement, dans le shader. 0.82 : ovale. */
const reach = (day: number): number => (day * 2.25 - TURN) / 0.95;

export class Dawn {
  private readonly texts: HTMLElement[];
  private readonly card: HTMLElement;
  private readonly nav: HTMLElement[];
  private on = false;
  private lit = false;
  private day = false;

  constructor(private readonly root: HTMLElement, bar: HTMLElement, private readonly onTone: (tone: 'day' | 'night') => void) {
    this.texts = [...root.querySelectorAll<HTMLElement>('[data-ink]')];
    this.card = root.querySelector<HTMLElement>('[data-wish]')!;
    this.nav = [...bar.querySelectorAll<HTMLElement>('.brand, .links li a, .call, .burger')];
  }

  private center(x: Experience): { cx: number; cy: number; half: number } {
    const { w, h } = { w: x.stage.size.x, h: x.stage.size.y };
    const c = x.stage.backdrop.uniforms.uCenter.value as { x: number; y: number };
    return { cx: c.x * w, cy: (1 - c.y) * h, half: Math.max(w, h) / 2 };
  }

  update(t: number, x: Experience): void {
    const day = smooth(T.day[0], T.day[1], t);
    const moving = day > 0.001 && day < 0.999;
    if (!moving && !this.on) return this.settle(day >= 0.999);
    const { cx, cy, half } = this.center(x);
    const far = (el: HTMLElement): number => {
      const b = el.getBoundingClientRect();
      return Math.hypot(((b.left + b.width / 2 - cx) / half) * 0.82, (b.top + b.height / 2 - cy) / half);
    };
    if (moving) {
      const r = Math.max(0.0001, reach(day)) * half;
      this.texts.forEach((el) => {
        const b = el.getBoundingClientRect();
        el.style.setProperty('--dx', `${(cx - b.left).toFixed(1)}px`);
        el.style.setProperty('--dy', `${(cy - b.top).toFixed(1)}px`);
        el.style.setProperty('--rx', `${(r / 0.82).toFixed(1)}px`);
        el.style.setProperty('--ry', `${r.toFixed(1)}px`);
      });
    }
    if (moving !== this.on) {
      this.on = moving;
      this.root.toggleAttribute('data-dawn', moving);
    }
    // la navigation s'allume du centre vers les bords, au passage du front
    const front = reach(day);
    this.nav.forEach((el) => el.toggleAttribute('data-lit', moving && front > far(el)));
    this.set(front > far(this.card), day >= 0.999);
  }

  private settle(day: boolean): void {
    this.set(day, day);
  }

  private set(lit: boolean, day: boolean): void {
    if (lit !== this.lit) this.root.toggleAttribute('data-lit', (this.lit = lit));
    if (day !== this.day) {
      this.day = day;
      this.root.dataset.tone = day ? 'day' : 'night';
      this.onTone(day ? 'day' : 'night');
    }
  }

  stop(): void {
    this.texts.forEach((el) => el.removeAttribute('style'));
    this.nav.forEach((el) => el.removeAttribute('data-lit'));
    this.root.removeAttribute('data-dawn');
    this.on = false;
    this.set(false, false);
  }
}
