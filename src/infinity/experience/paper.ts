/**
 * Les documents, dessinés au canvas : de vraies interfaces, de vrais textes, un vrai alignement.
 * Toutes les personnes, sociétés et sommes sont fictives.
 */
type Ctx = CanvasRenderingContext2D;

import { euros, metres } from '../format';

export const SANS = '"TFB Sans", Inter, Calibri, Arial, sans-serif';
export const SLAB = '"TFB Slab", Rockwell, "Roboto Slab", Georgia, serif';

const INK = '#14121F';
const MUTED = '#6A6980';
const RULE = '#E2E1EC';
const PAPER = '#F8F7FB';
const BLUE = '#3524E8';
const VIOLET = '#7B2FF2';
const GREEN = '#1D6B43';

interface TextOptions {
  w?: number;
  c?: string;
  f?: string;
  a?: CanvasTextAlign;
  ls?: number;
  alpha?: number;
}

export interface Anchor {
  x: number;
  y: number;
  w: number;
  h: number;
}

export { euros, metres };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const seg = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));
const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

/** Une feuille : un canvas, des unités logiques, quelques outils de composition. */
export class Sheet {
  readonly canvas: HTMLCanvasElement;
  readonly g: Ctx;

  constructor(readonly w: number, readonly h: number, readonly scale: number) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = Math.round(w * scale);
    this.canvas.height = Math.round(h * scale);
    this.g = this.canvas.getContext('2d', { alpha: false })!;
    this.reset(PAPER);
  }

  reset(bg: string): void {
    this.g.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    this.g.globalAlpha = 1;
    this.g.fillStyle = bg;
    this.g.fillRect(0, 0, this.w, this.h);
  }

  font(size: number, o: TextOptions = {}): void {
    this.g.font = `${o.w ?? 400} ${size}px ${o.f ?? SANS}`;
    this.g.fillStyle = o.c ?? INK;
    this.g.textAlign = o.a ?? 'left';
    this.g.textBaseline = 'alphabetic';
    if ('letterSpacing' in this.g) (this.g as Ctx & { letterSpacing: string }).letterSpacing = `${o.ls ?? 0}px`;
  }

  text(s: string, x: number, y: number, size: number, o: TextOptions = {}): number {
    if (!s) return 0;
    this.font(size, o);
    this.g.globalAlpha = o.alpha ?? 1;
    this.g.fillText(s, x, y);
    this.g.globalAlpha = 1;
    return this.g.measureText(s).width;
  }

  /** Paragraphe : renvoie l'ordonnée finale et, si demandé, la position exacte d'un extrait. */
  para(s: string, x: number, y: number, size: number, max: number, lh: number, o: TextOptions = {}, find?: string): { y: number; hit?: Anchor } {
    this.font(size, o);
    const words = s.replace(/\n/g, ' \n ').split(' ');
    let line = '';
    let hit: Anchor | undefined;
    const flush = (l: string) => {
      this.g.fillText(l, x, y);
      if (find) {
        const i = l.indexOf(find);
        if (i >= 0) hit = { x: x + this.g.measureText(l.slice(0, i)).width, y: y - size * 0.76, w: this.g.measureText(find).width, h: size };
      }
      y += lh;
    };
    for (const word of words) {
      if (word === '\n') {
        flush(line);
        line = '';
        continue;
      }
      const next = line ? `${line} ${word}` : word;
      if (this.g.measureText(next).width > max && line) {
        flush(line);
        line = word;
      } else line = next;
    }
    if (line) flush(line);
    return { y, hit };
  }

  box(x: number, y: number, w: number, h: number, r: number, fill?: string | null, stroke?: string | null, lw = 1.5): void {
    this.g.beginPath();
    this.g.roundRect(x, y, w, h, r);
    if (fill) {
      this.g.fillStyle = fill;
      this.g.fill();
    }
    if (stroke) {
      this.g.strokeStyle = stroke;
      this.g.lineWidth = lw;
      this.g.stroke();
    }
  }

  line(x1: number, y1: number, x2: number, y2: number, c = RULE, lw = 1.5): void {
    if (x1 === x2 && y1 === y2) return;
    this.g.beginPath();
    this.g.moveTo(x1, y1);
    this.g.lineTo(x2, y2);
    this.g.strokeStyle = c;
    this.g.lineWidth = lw;
    this.g.stroke();
  }

  path(d: string, x: number, y: number, s: number, c: string, lw = 2): void {
    this.g.save();
    this.g.translate(x, y);
    this.g.scale(s, s);
    this.g.strokeStyle = c;
    this.g.lineWidth = lw / s;
    this.g.lineCap = this.g.lineJoin = 'round';
    this.g.stroke(new Path2D(d));
    this.g.restore();
  }

  avatar(x: number, y: number, r: number, initials: string, a: string, b: string): void {
    const gr = this.g.createLinearGradient(x - r, y - r, x + r, y + r);
    gr.addColorStop(0, a);
    gr.addColorStop(1, b);
    this.g.beginPath();
    this.g.arc(x, y, r, 0, Math.PI * 2);
    this.g.fillStyle = gr;
    this.g.fill();
    this.text(initials, x, y + r * 0.34, r * 0.92, { w: 600, c: '#fff', a: 'center' });
  }
}

