import {
  CanvasTexture, CustomBlending, Euler, GLSL3, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor,
  PlaneGeometry, Quaternion, RawShaderMaterial, RepeatWrapping, Vector2, Vector3,
} from 'three';
import { T } from './beats';
import { Doc, pose, type Pose } from './documents';
import { Sculpture } from './glass';
import { PILE, QUOTE_TOTAL, SHEET_CELL, SHEET_TOTAL, Sheet, drawEngraving, drawEstimate, drawMail, drawQuote, drawValue, drawWords, metres, type Anchor } from './paper';
import { FINAL_DISTANCE, channel, logoPoint, onRay } from './ribbon';
import { MAIL_S, RING, UNDER, type Slot, type Spot } from './scene';
import { PORTAL } from '../data/logo-path';
import { Stage, invTone, type Quality } from './stage';
import { Track, bump, clamp, lin, mix, seeded, smooth, smoother } from './track';
import { Trail } from './trails';

const EYE = new Vector3(0, 0, FINAL_DISTANCE);
const UP = new Vector3(0, 1, 0);
/** Composition verticale : téléphone, tablette debout, fenêtre presque carrée. Même seuil dans film.css. */
const TALL = '(max-aspect-ratio: 11/10)';
const SQUARE = '(max-aspect-ratio: 11/10) and (min-aspect-ratio: 86/100)';
const PERIMETER = 24.89;
const RAD = Math.PI / 180;
const v3 = (x: number, y: number, z: number) => new Vector3(x, y, z);
const turn = (yaw: number, pitch = 0, roll = 0) => new Quaternion().setFromEuler(new Euler(pitch * RAD, yaw * RAD, roll * RAD));
const wrap = (x: number) => ((x % 1) + 1) % 1;

/** Ce que le visiteur modifie : tout le reste en découle. */
export interface DemoState {
  /** surface inscrite dans le tableau et le devis */
  surface: number;
  /** surface en train de voler du mail vers le tableau */
  incoming: number;
  /** montant affiché, animé */
  amount: number;
  pulse: number;
  deltaAlpha: number;
  validated: number;
  /** progression du vol déclenché par un clic, ou null */
  flying: number | null;
  /** mail d'où part l'information */
  from: 'mail' | 'second';
}

type Story = 'mail' | 'second' | 'sheet' | 'quote';
type Placed = Slot & { sheet: Sheet; kind: 'paper' | 'screen' | 'note'; work?: Spot };

const SPARK_VERT = /* glsl */ `
precision highp float;
in vec3 position; in vec2 uv;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }
`;
// violet dense au-dessus du papier, incandescent dans la nuit : uHot donne la part de nuit à gauche et à droite du nombre
const SPARK_FRAG = /* glsl */ `
precision highp float; precision highp sampler2D;
in vec2 vUv; layout(location = 0) out vec4 outColor;
uniform sampler2D uMap; uniform float uAlpha; uniform vec2 uHot;
void main() {
  float heat = mix(uHot.x, uHot.y, smoothstep(0.2, 0.8, vUv.x));
  float m = texture(uMap, vUv).r;
  float g = textureLod(uMap, vUv, 3.6).r * 0.5 + textureLod(uMap, vUv, 5.2).r * 0.75;
  vec2 e = smoothstep(vec2(0.0), vec2(0.16, 0.24), vUv) * smoothstep(vec2(1.0), vec2(0.84, 0.76), vUv);
  g *= e.x * e.y;
  vec3 v = mix(vec3(0.17, 0.04, 0.95), vec3(0.60, 0.05, 0.90), smoothstep(0.1, 0.9, vUv.x));
  float veil = clamp(g * 1.5, 0.0, 0.96) * (1.0 - m);
  vec3 cool = v * m + vec3(0.90, 0.82, 1.0) * veil;
  float ca = clamp(m + veil, 0.0, 1.0);
  vec3 hot = vec3(1.5, 1.38, 1.65) * m + v * g * 1.7;
  float ha = clamp(m + g * 0.35, 0.0, 1.0);
  outColor = vec4(mix(cool, hot, heat), mix(ca, ha, heat)) * uAlpha;
}
`;

const lerpPose = (a: Pose, b: Pose, t: number, out: Pose): Pose => {
  out.p.lerpVectors(a.p, b.p, t);
  out.q.slerpQuaternions(a.q, b.q, t);
  return out;
};

export interface Texts {
  time: string;
  time2: string;
  date: string;
}

interface Extra {
  s: number;
  k: number;
  key: string;
  seed: number;
  ambient: boolean;
  at?: Spot;
  work?: Spot;
  tilt: [number, number, number];
}

export class Experience {
  readonly stage: Stage;
  readonly sculpture: Sculpture;
  readonly docs: Doc[] = [];
  readonly story: Record<Story, Doc>;
  readonly demo: DemoState = { surface: 48, incoming: 52, amount: 48 * 32, pulse: 0, deltaAlpha: 0, validated: 0, flying: null, from: 'mail' };
  readonly rate = 32;
  readonly mouse = new Vector2();
  t = 0;
  portrait = false;
  private readonly look = new Vector2();
  private readonly filaments: Trail[] = [];
  private readonly wire: Trail;
  private readonly link: Trail;
  private readonly spark: Mesh;
  private readonly sparkTex: CanvasTexture;
  private readonly sparkSheet: Sheet;
  private sparkLabel = '';
  private readonly wordsSheet: Sheet;
  private readonly wordsTex: CanvasTexture;
  private wordsOn = 0;
  private wordsGoal = 0;
  private cam!: Track;
  private lens!: Track;
  private poses!: Record<Story, { t: number; pose: Pose }[]>;
  private readonly hits: { mail: Anchor; second: Anchor };
  private readonly keys = { sheet: '', quote: '' };
  private readonly tmp = { a: new Vector3(), b: new Vector3(), c: new Vector3(), q: new Quaternion(), e: new Euler(), p: pose() };
  private clock = 0;

