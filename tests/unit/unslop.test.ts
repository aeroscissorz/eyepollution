import { describe, expect, it, vi } from 'vitest';
import { SIGNED_KEY } from '../../src/petition/identity';
import {
  buildReducedUnslopTimeline,
  buildUnslopTimeline,
  REDUCED_UNSLOP_DURATION,
  UNSLOP_DURATION,
} from '../../src/unslop/timeline';
import { media } from './setup';

function fixture() {
  document.body.innerHTML = `
    <main id="app">
      <section id="petition">
        <span class="slop-deco">a</span><span class="slop-deco">b</span>
        <div class="thanks" hidden tabindex="-1">Thank you.</div>
      </section>
    </main>`;
  return document.querySelector<HTMLElement>('.thanks')!;
}

describe('unslop timeline', () => {
  it('lasts exactly 10 seconds', () => {
    fixture();
    expect(UNSLOP_DURATION).toBe(10);
    expect(buildUnslopTimeline({ reducedMotion: false }).duration()).toBeCloseTo(10, 5);
  });

  it('ends on the clean theme with the thank-you visible', () => {
    const thanks = fixture();
    const onSwap = vi.fn();
    const tl = buildUnslopTimeline({ reducedMotion: false, onSwap });

    tl.progress(0.5);
    expect(document.documentElement.dataset.theme).toBe('slop');
    expect(thanks.hidden).toBe(true);

    tl.progress(1);
    expect(onSwap).toHaveBeenCalledTimes(1);
    expect(document.documentElement.dataset.theme).toBe('clean');
    expect(document.querySelector('meta[name="theme-color"]')!.getAttribute('content')).toBe('#fafaf7');
    expect(thanks.hidden).toBe(false);
    expect(getComputedStyle(thanks).opacity).toBe('1');
    expect(document.documentElement.style.getPropertyValue('--k')).toBe('');
  });

  it('swaps the theme at about 6 seconds, behind the wipe', () => {
    fixture();
    const tl = buildUnslopTimeline({ reducedMotion: false });
    tl.seek(6.1, false);
    expect(document.documentElement.dataset.theme).toBe('slop');
    tl.seek(6.3, false);
    expect(document.documentElement.dataset.theme).toBe('clean');
  });

  it('has a 1-second reduced-motion version', () => {
    const thanks = fixture();
    const tl = buildReducedUnslopTimeline({ reducedMotion: true });
    expect(tl.duration()).toBeCloseTo(REDUCED_UNSLOP_DURATION, 5);
    tl.progress(1);
    expect(document.documentElement.dataset.theme).toBe('clean');
    expect(thanks.hidden).toBe(false);
  });
});

describe('app wiring', () => {
  it('mounts every section without errors (smoke test)', async () => {
    const { mount } = await import('../../src/main');
    mount(document.getElementById('app')!, { loadApi: async () => null, defer: (fn) => fn() });
    ['top', 'message', 'wall', 'petition'].forEach((id) => expect(document.getElementById(id)).not.toBeNull());
    expect(document.querySelector('footer')).not.toBeNull();
    expect(document.querySelector('.petition__btn')).not.toBeNull();
    expect(document.documentElement.dataset.theme).toBe('slop');
  });

  it('renders the top bar with one link per section', async () => {
    const { mount } = await import('../../src/main');
    mount(document.getElementById('app')!, { loadApi: async () => null, defer: (fn) => fn() });
    const links = [...document.querySelectorAll<HTMLAnchorElement>('.topbar__link')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['#message', '#wall', '#petition']);
    links.forEach((a) => expect(document.querySelector(a.getAttribute('href')!)).not.toBeNull());
    expect(document.querySelector('.topbar')!.nextElementSibling!.id).toBe('app');
  });

  it('with the unslop on, loads clean without the button when the browser already signed', async () => {
    localStorage.setItem(SIGNED_KEY, '1');
    const { mount } = await import('../../src/main');
    mount(document.getElementById('app')!, { loadApi: async () => null, defer: (fn) => fn(), unslop: true });
    expect(document.documentElement.dataset.theme).toBe('clean');
    expect(document.querySelector('.petition__btn')).toBeNull();
    expect(document.querySelector('.petition__signed')).not.toBeNull();
    expect(document.querySelector<HTMLElement>('.thanks')!.hidden).toBe(false);
  });

  // Checks the build default, so it only applies when the run doesn't force the flag on.
  it.skipIf(import.meta.env.VITE_FEATURE_UNSLOP === 'true')('with the unslop off (the default), a signed browser stays on the slop theme', async () => {
    localStorage.setItem(SIGNED_KEY, '1');
    const { mount } = await import('../../src/main');
    mount(document.getElementById('app')!, { loadApi: async () => null, defer: (fn) => fn() });
    expect(document.documentElement.dataset.theme).toBe('slop');
    expect(document.querySelector('.petition__btn')).toBeNull();
    expect(document.querySelector('.petition__signed')).not.toBeNull();
    expect(document.querySelector<HTMLElement>('.thanks')!.hidden).toBe(true);
  });

  it('with the unslop off, signing counts but does not unslop', async () => {
    const sign = vi.fn(async () => ({ status: 'ok' as const, count: 6 }));
    const { mount } = await import('../../src/main');
    const app = mount(document.getElementById('app')!, {
      loadApi: async () => ({ fetchCount: async () => 5, subscribe: () => () => {}, sign }),
      fingerprint: async () => 'b'.repeat(64),
      defer: (fn) => fn(),
      unslop: false,
    });
    await app.petition.ready;
    document.querySelector<HTMLButtonElement>('.petition__btn')!.click();
    await vi.waitFor(() => expect(document.querySelector('.petition__signed')).not.toBeNull());
    expect(sign).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(SIGNED_KEY)).toBe('1');
    expect(app.unslopDone).toBeNull();
    expect(document.documentElement.dataset.theme).toBe('slop');
    expect(document.querySelector<HTMLElement>('.thanks')!.hidden).toBe(true);
  });

  it('uses the reduced-motion path when matchMedia reports it', async () => {
    media.reducedMotion = true;
    const { mount } = await import('../../src/main');
    const app = mount(document.getElementById('app')!, {
      loadApi: async () => ({
        fetchCount: async () => 5,
        subscribe: () => () => {},
        sign: async () => ({ status: 'ok', count: 6 }),
      }),
      fingerprint: async () => 'b'.repeat(64),
      defer: (fn) => fn(),
      unslop: true,
    });
    await app.petition.ready;
    const started = performance.now();
    document.querySelector<HTMLButtonElement>('.petition__btn')!.click();
    await vi.waitFor(() => expect(app.unslopDone).not.toBeNull());
    await app.unslopDone;
    const elapsed = performance.now() - started;

    expect(elapsed).toBeLessThan(3000); // 1s fade, not the 10s sequence
    expect(document.documentElement.dataset.theme).toBe('clean');
    expect(document.querySelector<HTMLElement>('.thanks')!.hidden).toBe(false);
  });
});