const ICON_BACK = 'M11 5 5 11l6 6M5 11h13';
const ICON_REPLY = 'M9 5 3.5 10.5 9 16M4 10.5h8.5A5.5 5.5 0 0 1 18 16v2';
const ICON_BIN = 'M4 6h14M8 6V4h6v2m2 0-1 13H7L6 6';
const ICON_BOX = 'M3.5 5h15v4h-15zM5 9v9.5h12V9M9 12.5h4';

interface MailContent {
  subject: string;
  from: string;
  address: string;
  initials: string;
  time: string;
  body: string;
  find?: string;
  tint?: [string, string];
  sign?: string;
}

export function drawMail(s: Sheet, m: MailContent): Anchor | undefined {
  s.reset('#FBFAFD');
  s.box(0, 0, s.w, 74, 0, '#F1F0F7');
  s.line(0, 74, s.w, 74, RULE);
  s.path(ICON_BACK, 40, 25, 1.15, MUTED);
  s.path(ICON_BOX, 104, 25, 1.15, MUTED);
  s.path(ICON_BIN, 164, 25, 1.15, MUTED);
  s.text(m.time, s.w - 44, 46, 23, { c: MUTED, a: 'right' });
  s.text(m.subject, 56, 146, 42, { w: 700, f: SLAB });
  const [a, b] = m.tint ?? [BLUE, VIOLET];
  s.avatar(86, 212, 29, m.initials, a, b);
  s.text(m.from, 134, 207, 25, { w: 600 });
  s.text(m.address, 134, 237, 20, { c: MUTED });
  s.line(56, 270, s.w - 56, 270, RULE);
  const { hit, y } = s.para(m.body, 56, 362, 58, s.w - 112, 81, { w: 500 }, m.find);
  if (m.sign) s.text(m.sign, 56, y + 16, 28, { c: MUTED });
  s.box(56, s.h - 92, 186, 52, 12, null, '#CFCDE0', 1.6);
  s.path(ICON_REPLY, 78, s.h - 78, 1.15, INK);
  s.text('Répondre', 112, s.h - 58, 23, { w: 600 });
  return hit;
}

export interface EstimateView {
  /** surface affichée ; null = cellule vide */
  surface: number | null;
  rate: number;
  /** révélations 0 → 1 */
  showRate: number;
  showTotal: number;
  /** éclat de la cellule qui vient de changer */
  pulse: number;
}

export const SHEET_CELL: Anchor = { x: 506, y: 226, w: 214, h: 118 };
export const SHEET_TOTAL: Anchor = { x: 960, y: 226, w: 240, h: 118 };