  constructor(canvas: HTMLCanvasElement, readonly quality: Quality, readonly texts: Texts) {
    const stage = (this.stage = new Stage(canvas, quality));
    const big = quality.texture / 1024;

    const engraving = new Sheet(2048, 128, big);
    drawEngraving(engraving);
    const et = new CanvasTexture(engraving.canvas);
    et.minFilter = LinearMipmapLinearFilter;
    et.magFilter = LinearFilter;
    et.anisotropy = 8;
    this.wordsSheet = new Sheet(2048, 128, big);
    drawWords(this.wordsSheet, '');
    this.wordsTex = new CanvasTexture(this.wordsSheet.canvas);
    this.wordsTex.wrapS = RepeatWrapping;
    this.wordsTex.minFilter = LinearMipmapLinearFilter;
    this.wordsTex.anisotropy = 8;
    this.sculpture = new Sculpture(stage, et, this.wordsTex);

    const mk = (w: number, h: number, scale: number) => new Sheet(w, h, scale * big);
    const own = { '@mail': mk(1000, 720, 1.5), '@second': mk(1000, 720, 1.35), '@sheet': mk(1200, 780, 1.4), '@quote': mk(1000, 1414, 1.15) } as Record<string, Sheet>;
    const person = { from: 'Claire Lambert', address: 'claire@exemple.fr', initials: 'CL' };
    this.hits = {
      mail: drawMail(own['@mail'], { ...person, subject: 'Devis peinture', time: texts.time, body: 'Bonjour, pourriez-vous me faire un devis pour repeindre 48\u00a0m² de murs\u00a0?', find: '48\u00a0m²' })!,
      second: drawMail(own['@second'], { ...person, subject: 'Re : Devis peinture', time: texts.time2, body: 'Pardon, je viens de vérifier.\nC’est 52\u00a0m².', find: '52\u00a0m²' })!,
    };

    const drawn = new Map<string, Sheet>();
    const print = (key: string): Sheet => {
      if (own[key]) return own[key];
      let sheet = drawn.get(key);
      if (!sheet) {
        const item = PILE.find((x) => x.key === key)!;
        sheet = mk(item.w, item.h, 0.72);
        item.draw(sheet);
        drawn.set(key, sheet);
      }
      return sheet;
    };
    const kindOf = (key: string) => PILE.find((x) => x.key === key)?.kind ?? (key === '@quote' ? 'paper' : 'screen');

    // 1. répartir les documents sur le tracé, à intervalles égaux
    const spec: Placed[] = RING.map((slot) => ({ ...slot, sheet: print(slot.key), kind: kindOf(slot.key) }));
    const across = (s: number) => channel('w', s) * 1.76;
    const pin = spec.findIndex((x) => x.key === '@mail');
    const s: number[] = spec.map((_, i) => MAIL_S + (i - pin) / spec.length);
    for (let it = 0; it < 6; it++) {
      const len = spec.map((d, i) => (across(s[i]) * d.sheet.w) / d.sheet.h / PERIMETER);
      const gap = (1 - len.reduce((a, b) => a + b, 0)) / spec.length;
      for (let i = pin + 1; i < spec.length; i++) s[i] = s[i - 1] + (len[i - 1] + len[i]) / 2 + gap;
      for (let i = pin - 1; i >= 0; i--) s[i] = s[i + 1] - (len[i + 1] + len[i]) / 2 - gap;
    }

    // 2. les poser sur les rayons du point de vue final, à des profondeurs différentes
    const rnd = seeded(11);
    const look = new Matrix4();
    const place = (d: Placed, u: number, fit = 1): Doc => {
      const l = logoPoint(u);
      const h = across(u) * d.k * fit;
      const doc = new Doc(stage, d.sheet, (h * d.sheet.w) / d.sheet.h, d.kind);
      onRay(l.x, l.y, d.k, doc.rest.p);
      look.lookAt(EYE, doc.rest.p, UP);
      let roll = Math.atan2(l.ty, l.tx);
      if (roll > Math.PI / 2) roll -= Math.PI;
      if (roll < -Math.PI / 2) roll += Math.PI;
      doc.rest.q.setFromRotationMatrix(look).multiply(new Quaternion().setFromAxisAngle(v3(0, 0, 1), roll));
      const near = (d.at?.[2] ?? 20) < 8;
      const side = -Math.sign(d.at?.[0] ?? 1);
      const tilt: Extra['tilt'] = [
        side * (near ? 24 + rnd() * 12 : 8 + rnd() * 22),
        (rnd() - 0.5) * (near ? 26 : 20) + (d.at?.[1] ?? 0) * 10,
        (rnd() - 0.5) * (near ? 26 : 24),
      ];
      const extra: Extra = { s: u, k: d.k, key: d.key, seed: rnd() * 6.28, ambient: d.key[0] !== '@', at: d.at, work: d.work, tilt };
      Object.assign(doc.userData, extra);
      stage.world.add(doc);
      this.docs.push(doc);
      return doc;
    };
    const story: Partial<Record<string, Doc>> = {};
    spec.forEach((d, i) => {
      const doc = place(d, wrap(s[i]));
      if (d.key[0] === '@') story[d.key.slice(1)] = doc;
    });
    this.story = story as Record<Story, Doc>;
    const front = this.docs.length;
    if (quality.name !== 'low')
      for (const d of UNDER) {
        // jamais plus long que le document qui le cache
        const host = spec[d.behind].sheet;
        const sheet = print(d.key);
        const fit = Math.min(1, host.w / host.h / (sheet.w / sheet.h));
        place({ ...d, sheet, kind: kindOf(d.key) }, wrap(s[d.behind]), fit * 0.98);
      }

    // 3. les filaments : chacun traverse quelques documents en profondeur et suit le tracé vu du point final
    const lanes = quality.name === 'low' ? 5 : 7;
    for (let j = 0; j < lanes; j++) {
      const mine = this.docs
        .slice(0, front)
        .map((d) => [d.userData.s as number, d.userData.k as number])
        .filter((_, i) => i % lanes === j || (i + 9) % lanes === j)
        .sort((a, b) => a[0] - b[0]);
      const ks = [...mine.map(([a, b]) => [a - 1, b]), ...mine, ...mine.map(([a, b]) => [a + 1, b])];
      const depth = new Track(ks.map((x) => x[0]), ks.map((x) => [x[1]]));
      const lane = -0.84 + (1.68 * j) / (lanes - 1);
      const f = new Trail(stage, quality.name === 'low' ? 220 : 360, false);
      f.shape((q, out) => {
        const u = MAIL_S + q;
        const l = logoPoint(u, lane);
        onRay(l.x, l.y, depth.at(wrap(u))[0] * 0.985, out);
      });
      f.u.uWidth.value = 0.012;
      f.u.uMinPx.value = 1.2;
      f.u.uByPlace.value = 1;
      f.u.uA.value.set(0.1, 0.06, 1.15);
      f.u.uB.value.set(1.0, 0.05, 0.85);
      f.visible = false;
      stage.world.add(f);
      this.filaments.push(f);
    }

    this.wire = new Trail(stage, 72);
    this.link = new Trail(stage, 72);
    for (const l of [this.wire, this.link]) {
      l.u.uWidth.value = 0.0075;
      l.u.uMinPx.value = 1.25;
      l.u.uCore.value = 0.06;
    }
    stage.world.add(this.wire, this.link);

    this.sparkSheet = new Sheet(640, 256, big);
    this.sparkTex = new CanvasTexture(this.sparkSheet.canvas);
    this.sparkTex.minFilter = LinearMipmapLinearFilter;
    this.spark = new Mesh(
      new PlaneGeometry(1, 0.4),
      new RawShaderMaterial({
        glslVersion: GLSL3, vertexShader: SPARK_VERT, fragmentShader: SPARK_FRAG, uniforms: { uMap: { value: this.sparkTex }, uAlpha: { value: 0 }, uHot: { value: new Vector2(1, 1) } },
        transparent: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false,
      }),
    );
    this.spark.renderOrder = 6000;
    this.spark.frustumCulled = false;
    stage.world.add(this.spark);
    this.label(metres(48));
  }

