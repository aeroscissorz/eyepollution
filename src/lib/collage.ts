/**
 * Collage pieces for the poster theme: photocopied cutouts, stickers, handwritten
 * notes, hand-drawn arrows and oversized outline type. Every piece is decorative
 * (aria-hidden) and carries .slop-deco, so the clean theme hides it and the unslop
 * timeline knocks it off the page with everything else.
 *
 * Cutout artwork lives in src/assets/cutouts/tag-ew.svg and is applied as a CSS background
 * (see styles/collage.css), so no <img> elements are added to the document.
 */
import { esc } from './dom';

export type Cutout = 'tag-ew';

const deco = (cls: string, inner = '', tag = 'span') => `<${tag} class="${cls} slop-deco" aria-hidden="true">${inner}</${tag}>`;

/** Hand-drawn, slightly wonky arrows. They point right by default; rotate them in CSS. */
export const arrows = {
  curve: `<svg class="arrow" viewBox="0 0 120 60" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 44C30 8 70 4 108 26"/><path d="M90 12l18 14-22 8"/></svg>`,
  zig: `<svg class="arrow" viewBox="0 0 120 60" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 30l18-12 14 20 18-22 16 20 18-14 24 8"/><path d="M98 22l14 12-18 8"/></svg>`,
  loop: `<svg class="arrow" viewBox="0 0 120 70" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 50c20 4 40-6 40-22 0-14-20-14-18 2 2 18 40 28 80 10"/><path d="M92 26l16 14-20 6"/></svg>`,
};

export type Arrow = keyof typeof arrows;

/** A photocopied object with a paper cutout border. */
export function cutout(name: Cutout, mod = ''): string {
  return deco(`cut cut--${name} ${mod}`.trim());
}

/** A printed sticker / label with short text. */
export function sticker(text: string, mod = ''): string {
  return deco(`stk ${mod}`.trim(), `<span class="stk__text">${esc(text)}</span>`);
}

/** A handwritten marker annotation, optionally with an arrow after the text. */
export function note(text: string, mod = '', arrow?: Arrow): string {
  return deco(`note ${mod}`.trim(), `<span class="note__text">${esc(text)}</span>${arrow ? arrows[arrow] : ''}`);
}

/** "Take one" tear-off tabs from the bottom of a lost-cat style street flyer. */
export function tearTabs(text: string, count: number, missing: number[], mod = ''): string {
  const tabs = Array.from({ length: count }, (_, i) =>
    missing.includes(i) ? '<span class="tabs__tab tabs__tab--gone"></span>' : `<span class="tabs__tab">${esc(text)}</span>`,
  ).join('');
  return deco(`tabs ${mod}`.trim(), tabs);
}
