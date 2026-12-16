import { afterEach, beforeEach } from 'vitest';
import { _resetMemoryStore } from '../../src/petition/identity';

/** Tests can flip this to simulate prefers-reduced-motion. */
export const media = { reducedMotion: false };

beforeEach(() => {
  media.reducedMotion = false;
  window.scrollTo = (() => {}) as typeof window.scrollTo;
  window.matchMedia = ((query: string) => {
    const matches = query.includes('prefers-reduced-motion') ? media.reducedMotion : /min-width/.test(query);
    return {
      matches,
      media: query,
      onchange: null,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent: () => false,
    } as MediaQueryList;
  }) as typeof window.matchMedia;
  localStorage.clear();
  _resetMemoryStore();
  document.documentElement.removeAttribute('style');
  document.documentElement.dataset.theme = 'slop';
  document.head.innerHTML = '<meta name="theme-color" content="#1a0640">';
  document.body.innerHTML = '<main id="app"></main>';
});

afterEach(() => {
  document.body.innerHTML = '';
});