  private label(t: string): void {
    if (t === this.sparkLabel) return;
    this.sparkLabel = t;
    drawValue(this.sparkSheet, t);
    this.sparkTex.needsUpdate = true;
  }

  /** Les mots du visiteur se mettent à courir dans le verre. */
  words(text: string): void {
    this.wordsGoal = text ? 1 : 0;
    if (!text) return;
    drawWords(this.wordsSheet, text);
    this.wordsTex.needsUpdate = true;
  }

  /** head et low : parts de l'écran occupées par la navigation et par le panneau du visiteur */
  resize(width: number, height: number, dpr: number, head = 0.09, low = 0.12, foot = 0.38): void {
    this.stage.resize(width, height, dpr);
    this.compose(width / height, head, low, foot);
  }

  /** Cadrages : chaque plan dit ce qu'il doit contenir, la distance se calcule selon l'écran. */
  private compose(aspect: number, head: number, low: number, foot: number): void {
    const portrait = (this.portrait = matchMedia(TALL).matches);
    // de la tablette debout à l'écran large, les focales glissent au lieu de sauter
    const broad = smooth(0.8, 1.35, aspect);
    const glide = (tall: number, wide: number): number => mix(tall, wide, broad);
    const { mail, second, sheet, quote } = this.story;
    const o = mail.rest.p.clone();
    const w = (x: number, y: number, z: number) => v3(x, y, z).add(o);
    const vfov = (units: number, d: number) => (2 * Math.atan(units / 2 / d)) / RAD;

    type Pair = [number, number];
    const shots: number[][] = [];
    const cut = (t: number, eye: Vector3, at: Vector3, fov: number, shift: Pair, focus: number, aperture: number) =>
      shots.push([t, eye.x, eye.y, eye.z, at.x, at.y, at.z, fov, shift[0], shift[1], Math.log(focus), aperture]);
    /** recule la caméra jusqu'à ce que la boîte w × h tienne dans la part utile de l'écran */
    const frame = (t: number, c: Vector3, bw: number, bh: number, fov: number, yaw: number, pitch: number, safe: Pair, shift: Pair, aperture: number): Vector3 => {
      const th = Math.tan((fov * RAD) / 2);
      const d = Math.max(bw / (2 * th * aspect * safe[0]), bh / (2 * th * safe[1]));
      const eye = c.clone().addScaledVector(v3(Math.sin(yaw * RAD) * Math.cos(pitch * RAD), Math.sin(pitch * RAD), Math.cos(yaw * RAD) * Math.cos(pitch * RAD)), d);
      cut(t, eye, c, fov, shift, d, aperture);
      return eye;
    };

    // premier et dernier plan : même point de vue, même focale logique
    const heroFov = vfov(portrait ? Math.max(11.3 / aspect, 14.2) : Math.max(19 / aspect, 10), FINAL_DISTANCE);
    const endFov = vfov(portrait ? Math.max(11.6 / aspect, 13.4) : Math.max(19 / aspect, 11.2), FINAL_DISTANCE);
    const hs: Pair = matchMedia(SQUARE).matches ? [0, 0.2] : portrait ? [0, 0.235] : [0.216, 0];
    const m = (a: Pair, x: number, y = x): Pair => [a[0] * x, a[1] * y];

    cut(T.hero, EYE, v3(0, 0, 0), heroFov, hs, 30, 0);
    cut(T.reveal, v3(portrait ? 8.5 : 11.5, 3.4, 26), v3(0.25, 0, 0), heroFov * 1.03, m(hs, 0.72, 0.8), 28, 0.02);
    cut(T.approach, v3(8.2, 2.9, 15.5), v3(1.9, 0.75, 0), glide(44, 27), m(hs, 0.25, 0.3), 16, 0.04);
    cut(T.near, v3(5.0, 1.9, 7.6), v3(2.45, 0.98, -3), glide(48, 34), [0, 0], 8.5, 0.05);
    cut(T.portal, v3(PORTAL.x + 0.03, PORTAL.y + 0.02, 0.35), v3(2.0, 0.92, -15), glide(56, 44), [0, 0], 13, 0.075);
    const gate = v3(2.72, 1.05, -3.2);
    const target = v3(portrait ? 1.7 : 1.35, 0.72, -21);
    const wide = glide(56, 40);
    cut(T.beyond, gate, target, wide, [0, 0], 12, 0.085);
    cut(T.chaos, v3(2.5, 1.0, -5.6), v3(portrait ? 1.7 : 1.25, 0.62, -21), glide(52, 36), [0, 0], 9.8, 0.08);

    // les plans de lecture, dans le repère du premier mail
    let filming: Vector3;
    let filmed: Vector3;
    if (portrait) {
      frame(T.mail, w(0, 0.05, 0), mail.size.x, mail.size.y, 34, -3, 1, [0.9, 0.62], [0, 0.02], 0.05);
      frame(T.flight[0], w(0, 0, 0), mail.size.x, mail.size.y, 34, 2, 0, [0.93, 0.62], [0, 0.02], 0.05);
      frame(T.flight[1] - 0.1, w(0.05, -2.3, -0.2), sheet.size.x, sheet.size.y, 34, 2, 0, [0.9, 0.6], [0, 0.04], 0.045);
      frame(T.rate[1], w(0.05, -2.5, -0.2), sheet.size.x, sheet.size.y, 34, 0, 0, [0.92, 0.6], [0, 0.04], 0.045);
      // les trois documents s'empilent dans l'espace libre : le total et la validation restent visibles
      const room = 1 - head - low;
      const up = 0.5 - head - room / 2;
      frame(8.3, w(0, -2.78, 0), sheet.size.x, 4.35, 34, -4, 2, [0.88, 0.83], [-0.02, -0.01], 0.04);
      frame(T.hold, w(0, -2.82, 0), sheet.size.x, 4.35, 34, 4, 0, [0.88, 0.83], [-0.02, -0.01], 0.04);
      filmed = w(0.02, -1.63, 0.1);
      filming = frame(T.play[0], filmed, sheet.size.x, 5.36, 34, 0, 0, [0.9, room * 0.97], [0, up], 0.03);
      frame(T.play[1], filmed, sheet.size.x, 5.36, 34, 3, 1, [0.9, room * 0.97], [0, up], 0.03);
    } else {
      frame(T.mail, w(0.02, 0, 0), mail.size.x, mail.size.y, 30, -7, 3, [0.62, 0.6], [0, 0], 0.06);
      frame(T.flight[0], w(0.1, 0, 0), mail.size.x, mail.size.y, 30, 2, 1, [0.64, 0.64], [0, 0], 0.06);
      frame(T.flight[1] - 0.1, w(3.35, -0.92, -0.9), sheet.size.x, sheet.size.y, 30, 7, 2, [0.62, 0.62], [0, 0], 0.055);
      frame(T.rate[1], w(3.55, -1.0, -0.9), sheet.size.x, sheet.size.y, 30, 3, 1, [0.66, 0.66], [0, 0], 0.055);
      frame(8.3, w(4.45, -0.92, -0.3), 5.4, 3.35, 30, -6, 2, [0.84, 0.79], [0, -0.012], 0.05);
      frame(T.hold, w(4.75, -0.92, -0.1), 5.0, 3.3, 30, 5, 1, [0.84, 0.79], [0, -0.012], 0.05);
      filmed = w(3.35, -0.6, -0.1);
      const tall = Math.max(0, low - 0.125);
      filming = frame(T.play[0], filmed, 7.7, 3.3, 30, 0, 1, [0.9, 0.74 - tall], [0, 0.07 + tall / 2], 0.035);
      frame(T.play[1], filmed, 7.7, 3.3, 30, 4, 2, [0.9, 0.74 - tall], [0, 0.07 + tall / 2], 0.035);
    }
    // le grand recul : de côté, tout n'est qu'un sac de nœuds ; dans l'axe, tout s'aligne
    cut(11.6, v3(10.5, 4.6, -3.5), v3(1.6, -1.2, -23), glide(56, 42), [0, 0.02], 22, 0.05);
    cut(T.knot, v3(17.5, 8.4, 9.5), v3(-0.6, -0.6, -21), 37, [0, 0.02], 38, 0.05);
    const es: Pair = portrait ? [0, 0.13] : [0, 0.085];
    for (const t of [T.back[1], T.closed[1], T.ask[0]]) cut(t, EYE, v3(0, 0, 0), endFov, es, 46, 0);
    // la question : la sculpture s'installe dans la place que le texte lui laisse
    const free = 1 - head - foot;
    const tall = 2 * FINAL_DISTANCE * Math.tan((endFov * 1.12 * RAD) / 2);
    const askFov = vfov(Math.max(tall, 7.2 / (0.94 * free)), FINAL_DISTANCE);
    for (const t of [T.task[0], T.end]) cut(t, EYE, v3(0, 0, 0), askFov, [0, 0.5 - head - free / 2], 46, 0);

    const keyed = (rows: number[][], from: number, to?: number) => new Track(rows.map((x) => x[0]), rows.map((x) => x.slice(from, to)));
    this.cam = keyed(shots, 1, 7);
    this.lens = keyed(shots, 7);
    // pendant le retour dans l'axe, la focale suit le tracé : il reste entier et centré dans tous les formats,
    // puis elle rejoint sans à-coup le cadre de la révélation
    const rows = shots.filter((x) => x[0] !== T.knot);
    for (const t of [11.85, T.knot, 12.35, 12.6, 12.82]) {
      const [ex, ey, ez, ax, ay, az] = this.cam.at(t);
      const [, , , focus, aperture] = this.lens.at(t);
      const q = lin(T.knot, T.back[1], t);
      const box = this.gather(v3(ex, ey, ez), v3(ax, ay, az), aspect);
      const wide = box.w / mix(0.9, 0.94, q); // la largeur de l'écran est une limite dure
      const th = mix(Math.max(wide, box.h / 0.5), Math.max(wide, Math.tan((endFov * RAD) / 2)), q * q);
      const sx = mix(-box.x / 2 / th, es[0], q ** 4);
      const sy = mix(mix(0.1, es[1], q) - box.y / 2 / th, es[1], q ** 4);
      rows.push([t, ex, ey, ez, ax, ay, az, (2 * Math.atan(th)) / RAD, sx, sy, focus, aperture]);
    }
    this.lens = keyed(rows.sort((a, z) => a[0] - z[0]), 7);

    // le désordre : composé pour la caméra qui sort de la boucle, puis pour celle qui filme le travail
    const scatter = (spot: Spot, from: Vector3, to: Vector3, fov: number, tilt: Extra['tilt'], out: Pose) => {
      const th = Math.tan((fov * RAD) / 2);
      const f = to.clone().sub(from).normalize();
      const r = f.clone().cross(UP).normalize();
      const u = r.clone().cross(f);
      const [x, y] = portrait ? [spot[1] * 1.02, spot[0] * 0.92] : [spot[0] * Math.min(aspect, 2.1), spot[1]];
      out.p.copy(from).addScaledVector(f, spot[2]).addScaledVector(r, (portrait ? x * Math.max(aspect, 0.56) : x) * th * spot[2]).addScaledVector(u, y * th * spot[2]);
      out.q.setFromRotationMatrix(new Matrix4().lookAt(from, out.p, UP)).multiply(turn(...tilt));
    };
    for (const d of this.docs) {
      const x = d.userData as Extra;
      if (!x.ambient) continue;
      if (x.at) scatter(x.at, gate, target, wide, x.tilt, d.loose);
      if (x.work) scatter(x.work, filming, filmed, portrait ? 34 : 30, x.tilt, d.work);
      else {
        d.work.p.copy(d.loose.p);
        d.work.q.copy(d.loose.q);
      }
    }

    // les documents de l'histoire quittent leur place, jouent leur scène, puis y retournent
    const at = (x: number, y: number, z: number, yaw = 0, pitch = 0, roll = 0): Pose => ({ p: w(x, y, z), q: turn(yaw, pitch, roll) });
    const key = (t: number, p: Pose) => ({ t, pose: p });
    const [p0, p1] = T.play;
    const home = 11.95;
    this.poses = portrait
      ? {
          mail: [key(1.0, mail.rest), key(2.6, at(0, 0.1, 0, 9, 1, -2)), key(T.mail, at(0, 0.1, 0, 5, -1)), key(T.flight[0], at(0, 0.1, 0, 3)), key(T.hold, at(-0.4, 0.4, -1, 12, 0, 1)), key(p0, at(-1.2, 2.3, -3.2, 20, 0, 3)), key(p1, at(-1.2, 2.3, -3.2, 20, 0, 3)), key(home, mail.rest)],
          second: [key(1.0, second.rest), key(T.hold - 0.2, at(-0.1, 2.95, -1.25, 34, 4, -6)), key(p0, at(-0.1, 0.2, 0.35, 4)), key(p1, at(-0.1, 0.2, 0.35, 4)), key(home, second.rest)],
          sheet: [key(1.0, sheet.rest), key(T.chaos, at(1.4, -4, -3.7, -28, 6, 8)), key(T.flight[0], at(0.05, -2.55, -0.2, -16, 1, 1)), key(T.rate[0], at(0.05, -2.55, -0.2, -3)), key(T.total[1], at(0.05, -2.55, -0.2, -1)), key(8.3, at(0, -1.62, -0.35, 8, -8)), key(T.hold, at(0, -1.62, -0.35, 6, -6)), key(p0, at(0.1, -1.55, -0.15, 2)), key(p1, at(0.1, -1.55, -0.15, 2)), key(home, sheet.rest)],
          quote: [key(1.0, quote.rest), key(T.total[0], at(0.5, -4.55, -1.2, -38, 5, -6)), key(8.45, at(0.08, -3.3, 0.3, -5)), key(T.hold, at(0.08, -3.3, 0.3, -3)), key(p0, at(0.05, -3.21, 0.25, -2)), key(p1, at(0.05, -3.21, 0.25, -2)), key(home, quote.rest)],
        }
      : {
          mail: [key(1.0, mail.rest), key(2.6, at(0, 0, 0, 9, 1, -2)), key(T.mail, at(0, 0, 0, 8, -1)), key(T.flight[0], at(0, 0, 0, 5)), key(T.hold, at(-0.6, 0.3, -1, 16, 0, 1)), key(p0, at(-2.2, 1.35, -3.4, 20, 0, 3)), key(p1, at(-2.2, 1.35, -3.4, 20, 0, 3)), key(home, mail.rest)],
          second: [key(1.0, second.rest), key(T.hold - 0.2, at(-2.7, 0.85, -1.5, 34, 4, -6)), key(p0, at(0.5, -0.35, 0.1, 11)), key(p1, at(0.5, -0.35, 0.1, 11)), key(home, second.rest)],
          sheet: [key(1.0, sheet.rest), key(T.chaos, at(4.95, -2.0, -4.4, -28, 6, 8)), key(T.flight[0], at(3.55, -1.0, -0.9, -16, 1, 1)), key(T.rate[0], at(3.55, -1.0, -0.9, -3)), key(T.total[1], at(3.55, -1.0, -0.9, -1)), key(8.3, at(3.05, -0.72, -1.35, 19, 1)), key(T.hold, at(3.05, -0.72, -1.35, 16)), key(p0, at(3.15, -0.55, -0.75, 3)), key(p1, at(3.15, -0.55, -0.75, 3)), key(home, sheet.rest)],
          quote: [key(1.0, quote.rest), key(T.total[0], at(7.05, -1.45, -1.45, -38, 5, -6)), key(8.45, at(5.75, -0.95, 0.05, -13)), key(T.hold, at(5.75, -0.95, 0.05, -9)), key(p0, at(5.72, -0.85, 0.2, -9)), key(p1, at(5.72, -0.85, 0.2, -9)), key(home, quote.rest)],
        };
  }