export function drawEstimate(s: Sheet, v: EstimateView): void {
  s.reset('#FFFFFF');
  s.box(0, 0, s.w, 62, 0, GREEN);
  s.box(28, 17, 28, 28, 6, '#FFFFFF');
  s.text('X', 42, 40, 23, { w: 700, c: GREEN, a: 'center' });
  s.text('chiffrage-peinture.xlsx', 74, 40, 24, { w: 600, c: '#fff' });
  s.text('Exemple fictif', s.w - 32, 40, 20, { c: 'rgba(255,255,255,.72)', a: 'right' });
  s.box(0, 62, s.w, 56, 0, '#F6F6F9');
  s.text('D2', 34, 98, 22, { c: MUTED, w: 500 });
  s.line(98, 74, 98, 106, '#D9D8E4');
  s.text('ƒx', 122, 98, 22, { c: GREEN, w: 600 });
  s.text(v.showTotal > 0.5 ? '= surface × prix unitaire' : '', 164, 98, 23, { c: INK });
  const cols = [64, 506, 720, 960, s.w];
  s.box(0, 118, s.w, 40, 0, '#EFEEF5');
  'ABCD'.split('').forEach((c, i) => s.text(c, (cols[i] + cols[i + 1]) / 2, 146, 20, { c: MUTED, a: 'center', w: 500 }));
  const rows = [158, 226, 344, 408, 472, 536, 600, 664, 728, 792];
  s.box(0, 158, 64, s.h, 0, '#F6F6F9');
  s.box(64, 158, s.w - 64, 68, 0, '#FAFAFD');
  ['Désignation', 'Surface', 'Prix unitaire', 'Total HT'].forEach((t, i) =>
    s.text(t, i ? cols[i + 1] - 24 : cols[i] + 26, 201, 24, { w: 600, c: MUTED, a: i ? 'right' : 'left' }),
  );
  rows.forEach((y, i) => {
    s.line(0, y, s.w, y, '#E4E3ED');
    s.text(String(i + 1), 32, y + (i === 1 ? 70 : i === 0 ? 43 : 41), 19, { c: '#9A99AE', a: 'center' });
  });
  cols.forEach((x) => s.line(x, 118, x, s.h, '#E4E3ED'));
  if (v.pulse > 0) {
    s.g.globalAlpha = v.pulse * 0.9;
    s.box(506, 226, 214, 118, 0, '#E9DDFF');
    s.box(960, 226, 240, 118, 0, '#F6DCFB');
    s.g.globalAlpha = 1;
  }
  s.text('Peinture intérieure', 90, 299, 38, { w: 600 });
  if (v.surface !== null) s.text(metres(v.surface), 696, 300, 45, { w: 700, a: 'right' });
  if (v.showRate > 0) {
    const e = ease(v.showRate);
    s.text('×', 734 + 14 * (1 - e), 299, 32, { c: MUTED, alpha: e });
    s.text(`${v.rate} €/m²`, 936 + 26 * (1 - e), 299, 38, { w: 500, a: 'right', alpha: e });
  }
  if (v.showTotal > 0 && v.surface !== null) {
    const e = ease(v.showTotal);
    s.text(euros(v.surface * v.rate), s.w - 24 + 26 * (1 - e), 300, 45, { w: 700, a: 'right', alpha: e, c: BLUE });
  }
  const active = v.surface === null || v.showTotal < 0.5 ? SHEET_CELL : SHEET_TOTAL;
  s.box(active.x, active.y, active.w, active.h, 0, null, VIOLET, 4.5);
  s.box(active.x + active.w - 7, active.y + active.h - 7, 14, 14, 2, VIOLET, '#fff', 2);
  s.box(0, s.h - 48, s.w, 48, 0, '#F1F0F7');
  s.box(64, s.h - 48, 180, 48, 0, '#fff');
  s.text('Chiffrage', 154, s.h - 17, 21, { w: 600, c: GREEN, a: 'center' });
  s.text('Fournitures', 322, s.h - 17, 21, { c: MUTED, a: 'center' });
}

export interface QuoteView {
  /** construction du devis, 0 → 1 */
  build: number;
  surface: number;
  rate: number;
  /** montant affiché (il défile lors d'un recalcul) */
  amount: number;
  /** écart affiché par rapport à la première demande */
  delta: number;
  deltaAlpha: number;
  pulse: number;
  validated: number;
  date: string;
}

export const QUOTE_TOTAL: Anchor = { x: 470, y: 868, w: 466, h: 168 };

