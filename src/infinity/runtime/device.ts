/** Ce que l'appareil peut vraiment tenir : on mesure, on ne devine pas. */
import type { Quality } from '../experience/stage';

export type Mode = 'immersive' | 'allegee';

export interface Verdict {
  able: boolean;
  quality: Quality['name'];
}

/** `asked` : le visiteur a choisi lui-même la version immersive, on lui fait confiance. */
export function probe(asked: boolean): Verdict {
  const none: Verdict = { able: false, quality: 'low' };
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: !asked, powerPreference: 'high-performance' });
    if (!gl) return none;
    const float = gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float');
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    const size = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    if (!float || size < 4096) return none;
    if (!asked && /swiftshader|llvmpipe|softpipe|basic render|software/i.test(gpu)) return none;

    const nav = navigator as Navigator & { deviceMemory?: number };
    const cores = nav.hardwareConcurrency || 4;
    const memory = nav.deviceMemory ?? 8;
    const touch = matchMedia('(pointer: coarse)').matches;
    if (touch) return { able: true, quality: cores <= 4 || memory <= 4 || /mali-[gt][1-6]\d\b|adreno.*[3-5]\d\d|powervr/i.test(gpu) ? 'low' : 'medium' };
    const strong = /nvidia|geforce|rtx|quadro|radeon (rx|pro)|apple (m\d|gpu)|arc\(tm\) a/i.test(gpu);
    if (strong && cores >= 6) return { able: true, quality: 'high' };
    return { able: true, quality: cores >= 6 && memory >= 8 ? 'medium' : 'low' };
  } catch {
    return none;
  }
}

const KEY = 'tfb_version';

export function remember(mode: Mode): void {
  try {
    localStorage.setItem(KEY, mode);
  } catch {
    /* navigation privée : le choix ne vaut que pour cette page */
  }
}

export function wished(): Mode | null {
  try {
    const v = new URLSearchParams(location.search).get('version') ?? localStorage.getItem(KEY);
    return v === 'immersive' || v === 'allegee' ? v : null;
  } catch {
    return null;
  }
}

export const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
