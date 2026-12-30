/**
 * La démonstration : un petit modèle de calcul, et une vue qui le montre.
 * En version immersive la vue est la scène 3D ; en version allégée, ce sont les documents HTML.
 * Les documents HTML restent à jour dans les deux cas : ils servent aussi aux lecteurs d'écran.
 */
import { DEMO } from '../config';
import { euros, metres, signed } from '../format';
import { calm } from './device';

export type Source = 'mail' | 'second';

export interface DemoView {
  /** fait voyager une surface du mail vers le tableau ; se résout quand elle est posée */
  fly(from: Source, surface: number): Promise<void>;
  /** inscrit la surface ; `gently` anime le montant */
  write(surface: number, gently: boolean): void;
  validate(on: boolean): void;
}

export class Demo {
  surface: number = DEMO.first;
  validated = false;
  touched = false;
  private busy = false;
  private readonly apply: HTMLButtonElement;
  private readonly revert: HTMLButtonElement;
  private readonly check: HTMLButtonElement;
  private readonly range: HTMLInputElement;
  private readonly live: HTMLElement;

  constructor(private readonly root: HTMLElement, public view: DemoView) {
    [this.apply] = this.all<HTMLButtonElement>('apply');
    [this.revert] = this.all<HTMLButtonElement>('revert');
    [this.check] = this.all<HTMLButtonElement>('validate');
    [this.range] = this.all<HTMLInputElement>('range');
    [this.live] = this.all('say');
    this.apply.addEventListener('click', () => this.send('second', DEMO.second));
    this.revert.addEventListener('click', () => this.send('mail', DEMO.first));
    this.range.addEventListener('input', () => {
      this.touched = true;
      this.put(Number(this.range.value), false);
    });
    this.range.addEventListener('change', () => this.say(this.summary()));
    this.check.addEventListener('click', () => {
      if (this.busy) return;
      this.touched = true;
      this.approve(!this.validated);
      this.say(this.validated ? `Devis validé par vous : ${euros(this.surface * DEMO.rate)} hors taxes.` : 'Devis rouvert. Il redevient un brouillon.');
    });
    this.show();
  }

  private all<E extends HTMLElement>(name: string): E[] {
    return [...this.root.querySelectorAll<E>(`[data-${name}]`)];
  }

  /** Même chemin lumineux qu'au premier passage : du mail au tableau, du tableau au devis. */
  private async send(from: Source, surface: number): Promise<void> {
    if (this.busy || this.surface === surface) return;
    this.touched = true;
    this.busy = true;
    this.root.toggleAttribute('data-busy', true);
    this.show();
    await this.view.fly(from, surface);
    this.busy = false;
    this.root.toggleAttribute('data-busy', false);
    this.put(surface, true);
    this.say(this.summary());
  }

  private put(surface: number, gently: boolean): void {
    if (this.validated) this.approve(false);
    this.surface = surface;
    this.view.write(surface, gently);
    this.show();
  }

  private approve(on: boolean): void {
    this.validated = on;
    this.view.validate(on);
    this.show();
  }

  /** Remet la scène dans son état d'origine quand le visiteur remonte au début. */
  reset(): void {
    if (this.busy || !this.touched) return;
    this.touched = false;
    this.put(DEMO.first, false);
    this.say('');
  }

  private summary(): string {
    const gap = (this.surface - DEMO.first) * DEMO.rate;
    const rest = gap ? ` Écart avec la première demande : ${signed(gap)}.` : '';
    return `${metres(this.surface)} × ${DEMO.rate}\u00a0€ = ${euros(this.surface * DEMO.rate)} hors taxes.${rest} Brouillon à valider.`;
  }

  /** Le panneau commente ce que le visiteur vient de faire. */
  private title(gap: number): string {
    if (this.validated) return 'Validé. Par vous, pas par l’IA.';
    if (!gap) return 'Aïe. Le client s’est trompé.';
    return `${this.surface === DEMO.second ? 'Corrigé. ' : ''}${signed(gap)} sur le devis.`;
  }

  private say(text: string): void {
    this.live.textContent = text;
  }

  private show(): void {
    const { surface, busy } = this;
    const total = euros(surface * DEMO.rate);
    const gap = (surface - DEMO.first) * DEMO.rate;
    const off = (b: HTMLButtonElement, no: boolean) => {
      b.setAttribute('aria-disabled', String(no));
    };
    off(this.apply, busy || surface === DEMO.second);
    off(this.revert, busy || surface === DEMO.first);
    off(this.check, busy);
    this.check.toggleAttribute('data-on', this.validated);
    this.check.querySelector('span')!.textContent = this.validated ? 'Rouvrir le devis' : 'Valider le devis';
    this.range.disabled = busy;
    this.range.value = String(surface);
    this.range.style.setProperty('--at', String((surface - DEMO.min) / (DEMO.max - DEMO.min)));
    this.range.setAttribute('aria-valuetext', `${metres(surface)}, total ${total} hors taxes`);
    for (const el of this.all('title')) el.textContent = this.title(gap);
    for (const el of this.all('surface')) el.textContent = metres(surface);
    for (const el of this.all('total')) el.textContent = total;
    for (const el of this.all('delta')) {
      el.textContent = gap ? signed(gap) : '';
      el.toggleAttribute('data-on', gap !== 0);
    }
    for (const el of this.all('badge')) {
      el.textContent = this.validated ? 'Validé par vous' : 'Brouillon à valider';
      el.toggleAttribute('data-on', this.validated);
    }
  }
}

/** Version allégée : la valeur traverse la page, du mail à la cellule, en une courbe. */
export function paperView(root: HTMLElement): DemoView {
  const flash = (name: string) => {
    if (calm()) return;
    root.querySelectorAll<HTMLElement>(`[data-${name}]`).forEach((el) =>
      el.animate([{ backgroundColor: 'rgba(123,47,242,.28)' }, { backgroundColor: 'rgba(123,47,242,0)' }], { duration: 1100, easing: 'cubic-bezier(.22,1,.36,1)' }),
    );
  };
  return {
    async fly(from, surface) {
      const start = root.querySelector<HTMLElement>(`[data-from="${from}"]`);
      const goal = root.querySelector<HTMLElement>('[data-cell]');
      if (!start || !goal || calm()) return;
      const a = start.getBoundingClientRect();
      const b = goal.getBoundingClientRect();
      const box = root.getBoundingClientRect();
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = metres(surface);
      chip.setAttribute('aria-hidden', 'true');
      root.append(chip);
      const c = chip.getBoundingClientRect();
      const at = (r: DOMRect) => [r.left - box.left + r.width / 2 - c.width / 2, r.top - box.top + r.height / 2 - c.height / 2];
      const [x0, y0] = at(a);
      const [x1, y1] = at(b);
      const lift = Math.min(120, Math.hypot(x1 - x0, y1 - y0) * 0.24);
      const steps = Array.from({ length: 13 }, (_, i) => {
        const q = i / 12;
        const y = y0 + (y1 - y0) * q - lift * 4 * q * (1 - q);
        return { transform: `translate(${x0 + (x1 - x0) * q}px, ${y}px) scale(${1 + 0.18 * Math.sin(Math.PI * q)})`, opacity: q > 0.95 ? 0 : 1 };
      });
      await chip.animate(steps, { duration: 1100, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' }).finished.catch(() => undefined);
      chip.remove();
    },
    write(_surface, gently) {
      if (!gently) return;
      flash('cell');
      flash('sum');
    },
    validate() {},
  };
}