export function drawQuote(s: Sheet, v: QuoteView): void {
  const b = v.build;
  const type = (t: string, from: number, to: number) => t.slice(0, Math.round(t.length * seg(b, from, to)));
  const rule = (y: number, from: number, to: number, c = RULE, lw = 2) => s.line(64, y, 64 + (s.w - 128) * ease(seg(b, from, to)), y, c, lw);
  s.reset(PAPER);
  // en-tête
  const e0 = ease(seg(b, 0.04, 0.16));
  s.g.globalAlpha = e0;
  const gr = s.g.createLinearGradient(64, 78, 124, 138);
  gr.addColorStop(0, '#2B2A3A');
  gr.addColorStop(1, '#0B0A14');
  s.g.fillStyle = gr;
  s.g.beginPath();
  s.g.roundRect(64, 78, 60, 60, 14);
  s.g.fill();
  s.path('M4 5h13v5H4zM17 7.5h2.5v5H11v3M9.6 15.5h2.8V21H9.6z', 78, 90, 1.5, '#fff', 2.6);
  s.g.globalAlpha = 1;
  s.text(type('Atelier Exemple', 0.1, 0.22), 144, 106, 29, { w: 700 });
  s.text(type('Entreprise fictive', 0.14, 0.26), 144, 136, 22, { c: MUTED });
  s.text(type('Devis', 0.08, 0.2), s.w - 64, 128, 74, { w: 700, f: SLAB, a: 'right' });
  s.text(type(v.date, 0.2, 0.32), s.w - 64, 170, 24, { c: MUTED, a: 'right' });
  rule(214, 0.06, 0.3, INK, 3);
  // client
  s.text(type('Client', 0.24, 0.3), 64, 276, 21, { c: MUTED });
  s.text(type('Claire Lambert', 0.26, 0.38), 64, 314, 32, { w: 600 });
  s.text(type('Objet', 0.28, 0.34), 470, 276, 21, { c: MUTED });
  s.text(type('Peinture des murs', 0.3, 0.42), 470, 314, 32, { w: 600 });
  // tableau
  const y0 = 408;
  s.g.globalAlpha = ease(seg(b, 0.3, 0.42));
  s.box(64, y0, s.w - 128, 62, 8, '#ECEBF4');
  s.g.globalAlpha = 1;
  const cx = [88, 560, 742, s.w - 88];
  ['Désignation', 'Surface', 'Prix HT', 'Total HT'].forEach((t, i) =>
    s.text(type(t, 0.34 + i * 0.03, 0.44 + i * 0.03), cx[i], y0 + 40, 23, { w: 600, c: MUTED, a: i ? 'right' : 'left' }),
  );
  s.text(type('Peinture intérieure', 0.42, 0.56), cx[0], y0 + 130, 34, { w: 600 });
  s.text(type('Préparation, deux couches', 0.46, 0.6), cx[0], y0 + 168, 23, { c: MUTED });
  if (v.pulse > 0) {
    s.g.globalAlpha = v.pulse * 0.8;
    s.box(cx[1] - 128, y0 + 84, 150, 64, 10, '#E9DDFF');
    s.g.globalAlpha = 1;
  }
  // les montants glissent et viennent s'aligner à droite
  const slide = (t: string, x: number, from: number, size: number, w: number, c = INK) => {
    const e = ease(seg(b, from, from + 0.16));
    if (e > 0) s.text(t, x + 90 * (1 - e), y0 + 130, size, { w, a: 'right', alpha: e, c });
  };
  slide(metres(v.surface), cx[1], 0.52, 34, 600);
  slide(`${v.rate} €/m²`, cx[2], 0.58, 32, 400);
  slide(euros(v.amount), cx[3], 0.64, 34, 600);
  rule(y0 + 210, 0.4, 0.6);
  rule(y0 + 290, 0.44, 0.64);
  rule(y0 + 370, 0.48, 0.68);
  // total
  const t = QUOTE_TOTAL;
  const e1 = ease(seg(b, 0.66, 0.82));
  if (e1 > 0) {
    s.g.save();
    s.g.globalAlpha = e1;
    s.g.beginPath();
    s.g.roundRect(t.x + t.w * (1 - e1), t.y, t.w * e1, t.h, 18);
    s.g.clip();
    const tg = s.g.createLinearGradient(t.x, t.y, t.x + t.w, t.y + t.h);
    tg.addColorStop(0, '#0B0A14');
    tg.addColorStop(1, '#1B1636');
    s.g.fillStyle = tg;
    s.g.fillRect(t.x, t.y, t.w, t.h);
    if (v.pulse > 0) {
      const pg = s.g.createLinearGradient(t.x, t.y, t.x + t.w, t.y + t.h);
      pg.addColorStop(0, `rgba(53,36,232,${0.85 * v.pulse})`);
      pg.addColorStop(1, `rgba(233,59,243,${0.7 * v.pulse})`);
      s.g.fillStyle = pg;
      s.g.fillRect(t.x, t.y, t.w, t.h);
    }
    s.text('TOTAL HT', t.x + 32, t.y + 48, 23, { w: 600, c: '#B0B0C0', ls: 1.5 });
    s.text(euros(v.amount), t.x + t.w - 30 + 60 * (1 - e1), t.y + 134, 82, { w: 700, f: SLAB, c: '#fff', a: 'right' });
    s.g.restore();
  }
  if (v.deltaAlpha > 0.01 && v.delta !== 0) {
    const label = `${v.delta > 0 ? '+' : '−'} ${euros(Math.abs(v.delta))}`;
    s.g.globalAlpha = v.deltaAlpha;
    s.font(38, { w: 600 });
    const w = s.g.measureText(label).width + 52;
    // sous le total, à droite : le fil de lumière arrive par la gauche et ne le barre jamais
    s.box(t.x + t.w - w, t.y + t.h + 14, w, 66, 33, '#F1E3FC');
    s.text(label, t.x + t.w - w / 2, t.y + t.h + 61, 38, { w: 600, c: '#8A1FB8', a: 'center', alpha: v.deltaAlpha });
    s.g.globalAlpha = 1;
  }
  // statut : c'est le visiteur qui valide
  const e2 = ease(seg(b, 0.84, 0.96));
  if (e2 > 0) {
    const ok = v.validated > 0.5;
    const label = ok ? 'Validé par vous' : 'Brouillon à valider';
    s.g.globalAlpha = e2;
    s.font(28, { w: 600 });
    const w = s.g.measureText(label).width + 92;
    const y = 1128;
    s.box(64, y, w, 64, 32, ok ? '#DDF5E8' : '#EFE9FF', ok ? '#2E9A66' : '#B79BFA', 2);
    if (ok) s.path('M4 11.5 9 16.5 18.5 6', 88, y + 20, 1.1, '#1D7A4C', 3);
    else {
      s.g.beginPath();
      s.g.arc(100, y + 32, 7.5, 0, 7);
      s.g.fillStyle = VIOLET;
      s.g.fill();
    }
    s.text(label, 122, y + 42, 28, { w: 600, c: ok ? '#14573A' : '#4B1FB3', alpha: e2 });
    s.g.globalAlpha = 1;
  }
  s.text(type('Bon pour accord', 0.8, 0.9), s.w - 64, 1170, 23, { c: MUTED, a: 'right' });
  const sg = ease(seg(b, 0.82, 0.95));
  s.line(s.w - 64 - 290 * sg, 1258, s.w - 64, 1258, '#BDBBD0', 2);
  rule(1318, 0.5, 0.75);
  s.text(type('Document fictif, créé pour cette démonstration.', 0.78, 0.94), 64, 1360, 21, { c: MUTED });
}