  /** La place que prend le tracé vu d'un point : centre et demi-étendue, en tangentes, largeur ramenée au format. */
  private gather(eye: Vector3, at: Vector3, aspect: number): { x: number; y: number; w: number; h: number } {
    const f = at.clone().sub(eye).normalize();
    const r = f.clone().cross(UP).normalize();
    const u = r.clone().cross(f);
    const lo = [Infinity, Infinity];
    const hi = [-Infinity, -Infinity];
    for (const d of this.docs) {
      const p = d.rest.p.clone().sub(eye);
      const z = p.dot(f);
      const half = d.size.length() / 2 / z;
      [p.dot(r) / z, p.dot(u) / z].forEach((c, i) => {
        const wide = i ? 1 : aspect;
        lo[i] = Math.min(lo[i], (c - half) / wide);
        hi[i] = Math.max(hi[i], (c + half) / wide);
      });
    }
    return { x: (lo[0] + hi[0]) / 2, y: (lo[1] + hi[1]) / 2, w: (hi[0] - lo[0]) / 2, h: (hi[1] - lo[1]) / 2 };
  }

  private poseAt(keys: { t: number; pose: Pose }[], t: number, out: Pose): Pose {
    const last = keys.length - 1;
    if (t <= keys[0].t) return lerpPose(keys[0].pose, keys[0].pose, 0, out);
    for (let i = 0; i < last; i++) if (t < keys[i + 1].t) return lerpPose(keys[i].pose, keys[i + 1].pose, smoother(keys[i].t, keys[i + 1].t, t), out);
    return lerpPose(keys[last].pose, keys[last].pose, 0, out);
  }

