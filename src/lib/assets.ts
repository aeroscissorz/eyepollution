/**
 * Generated artwork for the slop theme lives in public/assets (see public/assets/manifest.json).
 * Every image here is decorative: alt="" and aria-hidden, with the real text kept in the HTML.
 */
const BASE = `${import.meta.env.BASE_URL}assets/`;

export const asset = (path: string): string => `${BASE}${path}.webp`;

export type Icon = 'warning' | 'disgusted' | 'brain' | 'calendar' | 'clock' | 'pin' | 'price-tag' | 'eyeball';

interface ImgOptions {
  cls: string;
  width: number;
  height: number;
  eager?: boolean;
}

/** A decorative <img>. Width/height are the file's intrinsic size, so layout does not jump while it loads. */
export function img(path: string, { cls, width, height, eager = false }: ImgOptions): string {
  const load = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<img class="${cls}" src="${asset(path)}" width="${width}" height="${height}" alt="" aria-hidden="true" decoding="async" ${load}>`;
}

/** One of the eight glossy 3D icons sliced from IC-01. */
export function icon(name: Icon, cls = ''): string {
  return `<img class="${`icon ${cls}`.trim()}" src="${asset(`icons/icon-${name}`)}" width="64" height="64" alt="" aria-hidden="true" decoding="async" loading="lazy">`;
}
