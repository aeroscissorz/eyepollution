import { copy } from '../content/copy';
import { img } from '../lib/assets';
import { esc, fromHtml } from '../lib/dom';
import { isSoundOn, play, setSound } from '../lib/sound';

const n = copy.nav;

export function renderNav(): HTMLElement {
  return fromHtml(`
    <header class="topbar">
      <nav class="topbar__inner" aria-label="Sections">
        <a class="topbar__brand" href="#top">
          ${img('illustrations/wordmark-eye-pollution', { cls: 'wordmark wordmark--nav', width: 1400, height: 917, eager: true })}
          <span class="topbar__logo">${esc(n.brand)}</span>
          <span class="topbar__issue">${esc(n.issue)}</span>
        </a>
        <ol class="topbar__links">
          ${n.links
            .map(
              (l, i) => `<li><a class="topbar__link" href="${esc(l.href)}">
                <span class="topbar__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
                <span class="topbar__label">${esc(l.label)}</span>
              </a></li>`,
            )
            .join('')}
        </ol>
        <button type="button" class="topbar__sound" aria-pressed="${isSoundOn()}">
          <span class="topbar__sound-icon" aria-hidden="true"></span><span class="topbar__sound-text">${esc(n.sound)}</span>
        </button>
      </nav>
    </header>
  `);
}

/**
 * Highlights the link of the section currently in view.
 * Works in both themes; does nothing where IntersectionObserver is missing.
 */
export function mountNav(nav: HTMLElement): () => void {
  const sound = nav.querySelector<HTMLButtonElement>('.topbar__sound');
  sound?.addEventListener('click', () => {
    const on = sound.getAttribute('aria-pressed') !== 'true';
    setSound(on);
    sound.setAttribute('aria-pressed', String(on));
    if (on) play('ding');
  });

  const links = [...nav.querySelectorAll<HTMLAnchorElement>('.topbar__link')];
  const targets = links
    .map((a) => document.querySelector<HTMLElement>(a.getAttribute('href')!))
    .filter((el): el is HTMLElement => !!el);

  const setActive = (id: string | null) => {
    links.forEach((a) => {
      const active = a.getAttribute('href') === `#${id}`;
      a.classList.toggle('is-active', active);
      if (active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };

  if (typeof IntersectionObserver === 'undefined' || targets.length === 0) return () => {};

  // Only a thin band across the middle of the viewport counts, so one section is "current" at a time.
  const inBand = new Set<string>();
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => (e.isIntersecting ? inBand.add(e.target.id) : inBand.delete(e.target.id)));
      const current = targets.find((t) => inBand.has(t.id));
      setActive(current ? current.id : null);
    },
    { rootMargin: '-45% 0px -54% 0px', threshold: 0 },
  );
  targets.forEach((t) => io.observe(t));
  return () => io.disconnect();
}