  /** Met la scène dans l'état exact du temps t : aucune mémoire, donc parfaitement réversible. */
  update(t: number, dt: number): void {
    this.t = t;
    this.clock += dt;
    const { stage, sculpture: sc, tmp, demo, story: st } = this;
    const time = this.clock;
    this.look.lerp(this.mouse, 1 - Math.exp(-dt * 3.2));
    const mx = this.look.x;
    const my = this.look.y;
    const early = t < 8;

    // caméra
    const c = this.cam.at(t);
    const l = this.lens.at(t);
    const cam = stage.camera;
    const eye = tmp.a.set(c[0], c[1], c[2]);
    const at = tmp.b.set(c[3], c[4], c[5]);
    const reach = eye.distanceTo(at);
    // la souris décale le point de vue : les plans se séparent, l'illusion vit
    const passing = bump(T.near, T.portal - 0.1, T.portal + 0.1, T.beyond, t);
    const sway = mix(0.055, 0.03, smooth(1.4, T.portal, t)) * (1 - passing * 0.75) * mix(1, 0.75, smooth(T.back[1] - 0.6, T.back[1], t));
    const breathe = 0.004 * (1 - smooth(T.knot, T.back[1], t));
    eye.x += (mx * sway + Math.sin(time * 0.33) * breathe) * reach;
    eye.y += (-my * sway * 0.6 + Math.sin(time * 0.27 + 1.4) * breathe) * reach;
    cam.position.copy(eye);
    cam.up.set(Math.sin(bump(1.8, T.portal - 0.2, T.portal + 0.3, T.chaos, t) * 0.05), 1, 0).normalize();
    cam.lookAt(at);
    cam.fov = l[0];
    cam.near = 0.04;
    cam.far = 400;
    stage.shift.set(l[1], l[2]);
    stage.focus.value = Math.exp(l[3]);
    stage.aperture.value = l[4];
    cam.updateMatrixWorld();
    const fwd = tmp.c.set(0, 0, -1).applyQuaternion(cam.quaternion);

    // lumière
    const day = smooth(T.day[0], T.day[1], t);
    stage.lights.update(day, mx, my, Math.sin(time * 0.16) * 0.5, 1);
    const b = stage.backdrop.uniforms;
    b.uDay.value = day;
    b.uCast.value = smooth(0.35, 1, day);
    b.uPaper.value.set(invTone(0.9131), invTone(0.9131), invTone(0.956));
    const inside = smooth(T.portal - 0.5, T.portal + 0.4, t) * (1 - smooth(T.knot - 0.2, T.back[1], t));
    b.uPool.value = mix(1, 0.5, inside);
    b.uCenter.value.set(0.5 + l[1] * 0.9, 0.5 + l[2] * 0.9);
    const cp = stage.composite.uniforms;
    cp.uTime.value = time;
    cp.uBloom.value = (0.05 + 0.05 * bump(T.back[0] + 0.3, T.knot, T.glass[1] - 0.2, T.glass[1] + 0.3, t)) * (1 - day);
    cp.uVignette.value = 0.36 * (1 - day);
    stage.fog.value = mix(0.012, 0.004, smooth(T.back[0], T.back[1], t));
    stage.pool.value = smooth(T.approach, T.portal, t) * (1 - smooth(T.back[0] + 0.3, T.back[1] - 0.2, t));
    stage.ember.value = smooth(T.approach, T.near, t) * (1 - smooth(T.chaos, T.mail, t));
    const work = smooth(T.flight[0], T.flight[1], t);
    stage.spot.value.set(mix(st.mail.position.x, st.sheet.position.x + 0.9, work) - 0.6, st.mail.rest.p.y + 1.6, st.mail.rest.p.z + 3.2, mix(7.5, 8.5, work));

    // sculpture
    const u = sc.u;
    const grown = smoother(T.glass[0], T.glass[1], t);
    stage.glassVisible = early ? eye.z > -2.4 : grown > 0;
    u.uTime.value = time;
    u.uDay.value = day;
    u.uFlat.value = early ? mix(0.5, 0, smooth(0.02, 0.7, t)) : 0;
    u.uSweep.value = (0.09 + time * 0.045 + t * 0.06) % 1;
    u.uGrow.value.set(early ? 3 : grown * 1.12, 0.05);
    u.uGrowFrom.value = MAIL_S;
    u.uGlow.value = mix(0.06, 0, day);
    u.uTintAmount.value = mix(0.82, 0.86, day);
    sc.accents.visible = early || grown > 0.6;
    u.uAccent.value = early ? 1 : smooth(0.7, 1, grown);

    this.wordsOn += (this.wordsGoal - this.wordsOn) * (1 - Math.exp(-dt * 5));
    u.uWordsAt.value.set(early ? 0 : this.wordsOn * smooth(0.98, 1, grown), 2, (time * 0.035) % 1);

    // documents en suspension
    const align = early ? 1 - smooth(T.approach - 0.2, T.portal - 0.5, t) : smoother(T.back[0] + 0.1, T.knot + 0.1, t);
    const amb = early ? smooth(T.near - 0.1, T.portal, t) : 1;
    const focus = bump(T.mail - 0.35, T.mark[0] + 0.15, T.play[1], T.back[0] + 0.5, t);
    const bye = smooth(T.glass[0] + 0.35, T.glass[1] + 0.25, t);
    const drawn = early ? 0 : smooth(T.knot, T.back[1], t);
    stage.aura.value = drawn;
    const moved = t > T.mail + 0.02;
    for (const d of this.docs) {
      const x = d.userData as Extra;
      if (!x.ambient) continue;
      lerpPose(moved ? d.work : d.loose, d.rest, align, tmp.p);
      const f = 1 - align;
      d.position.copy(tmp.p.p);
      d.position.y += Math.sin(time * 0.35 + x.seed) * 0.05 * f;
      d.quaternion.copy(tmp.p.q).multiply(tmp.q.setFromEuler(tmp.e.set(Math.sin(time * 0.24 + x.seed) * 0.03 * f, Math.cos(time * 0.2 + x.seed * 2) * 0.045 * f, 0)));
      const z = tmp.b.copy(d.position).sub(eye).dot(fwd);
      const swap = x.work ? (moved ? smooth(T.mail + 0.1, T.flight[0], t) : 1) : 1;
      d.alpha = amb * swap * (1 - bye) * smooth(0.3, 1.2, z);
      d.dim = mix(0.95, 0.3, focus) * mix(1, 0.62, drawn);
    }

    // documents de l'histoire
    (Object.keys(this.poses) as Story[]).forEach((k, i) => {
      const d = st[k];
      this.poseAt(this.poses[k], t, tmp.p);
      const f = 1 - align;
      d.position.copy(tmp.p.p);
      d.position.y += Math.sin(time * 0.5 + i * 1.7) * 0.012 * f;
      d.quaternion.copy(tmp.p.q).multiply(tmp.q.setFromEuler(tmp.e.set(Math.sin(time * 0.4 + i) * 0.006 * f, Math.cos(time * 0.33 + i * 2) * 0.01 * f, 0)));
    });
    const away = bump(T.flight[0] + 0.2, T.rate[0], T.second[0], T.play[0], t);
    st.mail.alpha = (early ? smooth(1.9, T.near + 0.1, t) : 1) * (1 - bye);
    st.mail.dim = mix(1, 0.34, smooth(T.second[0], T.play[0], t) * (1 - smooth(T.back[0], T.knot, t))) * (1 - away * 0.72) * mix(1, 0.62, drawn);
    st.sheet.alpha = (early ? smooth(3.4, T.mail - 0.2, t) : 1) * (1 - bye);
    st.sheet.dim = mix(0.3, 1, smooth(T.flight[0] + 0.1, T.flight[1] - 0.15, t)) * mix(1, 0.86, bump(8.2, 8.6, T.hold, T.play[0], t)) * mix(1, 0.62, drawn);
    st.quote.alpha = smooth(T.total[0], T.quote[0] + 0.35, t) * (1 - bye);
    st.quote.dim = mix(1, 0.62, drawn);
    st.second.alpha = smooth(T.second[0] - 0.15, T.second[0] + 0.35, t) * (1 - bye);
    st.second.dim = mix(1, 0.62, drawn);

    this.play(t);
    this.settle(eye, fwd);

    // filaments : la pelote, puis le tracé
    const lit = smooth(T.back[0] + 0.1, T.knot + 0.2, t);
    const melt = smooth(T.glass[0] + 0.2, T.glass[1] + 0.1, t);
    const click = lin(T.back[1] - 0.12, T.glass[0] + 0.45, t);
    this.filaments.forEach((f, i) => {
      f.visible = lit > 0.001 && melt < 0.999;
      f.u.uSpan.value.set(0, clamp(lit * 1.25 - i * 0.03));
      f.u.uIntensity.value = mix(1.35, 1.9, drawn) * (1 - melt);
      f.u.uWidth.value = mix(0.012, 0.03, drawn);
      f.u.uHead.value = 1 - smooth(0.92, 1, lit);
      f.u.uPulse.value = click > 0 && click < 1 ? click : (time * 0.09 + i * 0.137) % 1;
      f.u.uFogT.value = 0.004;
      f.u.uSoft.value = 0.012;
    });
    demo.pulse = Math.max(0, demo.pulse);
  }