/** Le nombre qui voyage : « 48 m² » en blanc sur noir, lu comme une source de lumière. */
export function drawValue(s: Sheet, label: string): void {
  s.reset('#000');
  s.text(label, s.w / 2, s.h * 0.7, s.h * 0.62, { w: 700, a: 'center', c: '#fff' });
}

/** Micro-gravure à l'intérieur de la petite boucle. */
export function drawEngraving(s: Sheet): void {
  s.reset('#000');
  s.text('THE FRENCH BOT', s.w * 0.06, s.h * 0.66, s.h * 0.42, { w: 700, f: SLAB, c: '#fff', ls: s.h * 0.1 });
  s.text('DIJON', s.w * 0.94, s.h * 0.66, s.h * 0.42, { w: 600, c: '#fff', a: 'right', ls: s.h * 0.1 });
}

// ——— Le reste de la pile : ce que tout le monde a sur son bureau ———

function invoice(s: Sheet, title: string, ref: string, lines: [string, number][], due: string): void {
  s.reset(PAPER);
  s.text(title, 64, 128, 66, { w: 700, f: SLAB });
  s.text(ref, 64, 172, 26, { c: MUTED });
  s.text('Société Exemple', s.w - 64, 108, 28, { w: 600, a: 'right' });
  s.text('12 rue du Modèle', s.w - 64, 144, 23, { c: MUTED, a: 'right' });
  s.text('21000 Dijon', s.w - 64, 174, 23, { c: MUTED, a: 'right' });
  s.line(64, 226, s.w - 64, 226, INK, 3);
  s.box(64, 290, s.w - 128, 58, 6, '#ECEBF4');
  s.text('Désignation', 88, 328, 24, { w: 600, c: MUTED });
  s.text('Montant HT', s.w - 88, 328, 24, { w: 600, c: MUTED, a: 'right' });
  let y = 410;
  let sum = 0;
  for (const [t, n] of lines) {
    s.text(t, 88, y, 30, { w: 500 });
    s.text(euros(n), s.w - 88, y, 30, { w: 500, a: 'right' });
    s.line(64, y + 34, s.w - 64, y + 34);
    y += 82;
    sum += n;
  }
  s.box(s.w - 470, y + 20, 406, 118, 14, INK);
  s.text('Total HT', s.w - 440, y + 90, 26, { c: '#B0B0C0', w: 500 });
  s.text(euros(sum), s.w - 92, y + 94, 44, { c: '#fff', w: 700, a: 'right', f: SLAB });
  s.text(due, 64, s.h - 120, 26, { w: 600, c: '#C51FD0' });
  s.line(64, s.h - 84, s.w - 64, s.h - 84);
  s.text('Document fictif', 64, s.h - 46, 21, { c: MUTED });
}

