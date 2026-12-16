import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { copy } from '../content/copy';
import { esc } from '../lib/dom';

/** Seconds from the click to the thank-you being fully visible. */
export const UNSLOP_DURATION = 10;
export const REDUCED_UNSLOP_DURATION = 1;

const CLEAN_THEME_COLOR = '#fafaf7';
const CHAOS_VARS = ['--k', '--glow', '--outline'] as const;

export interface UnslopOptions {
  reducedMotion: boolean;
  /** Runs at the moment the theme flips (behind the wipe). Used to tear down slop-only animations. */
  onSwap?: () => void;
  onComplete?: () => void;
}

export function applyCleanTheme(root: HTMLElement = document.documentElement): void {
  root.dataset.theme = 'clean';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', CLEAN_THEME_COLOR);
}

function overlay(className: string, html = ''): HTMLElement {
  let el = document.querySelector<HTMLElement>(`.${className}`);
  if (!el) {
    el = document.createElement('div');
    el.className = className;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = html;
    document.body.append(el);
  }
  return el;
}

function thanksEl(): HTMLElement | null {
  return document.querySelector<HTMLElement>('.thanks');
}

function swap(opts: UnslopOptions, veil: HTMLElement): void {
  const root = document.documentElement;
  opts.onSwap?.();
  applyCleanTheme(root);
  CHAOS_VARS.forEach((v) => root.style.removeProperty(v));
  gsap.set(veil, { autoAlpha: 0 });
  gsap.set('.slop-deco', { clearProps: 'all' });
  document.getElementById('petition')?.scrollIntoView?.({ behavior: 'instant' as ScrollBehavior, block: 'start' });
  ScrollTrigger.refresh();
}

function showThanks(): void {
  const t = thanksEl();
  if (!t) return;
  t.hidden = false;
}

function finishThanks(): void {
  const t = thanksEl();
  if (!t) return;
  t.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  t.focus({ preventScroll: true });
}

/** The full 10-second "unsloppify" sequence. */
export function buildUnslopTimeline(opts: UnslopOptions): gsap.core.Timeline {
  const root = document.documentElement;
  const veil = overlay('unslop-veil');
  const wipe = overlay('unslop-wipe', `<span class="unslop-wipe__text">${esc(copy.wipe)}</span>`);
  const decos = gsap.utils.toArray<HTMLElement>('.slop-deco');
  const thanks = thanksEl();

  const tl = gsap.timeline({ paused: true, onComplete: opts.onComplete });

  tl.set(root, { '--k': 1, '--glow': 1, '--outline': 1 }, 0)
    .set(veil, { '--sat': 1, autoAlpha: 1 }, 0)
    // 0.2s → 4.0s: badges, flares, sparkles and fine print fall off the page.
    .to(
      decos,
      {
        autoAlpha: 0,
        scale: 0.2,
        rotation: () => gsap.utils.random(-90, 90),
        y: () => gsap.utils.random(40, 160),
        duration: 0.6,
        ease: 'power2.in',
        stagger: { amount: decos.length ? 3.2 : 0, from: 'random' },
      },
      0.2,
    )
    // 0.5s → 4.0s: the glow dies down.
    .to(root, { '--glow': 0, duration: 3.5, ease: 'power1.inOut' }, 0.5)
    // 1.5s → 4.5s: everything straightens up and stops wobbling.
    .to(root, { '--k': 0, duration: 3, ease: 'power2.inOut' }, 1.5)
    // 2.5s → 5.0s: the triple outlines thin out.
    .to(root, { '--outline': 0, duration: 2.5, ease: 'power1.inOut' }, 2.5)
    // 2.0s → 5.5s: colors drain.
    .to(veil, { '--sat': 0.1, duration: 3.5, ease: 'none' }, 2)
    // 5.6s → 6.2s: a clean sheet wipes across the screen.
    .fromTo(wipe, { autoAlpha: 1, scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.6, ease: 'power3.inOut' }, 5.6)
    // 6.2s: behind the wipe, fonts and theme switch in one go.
    .call(() => swap(opts, veil), undefined, 6.2)
    // 6.6s → 7.3s: the wipe leaves, revealing the clean page.
    .to(wipe, { scaleX: 0, transformOrigin: '100% 50%', duration: 0.7, ease: 'power3.inOut' }, 6.6)
    .set(wipe, { autoAlpha: 0 }, 7.3)
    // 9.2s: thank-you appears and settles at exactly 10s.
    .call(showThanks, undefined, 9.2);

  if (thanks) {
    tl.fromTo(thanks, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out', immediateRender: false }, 9.2);
  }
  tl.call(finishThanks, undefined, UNSLOP_DURATION);
  return tl;
}

/** One-second fade for people who asked for less motion. */
export function buildReducedUnslopTimeline(opts: UnslopOptions): gsap.core.Timeline {
  const veil = overlay('unslop-veil');
  const wipe = overlay('unslop-wipe', `<span class="unslop-wipe__text">${esc(copy.wipe)}</span>`);
  const thanks = thanksEl();
  const tl = gsap.timeline({ paused: true, onComplete: opts.onComplete });
  tl.set(veil, { autoAlpha: 0 }, 0)
    .fromTo(wipe, { autoAlpha: 0, scaleX: 1 }, { autoAlpha: 1, duration: 0.4, ease: 'none' }, 0)
    .call(() => swap(opts, veil), undefined, 0.4)
    .to(wipe, { autoAlpha: 0, duration: 0.4, ease: 'none' }, 0.5)
    .call(showThanks, undefined, 0.8);
  if (thanks) tl.fromTo(thanks, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: false }, 0.8);
  tl.call(finishThanks, undefined, REDUCED_UNSLOP_DURATION);
  return tl;
}

/** Plays the right unslop sequence. Resolves when the thank-you is on screen. */
export function runUnslop(opts: UnslopOptions): Promise<void> {
  return new Promise((resolve) => {
    const build = opts.reducedMotion ? buildReducedUnslopTimeline : buildUnslopTimeline;
    const tl = build({
      ...opts,
      onComplete: () => {
        opts.onComplete?.();
        resolve();
      },
    });
    tl.play(0);
  });
}