  /** Ce qu'un point survole, vu de la caméra : 1 sur le papier, 0 dans la nuit. */
  private paperBehind(p: Vector3, docs: Doc[]): number {
    let most = 0;
    for (const d of docs) {
      const inv = d.matrixWorld.clone().invert();
      const a = this.stage.camera.position.clone().applyMatrix4(inv);
      const b = p.clone().applyMatrix4(inv);
      const k = a.z / (a.z - b.z);
      const x = mix(a.x, b.x, k);
      const y = mix(a.y, b.y, k);
      most = Math.max(most, smooth(-0.08, 0.08, Math.min(d.size.x / 2 - Math.abs(x), d.size.y / 2 - Math.abs(y))));
    }
    return most;
  }

  /** ordre d'affichage du plus lointain au plus proche, et ombres portées entre documents */
  private settle(eye: Vector3, fwd: Vector3): void {
    const { stage, tmp } = this;
    const on = this.docs.filter((d) => d.visible);
    for (const d of on) d.updateMatrixWorld();
    const depth = new Map(on.map((d) => [d, tmp.b.copy(d.position).sub(eye).dot(fwd)]));
    on.sort((p, q) => depth.get(q)! - depth.get(p)!);
    for (const d of on) {
      const best: { by: Doc; force: number; score: number }[] = [];
      const n = tmp.b.set(0, 0, 1).applyQuaternion(d.quaternion);
      const facing = Math.sign(n.dot(KEY)) || 1;
      for (const o of on) {
        if (o === d) continue;
        const dx = o.position.x - d.position.x;
        const dy = o.position.y - d.position.y;
        const dz = o.position.z - d.position.z;
        const k = dx * KEY.x + dy * KEY.y + dz * KEY.z;
        if (k < 0.05 || k > 12 || (dx * n.x + dy * n.y + dz * n.z) * facing < 0) continue;
        const side = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - k * k));
        const over = (d.size.length() + o.size.length()) * 0.5 + 0.2 * k;
        if (side > over) continue;
        best.push({ by: o, force: 0.88, score: (1 - side / over) * Math.exp(-k * 0.16) });
      }
      best.sort((a, z) => z.score - a.score);
      d.shadows = best.slice(0, 2);
    }
    on.forEach((d, i) => d.settle(stage, eye, fwd, i + 1));
  }

  /** La scène de travail : le nombre part du mail, passe par le tableau, arrive dans le devis. */
  private play(t: number): void {
    const { story: st, demo, hits } = this;
    const early = t < T.second[0];
    const { mail, second } = hits;
    st.mail.mark(mail.x - 4, mail.y + mail.h + 9, mail.w + 8, 1 - Math.pow(1 - lin(T.mark[0], T.mark[1], t), 2.2));
    st.second.mark(second.x - 4, second.y + second.h + 9, second.w + 8, smooth(T.play[0] - 0.15, T.play[0] + 0.12, t));
    st.mail.wash(mail.x + mail.w / 2, mail.y + mail.h / 2, bump(T.mark[1] - 0.2, T.flight[0], T.flight[0] + 0.1, T.flight[0] + 0.5, t) * 0.3);

    // vol : piloté par le défilement la première fois, par le clic ensuite
    const clicked = demo.flying !== null;
    const f = clicked ? demo.flying! : lin(T.flight[0], T.flight[1], t);
    const src = clicked ? st[demo.from] : st.mail;
    const hit = clicked ? hits[demo.from] : mail;
    const a = src.at(hit.x + hit.w / 2, hit.y + hit.h * 0.5, new Vector3(), 0.03);
    const z = st.sheet.at(SHEET_CELL.x + SHEET_CELL.w * 0.52, SHEET_CELL.y + SHEET_CELL.h * 0.5, new Vector3(), 0.03);
    const span = a.distanceTo(z);
    const n1 = v3(0, 0, 1).applyQuaternion(src.quaternion);
    const n2 = v3(0, 0, 1).applyQuaternion(st.sheet.quaternion);
    // la courbe passe sous la navigation et reste dans le cadre : le nombre est la vedette du plan
    const up = this.portrait;
    const c1 = a.clone().addScaledVector(n1, span * (up ? 0.36 : 0.3)).add(up ? v3(span * 0.16, -span * 0.05, 0) : v3(span * 0.14, span * 0.14, 0));
    const c2 = z.clone().addScaledVector(n2, span * (up ? 0.42 : 0.4)).add(up ? v3(span * 0.08, span * 0.16, 0) : v3(-span * 0.2, span * 0.2, 0));
    const curve = (q: number, out: Vector3) => {
      const i = 1 - q;
      return out.set(0, 0, 0).addScaledVector(a, i * i * i).addScaledVector(c1, 3 * i * i * q).addScaledVector(c2, 3 * i * q * q).addScaledVector(z, q * q * q);
    };
    const run = smoother(0.12, 0.94, f);
    const lift = smooth(0, 0.14, f);
    const land = smooth(0.9, 1, f);
    this.spark.visible = clicked ? f < 1 : t > T.flight[0] && t < T.flight[1] + 0.05;
    if (this.spark.visible) {
      this.label(metres(clicked ? demo.incoming : 48));
      curve(run, this.spark.position);
      this.spark.position.addScaledVector(n1, lift * 0.1 * (1 - land));
      this.spark.quaternion.slerpQuaternions(src.quaternion, st.sheet.quaternion, run);
      const w0 = (hit.w / src.sheet.w) * src.size.x;
      const w1 = (150 / st.sheet.sheet.w) * st.sheet.size.x;
      this.spark.scale.setScalar(mix(w0, w1, run) * (1 + 0.42 * Math.sin(Math.PI * run)) * 1.62);
      const um = (this.spark.material as RawShaderMaterial).uniforms;
      um.uAlpha.value = lift * (1 - land);
      const half = this.tmp.b.set(0.3, 0, 0).applyQuaternion(this.spark.quaternion).multiplyScalar(this.spark.scale.x);
      const papers = [src, st.sheet];
      um.uHot.value.set(1 - this.paperBehind(half.clone().negate().add(this.spark.position), papers), 1 - this.paperBehind(half.clone().add(this.spark.position), papers));
    }
    const wireOn = clicked ? 1 : 1 - smooth(T.quote[1], T.hold, t);
    this.wire.visible = (clicked || (t > T.flight[0] && t < T.hold + 0.1)) && wireOn > 0;
    if (this.wire.visible) {
      this.wire.shape(curve);
      this.wire.u.uSpan.value.set(clicked ? smooth(0.62, 1, f) * 1.02 : 0, run);
      this.wire.u.uIntensity.value = 1.5 * lift * wireOn * (clicked ? 1 - smooth(0.92, 1, f) : mix(1, 0.4, smooth(T.flight[1], T.rate[1], t)));
      this.wire.u.uHead.value = 1 - land;
      this.wire.u.uSoft.value = 0.05;
    }

    // tableau
    const arrived = clicked || t >= T.flight[1] - 0.03;
    const surface = !arrived ? null : early ? 48 : demo.surface;
    const showRate = lin(T.rate[0], T.rate[1], t);
    const showTotal = lin(T.total[0], T.total[1], t);
    const flash = Math.max(demo.pulse, bump(T.flight[1] - 0.05, T.flight[1] + 0.03, T.flight[1] + 0.06, T.rate[1], t));
    const ks = [surface, showRate.toFixed(2), showTotal.toFixed(2), flash.toFixed(2)].join();
    if (ks !== this.keys.sheet) {
      this.keys.sheet = ks;
      drawEstimate(st.sheet.sheet, { surface, rate: this.rate, showRate, showTotal, pulse: flash });
      st.sheet.refresh();
    }

    // liaison tableau → devis
    const g = lin(T.quote[0], T.quote[1], t);
    this.link.visible = g > 0 && t < T.back[0] + 0.9;
    if (this.link.visible) {
      const p0 = st.sheet.at(SHEET_TOTAL.x + SHEET_TOTAL.w, SHEET_TOTAL.y + SHEET_TOTAL.h * 0.5, new Vector3(), 0.01);
      const p1 = st.quote.at(this.portrait ? QUOTE_TOTAL.x + QUOTE_TOTAL.w : QUOTE_TOTAL.x, QUOTE_TOTAL.y + QUOTE_TOTAL.h * 0.5, new Vector3(), 0.01);
      const dq = p0.distanceTo(p1);
      const e1 = p0.clone().add(this.portrait ? v3(dq * 0.09, dq * 0.02, dq * 0.08) : v3(dq * 0.34, -dq * 0.12, dq * 0.34));
      const e2 = p1.clone().add(this.portrait ? v3(dq * 0.2, dq * 0.04, dq * 0.08) : v3(-dq * 0.78, -dq * 0.02, dq * 0.2));
      this.link.shape((q, out) => {
        const i = 1 - q;
        out.set(0, 0, 0).addScaledVector(p0, i * i * i).addScaledVector(e1, 3 * i * i * q).addScaledVector(e2, 3 * i * q * q).addScaledVector(p1, q * q * q);
      });
      this.link.u.uSpan.value.set(0, smooth(0, 0.3, g));
      this.link.u.uIntensity.value = 1.3 * (1 - smooth(T.back[0] + 0.1, T.back[0] + 0.8, t));
      this.link.u.uHead.value = 1 - smooth(0.28, 0.4, g);
      this.link.u.uPulse.value = demo.pulse > 0.02 ? 1 - demo.pulse : (this.clock * 0.22) % 1;
      this.link.u.uSoft.value = 0.03;
    }

    // devis
    const amount = early ? 48 * this.rate : Math.round(demo.amount);
    const shown = early ? 48 : demo.surface;
    const view = {
      build: g, surface: shown, rate: this.rate, amount, delta: Math.round((shown - 48) * this.rate), deltaAlpha: early ? 0 : demo.deltaAlpha,
      pulse: early ? 0 : demo.pulse, validated: early ? 0 : demo.validated, date: this.texts.date,
    };
    const kq = [Math.round(g * 90), shown, amount, view.deltaAlpha.toFixed(2), view.pulse.toFixed(2), view.validated].join();
    if (kq !== this.keys.quote) {
      this.keys.quote = kq;
      drawQuote(st.quote.sheet, view);
      st.quote.refresh();
    }
  }

  render(): void {
    this.stage.render();
  }

  /**
   * Prépare tout ce qui coûte cher avant d'ouvrir le rideau : shaders compilés en parallèle,
   * textures envoyées une à une entre deux images. Le défilement ne se fige jamais.
   */
  async warm(pause: () => Promise<void>): Promise<void> {
    await this.stage.compile();
    for (const sheet of new Set(this.docs.map((d) => d.sheet))) {
      this.docs.find((d) => d.sheet === sheet)!.upload(this.stage.renderer);
      await pause();
    }
  }

  dispose(): void {
    this.stage.dispose();
  }
}

/** direction de la source principale, la même que dans le matériau des documents */
const KEY = new Vector3(-0.424, 0.707, 0.566);