function grid(s: Sheet, file: string, heads: string[], rows: string[][], accent = GREEN, hot: [number, number][] = []): void {
  s.reset('#FFFFFF');
  s.box(0, 0, s.w, 60, 0, accent);
  s.text(file, 32, 40, 25, { w: 600, c: '#fff' });
  const top = 60;
  const rh = (s.h - top) / (rows.length + 1);
  const cw = s.w / heads.length;
  s.box(0, top, s.w, rh, 0, '#EFEEF5');
  hot.forEach(([r, c]) => s.box(c * cw, top + rh * (r + 1), cw, rh, 0, '#FFE9F6'));
  heads.forEach((h, i) => s.text(h, i * cw + 24, top + rh * 0.64, 24, { w: 600, c: MUTED }));
  rows.forEach((row, r) => {
    s.line(0, top + rh * (r + 1), s.w, top + rh * (r + 1), '#E2E1EC');
    row.forEach((t, c) => s.text(t, c * cw + 24, top + rh * (r + 1) + rh * 0.64, 26, { w: c ? 400 : 500 }));
  });
  heads.forEach((_, i) => i && s.line(i * cw, top, i * cw, s.h, '#E2E1EC'));
}

function chat(s: Sheet, name: string, msgs: [0 | 1, string][]): void {
  s.reset('#F1EFF8');
  s.box(0, 0, s.w, 130, 0, '#FFFFFF');
  s.avatar(78, 66, 34, name.slice(0, 1), '#7B2FF2', '#E93BF3');
  s.text(name, 132, 62, 32, { w: 600 });
  s.text('en ligne', 132, 96, 23, { c: '#1D7A4C' });
  let y = 176;
  for (const [me, t] of msgs) {
    s.font(31, { w: 400 });
    const max = s.w * 0.7;
    const words = t.split(' ');
    const lines: string[] = [];
    let l = '';
    for (const w of words) {
      const n = l ? `${l} ${w}` : w;
      if (s.g.measureText(n).width > max - 56 && l) {
        lines.push(l);
        l = w;
      } else l = n;
    }
    lines.push(l);
    const w = Math.max(...lines.map((x) => s.g.measureText(x).width)) + 56;
    const h = lines.length * 43 + 38;
    const x = me ? s.w - 40 - w : 40;
    s.box(x, y, w, h, 28, me ? BLUE : '#FFFFFF');
    lines.forEach((x2, i) => s.text(x2, x + 28, y + 52 + i * 43, 31, { c: me ? '#fff' : INK }));
    y += h + 24;
  }
}

function letter(s: Sheet, title: string, sub: string, paras: string[], stamp?: string): void {
  s.reset(PAPER);
  s.text(sub, 72, 108, 24, { c: MUTED });
  const t = s.para(title, 72, 176, 52, s.w - 144, 62, { w: 700, f: SLAB });
  let y = t.y + 22;
  for (const p of paras) {
    if (p.startsWith('# ')) {
      s.text(p.slice(2), 72, y + 18, 30, { w: 600 });
      y += 60;
    } else y = s.para(p, 72, y, 26, s.w - 144, 41, { c: '#34324A' }).y + 24;
  }
  if (stamp) {
    s.g.save();
    s.g.translate(s.w - 210, s.h - 170);
    s.g.rotate(-0.16);
    s.box(-150, -46, 300, 92, 12, null, '#D93B3B', 4);
    s.text(stamp, 0, 13, 34, { w: 700, c: '#D93B3B', a: 'center', ls: 2 });
    s.g.restore();
  }
}

function week(s: Sheet): void {
  s.reset('#FFFFFF');
  s.text('Planning de la semaine', 40, 66, 34, { w: 700, f: SLAB });
  const days = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.'];
  const cw = (s.w - 80) / 5;
  days.forEach((d, i) => {
    s.text(d, 40 + i * cw + 14, 122, 24, { w: 600, c: MUTED });
    s.line(40 + i * cw, 96, 40 + i * cw, s.h - 30);
  });
  const ev: [number, number, number, string, string][] = [
    [0, 146, 92, 'Relevé chantier', '#3524E8'], [0, 330, 120, 'Saisie des heures', '#C51FD0'], [1, 200, 130, 'Devis à refaire', '#7B2FF2'],
    [2, 146, 70, 'Relances', '#C51FD0'], [2, 290, 160, 'Tableau du mois', '#7B2FF2'], [3, 170, 100, 'Point équipe', '#3524E8'],
    [3, 350, 90, 'Factures', '#C51FD0'], [4, 240, 190, 'Recopier les fiches', '#7B2FF2'],
  ];
  for (const [d, y, h, t, c] of ev) {
    s.g.globalAlpha = 0.14;
    s.box(46 + d * cw, y, cw - 12, h, 10, c);
    s.g.globalAlpha = 1;
    s.box(46 + d * cw, y, 6, h, 3, c);
    s.para(t, 64 + d * cw, y + 34, 22, cw - 36, 28, { w: 600, c });
  }
}

