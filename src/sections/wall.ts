import { gsap } from 'gsap';
import { copy } from '../content/copy';
import { shame, type ShameEntry } from '../data/shame';
import { cutout, note, sticker } from '../lib/collage';
import { asset } from '../lib/assets';
import { esc, fromHtml } from '../lib/dom';
import { marks } from '../lib/marks';
import { play } from '../lib/sound';

const w = copy.wall;

/** Number of placeholder looks defined in slop.css (.flyer--v0 … .flyer--v7). */
export const FLYER_VARIANTS = 8;

const PLACEHOLDER_ICONS = ['🔥', '✨', '🎉', '🍹', '🎸', '🚀', '💀', '🌴', '🎤', '⭐'];

function exhibitTag(index: number): string {
  return `<span class="exhibit-tag">${esc(w.exhibitLabel)} ${String(index + 1).padStart(2, '0')}</span>`;
}

export function renderShameCard(entry: ShameEntry, index: number): string {
  const tilt = ((index * 37) % 7) - 3; // deterministic, between -3 and 3 degrees
  const tape = `<span class="tape-piece tape-piece--${index % 3} slop-deco" aria-hidden="true"></span><span class="pin pin--${index % 2} slop-deco" aria-hidden="true"></span>`;
  if (entry.src) {
    return `<figure class="shame-card shame-card--image" style="--tilt:${tilt}deg">
      ${tape}
      <img src="${esc(entry.src)}" alt="${esc(entry.title)}" loading="lazy" decoding="async" />
      <figcaption class="shame-card__caption">${exhibitTag(index)}${esc(entry.caption)}</figcaption>
    </figure>`;
  }

  const v = index % FLYER_VARIANTS;
  // Only plain file names reach the style attribute, so a bad manifest entry cannot inject CSS.
  const art = entry.art && /^[a-z0-9-]+$/.test(entry.art) ? entry.art : '';
  const artCls = art ? ' flyer--art' : '';
  const artVar = art ? `;--art:url('${asset(`illustrations/flyers/${art}`)}')` : '';
  const icons = [0, 1, 2].map((k) => PLACEHOLDER_ICONS[(index + k * 3) % PLACEHOLDER_ICONS.length]);
  return `<figure class="shame-card shame-card--placeholder" style="--tilt:${tilt}deg${artVar}">
    ${tape}
    <div class="flyer flyer--v${v}${artCls}" role="img" aria-label="${esc(`Placeholder flyer: ${entry.title}`)}">
      <span class="lens-flare flyer__flare slop-deco" aria-hidden="true"></span>
      ${entry.kicker ? `<span class="flyer__kicker" aria-hidden="true">${esc(entry.kicker)}</span>` : ''}
      <span class="flyer__title" aria-hidden="true">${esc(entry.title)}</span>
      ${entry.badge ? `<span class="starburst flyer__badge" aria-hidden="true">${esc(entry.badge)}</span>` : ''}
      <span class="flyer__icons slop-deco" aria-hidden="true">${icons.join(' ')}</span>
      <span class="flyer__fine slop-deco" aria-hidden="true">Terms apply. Glow not included. 18+ only. Call now. Limited time. While supplies last.</span>
      <span class="flyer__bar" aria-hidden="true">📍 123 Main St • 📞 555-0123</span>
    </div>
    <figcaption class="shame-card__caption">${exhibitTag(index)}${esc(entry.caption)}</figcaption>
  </figure>`;
}

export function renderWall(entries: ShameEntry[] = shame): HTMLElement {
  return fromHtml(`
    <section class="section wall" id="wall" aria-labelledby="wall-title">
      ${cutout('tag-ew', 'wall__tag')}
      ${note('all found within 1 km of my flat', 'wall__note', 'loop')}
      ${sticker('Do not print', 'stk--round wall__stk wall__stk--1')}
      ${sticker('AI made this', 'stk--blue wall__stk wall__stk--2')}
      ${sticker('Vote: worst', 'stk--chalk wall__stk wall__stk--3')}
      ${sticker('Seen on 3 lamp posts', 'stk--round stk--blue wall__stk wall__stk--4')}
      <header class="section-head section-head--split">
        <div>
          <p class="label section-head__kicker">${esc(w.kicker)}</p>
          <h2 class="display section-head__title" id="wall-title">
            <span class="wordmark wordmark--section wordmark--wall" aria-hidden="true"></span>
            <span class="wordmark-text">${esc(w.title)} <span class="display--accent">${esc(w.titleAccent)}</span></span>
          </h2>
        </div>
        <p class="section-head__note">
          <span class="section-head__star slop-deco" aria-hidden="true">${marks.star}</span>
          ${esc(w.subtitle)}
        </p>
      </header>
      <div class="wall__carousel">
        <button type="button" class="wall__nav wall__nav--prev" aria-label="${esc(w.prev)}" aria-controls="wall-track" disabled><span aria-hidden="true">‹</span></button>
        <div class="wall__grid" id="wall-track" role="region" aria-label="${esc(w.carouselLabel)}" tabindex="0">
          ${entries.map(renderShameCard).join('')}
        </div>
        <button type="button" class="wall__nav wall__nav--next" aria-label="${esc(w.next)}" aria-controls="wall-track"><span aria-hidden="true">›</span></button>
      </div>
    </section>
  `);
}

/** Arrow buttons for the flyer carousel. The track also scrolls by swipe, wheel and arrow keys. */
export function mountWall(section: HTMLElement): void {
  const track = section.querySelector<HTMLElement>('.wall__grid');
  const prev = section.querySelector<HTMLButtonElement>('.wall__nav--prev');
  const next = section.querySelector<HTMLButtonElement>('.wall__nav--next');
  if (!track || !prev || !next) return;
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = max <= 2 || track.scrollLeft >= max - 2;
  };
  const step = (dir: 1 | -1) => {
    const card = track.querySelector<HTMLElement>('.shame-card');
    const by = Math.max(card?.offsetWidth ?? 0, track.clientWidth * 0.8);
    const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: dir * by, behavior: smooth ? 'smooth' : 'auto' });
    play('pop');
  };
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  requestAnimationFrame(update);
}

export function animateWall(section: HTMLElement): void {
  const q = gsap.utils.selector(section);
  const cards = q('.shame-card');

  gsap.from(q('.section-head__title, .section-head__kicker, .section-head__note'), {
    opacity: 0,
    y: 40,
    stagger: 0.1,
    duration: 0.7,
    ease: 'power4.out',
    scrollTrigger: { trigger: section, start: 'top 75%' },
  });

  cards.forEach((card, i) => {
    gsap.from(card, {
      opacity: 0,
      y: 70,
      rotation: i % 2 ? 6 : -6,
      duration: 0.7,
      delay: Math.min(i, 6) * 0.06,
      ease: 'power3.out',
      scrollTrigger: { trigger: section.querySelector('.wall__grid'), start: 'top 90%' },
    });
  });

}