function note(s: Sheet, t: string): void {
  s.reset('#F7CDF9');
  const g = s.g.createLinearGradient(0, 0, 0, s.h);
  g.addColorStop(0, 'rgba(197,31,208,.20)');
  g.addColorStop(0.18, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(233,59,243,.16)');
  s.g.fillStyle = g;
  s.g.fillRect(0, 0, s.w, s.h);
  s.para(t, 64, 210, 68, s.w - 120, 88, { w: 700, f: SLAB, c: '#3A0B45' });
}

function inbox(s: Sheet, rows: [string, string, string][]): void {
  s.reset('#FFFFFF');
  s.text('Boîte de réception', 44, 68, 36, { w: 700, f: SLAB });
  const rh = (s.h - 100) / rows.length;
  rows.forEach(([who, what, when], i) => {
    const y = 100 + i * rh;
    s.line(0, y, s.w, y);
    if (i < 3) {
      s.g.beginPath();
      s.g.arc(28, y + rh * 0.42, 6, 0, 7);
      s.g.fillStyle = BLUE;
      s.g.fill();
    }
    s.text(who, 52, y + rh * 0.42, 26, { w: i < 3 ? 700 : 500 });
    s.text(what, 52, y + rh * 0.78, 23, { c: MUTED });
    s.text(when, s.w - 40, y + rh * 0.42, 22, { c: MUTED, a: 'right' });
  });
}

export interface PileItem {
  key: string;
  w: number;
  h: number;
  /** papier souple ou fenêtre rigide */
  kind: 'paper' | 'screen' | 'note';
  draw: (s: Sheet) => void;
}

export const PILE: PileItem[] = [
  { key: 'facture-a', w: 1000, h: 1414, kind: 'paper', draw: (s) => invoice(s, 'Facture', 'N° 2026-0187', [['Fourniture peinture mate', 412], ['Location échafaudage', 260], ['Protection des sols', 95], ['Déplacement', 48]], 'À régler sous 30 jours') },
  { key: 'heures', w: 1200, h: 800, kind: 'screen', draw: (s) => grid(s, 'heures-equipe.xlsx', ['Nom', 'Lundi', 'Mardi', 'Mercredi', 'Total'], [['Équipe A', '7,5 h', '8 h', '7 h', '22,5 h'], ['Équipe B', '8 h', '', '8 h', '16 h ?'], ['Équipe C', '6 h', '7,5 h', '', 'à vérifier'], ['Atelier', '7 h', '7 h', '7 h', '21 h'], ['Bureau', '8 h', '8 h', '6 h', '22 h'], ['Total', '', '', '', '']], GREEN, [[1, 2], [2, 3], [2, 4]]) },
  { key: 'chat', w: 760, h: 1120, kind: 'screen', draw: (s) => chat(s, 'Chantier Nord', [[0, 'Tu as reporté les heures dans le tableau ?'], [1, 'Pas encore, je finis les devis.'], [0, 'Le client rappelle pour son devis.'], [1, 'Lequel ? J’en ai six ouverts.'], [0, 'Celui de lundi. Il a changé la surface.'], [1, 'Je refais tout ce soir.']]) },
  { key: 'relance', w: 1000, h: 720, kind: 'screen', draw: (s) => void drawMail(s, { subject: 'Relance : facture en attente', from: 'Service comptable', address: 'compta@exemple.fr', initials: 'SC', time: 'Hier, 17:58', body: 'Bonjour, sauf erreur de notre part, votre facture reste en attente. Pouvez-vous vérifier ?', tint: ['#C51FD0', '#E93BF3'] }) },
  { key: 'reunion', w: 1000, h: 1414, kind: 'paper', draw: (s) => letter(s, 'Compte rendu de réunion', 'Réunion du lundi', ['# Points abordés', 'Les fiches clients sont saisies deux fois : une fois dans le tableau, une fois dans le logiciel de facturation. Personne ne sait laquelle est à jour.', '# Décisions', 'Reprendre les fiches à la main avant vendredi. Vérifier les surfaces une par une. Renvoyer les devis corrigés.', '# À faire', 'Recopier les relevés dans le tableau. Prévenir les clients. Mettre à jour le planning. Refaire le point lundi prochain.', 'Prochaine réunion : même heure, mêmes sujets.']) },
  { key: 'planning', w: 1200, h: 760, kind: 'screen', draw: week },
  { key: 'commande', w: 1000, h: 1414, kind: 'paper', draw: (s) => invoice(s, 'Bon de commande', 'N° 2026-0342', [['Peinture satinée 10 L', 186], ['Rouleaux et manchons', 64], ['Bâches de protection', 38], ['Enduit de rebouchage', 52], ['Ruban de masquage', 21]], 'Livraison à confirmer') },
  { key: 'boite', w: 1100, h: 860, kind: 'screen', draw: (s) => inbox(s, [['Claire Lambert', 'Devis peinture', '08:42'], ['Service comptable', 'Relance : facture en attente', '08:31'], ['Fournisseur Exemple', 'Votre commande est en retard', '08:12'], ['Chantier Nord', 'Changement de surface', 'Hier'], ['Assurance Exemple', 'Pièce manquante au dossier', 'Hier'], ['Équipe B', 'Heures de la semaine', 'Lundi']]) },
  { key: 'note', w: 760, h: 760, kind: 'note', draw: (s) => note(s, 'Recopier les surfaces dans le tableau !') },
  { key: 'conditions', w: 1000, h: 1414, kind: 'paper', draw: (s) => letter(s, 'Conditions générales de vente', 'Document PDF, page 1 sur 4', ['# Article 1. Objet', 'Les présentes conditions encadrent les prestations réalisées par la société Exemple pour ses clients professionnels et particuliers.', '# Article 2. Devis', 'Tout devis est établi à partir des informations transmises par le client. Toute modification de surface donne lieu à un nouveau devis.', '# Article 3. Délais', 'Les délais sont donnés à titre indicatif et courent à compter de la réception du devis signé.', '# Article 4. Paiement', 'Le règlement s’effectue à trente jours, par virement.']) },
  { key: 'contacts', w: 1200, h: 800, kind: 'screen', draw: (s) => grid(s, 'contacts-clients.xlsx', ['Client', 'Téléphone', 'Ville', 'Statut'], [['Lambert', '06 00 00 00 01', 'Dijon', 'Devis à envoyer'], ['Martin', '06 00 00 00 02', 'Beaune', 'Relancer'], ['Petit', '06 00 00 00 03', 'Chenôve', 'Doublon ?'], ['Moreau', '06 00 00 00 04', 'Dijon', 'En attente'], ['Garnier', '06 00 00 00 05', 'Dole', 'À rappeler'], ['Lambert C.', '06 00 00 00 01', 'Dijon', 'Doublon ?']], GREEN, [[2, 3], [5, 3]]) },
  { key: 'devis-b', w: 1000, h: 1414, kind: 'paper', draw: (s) => letter(s, 'Devis rénovation', 'Version 4, corrigée à la main', ['# Surfaces', 'Salon : 32 m². Chambre : 14 m². Couloir : 9 m². Le client a changé la surface de la chambre par téléphone.', '# Remarque', 'Reporter la nouvelle surface dans le tableau, puis dans le devis, puis dans le mail. Vérifier que les trois disent la même chose.', '# Suite', 'Envoyer avant midi.'], 'À REFAIRE') },
  { key: 'planning-mail', w: 1000, h: 720, kind: 'screen', draw: (s) => void drawMail(s, { subject: 'Re : Re : Re : planning', from: 'Chantier Nord', address: 'nord@exemple.fr', initials: 'CN', time: 'Hier, 12:04', body: 'On décale à jeudi ? Il me faudrait une réponse avant midi, sinon je préviens l’équipe.', tint: ['#7B2FF2', '#E93BF3'] }) },
];

/** La tâche écrite par le visiteur, prête à courir dans le verre. */
export function drawWords(s: Sheet, text: string): void {
  s.g.setTransform(1, 0, 0, 1, 0, 0);
  s.g.fillStyle = '#000';
  s.g.fillRect(0, 0, s.canvas.width, s.canvas.height);
  s.g.setTransform(s.scale, 0, 0, s.scale, 0, 0);
  if (!text) return;
  let size = 74;
  s.g.font = `600 ${size}px ${SANS}`;
  const wide = s.g.measureText(text).width;
  if (wide > s.w * 0.88) size *= (s.w * 0.88) / wide;
  s.text(text, s.w / 2, s.h / 2 + size * 0.35, size, { w: 600, a: 'center', c: '#fff' });
}
