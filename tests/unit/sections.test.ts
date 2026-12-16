import { describe, expect, it } from 'vitest';
import { copy } from '../../src/content/copy';
import type { ShameEntry } from '../../src/data/shame';
import { plainText } from '../../src/lib/dom';
import { renderHero } from '../../src/sections/hero';
import { mountMessage, renderMessage } from '../../src/sections/message';
import { mountWall, renderWall } from '../../src/sections/wall';

const norm = (s: string | null) => (s ?? '').replace(/\s+/g, ' ').trim();

describe('Hero', () => {
  it('renders the title and CTA from copy', () => {
    const hero = renderHero();
    expect(norm(hero.querySelector('h1')!.textContent)).toBe(`${copy.hero.titleTop} ${copy.hero.titleBottom}`);
    const cta = hero.querySelector<HTMLAnchorElement>('.hero__cta')!;
    expect(cta.textContent).toContain(copy.hero.cta);
    expect(cta.getAttribute('href')).toBe('#message');
    copy.hero.stickers.forEach((b) => expect(hero.textContent).toContain(b));
    copy.hero.facts.forEach((f) => expect(hero.textContent).toContain(f.value));
    const contents = [...hero.querySelectorAll<HTMLAnchorElement>('.contents a')].map((a) => a.getAttribute('href'));
    expect(contents).toEqual(['#message', '#wall', '#petition']);
  });
});

describe('Message', () => {
  it('renders every paragraph from copy', () => {
    const section = renderMessage();
    const rendered = [...section.querySelectorAll('.message__p')].map((p) => norm(p.textContent));
    expect(rendered).toEqual(copy.message.paragraphs.map((p) => norm(plainText(p))));
  });

  it('turns *markers* into highlights and splits words for the scroll reveal', () => {
    const section = renderMessage();
    expect(section.querySelectorAll('.message__p mark.hl').length).toBeGreaterThan(0);
    expect(section.querySelectorAll('.message__p .w').length).toBeGreaterThan(50);
    section.querySelectorAll('.message__p').forEach((p) => expect(p.textContent).not.toContain('*'));
  });

  it('renders every testimonial', () => {
    expect(renderMessage().querySelectorAll('.testimonial')).toHaveLength(copy.message.testimonials.length);
  });
});

describe('Wall of Shame', () => {
  it('renders image cards for entries with src and placeholders for the rest', () => {
    const entries: ShameEntry[] = [
      { title: 'Real one', caption: 'A photo', src: '/shame/real.webp' },
      { title: 'Fake one', caption: 'CSS flyer' },
      { title: 'Another', caption: 'CSS flyer 2', kicker: 'Tonight', badge: '$20' },
    ];
    const wall = renderWall(entries);
    const cards = wall.querySelectorAll('.shame-card');
    expect(cards).toHaveLength(3);

    const img = wall.querySelector<HTMLImageElement>('.shame-card--image img')!;
    expect(img.getAttribute('src')).toBe('/shame/real.webp');
    expect(img.alt).toBe('Real one');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('decoding')).toBe('async');

    const placeholders = wall.querySelectorAll('.shame-card--placeholder .flyer');
    expect(placeholders).toHaveLength(2);
    expect(placeholders[0].className).not.toBe(placeholders[1].className);
    expect(placeholders[1].querySelector('.flyer__badge')!.textContent).toBe('$20');
  });

  it('escapes manifest text', () => {
    const wall = renderWall([{ title: '<img src=x onerror=alert(1)>', caption: '"quoted"' }]);
    expect(wall.querySelector('img')).toBeNull();
    expect(wall.textContent).toContain('<img src=x onerror=alert(1)>');
  });

  it('adds generated flyer art only for plain file names', () => {
    const wall = renderWall([
      { title: 'Art', caption: 'a', art: 'flyer-01' },
      { title: 'Bad', caption: 'b', art: "x');background:url(evil" },
    ]);
    const [good, bad] = wall.querySelectorAll<HTMLElement>('.shame-card');
    expect(good.style.getPropertyValue('--art')).toContain('illustrations/flyers/flyer-01.webp');
    expect(good.querySelector('.flyer--art')).not.toBeNull();
    expect(bad.getAttribute('style')).not.toContain('evil');
    expect(bad.querySelector('.flyer--art')).toBeNull();
    expect(wall.querySelector('img')).toBeNull();
  });
});

describe('Rant toggle', () => {
  it('starts short and expands the rest of the rant', () => {
    const section = renderMessage();
    document.body.append(section);
    mountMessage(section);
    const btn = section.querySelector<HTMLButtonElement>('.message__toggle')!;
    const parts = [...section.querySelectorAll<HTMLElement>('.message__more')];
    expect(parts.length).toBe(3);
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    parts.forEach((p) => expect(p.hidden).toBe(true));
    btn.getAttribute('aria-controls')!.split(' ').forEach((id) => expect(section.querySelector('#' + id)).not.toBeNull());

    btn.click();
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    parts.forEach((p) => expect(p.hidden).toBe(false));
    expect(btn.textContent).toContain(copy.message.less);

    btn.click();
    parts.forEach((p) => expect(p.hidden).toBe(true));
    expect(btn.textContent).toContain(copy.message.more);
    section.remove();
  });
});

describe('Wall carousel', () => {
  it('has labelled previous/next buttons that control the track', () => {
    const wall = renderWall();
    document.body.append(wall);
    mountWall(wall);
    const track = wall.querySelector('.wall__grid')!;
    expect(track.getAttribute('role')).toBe('region');
    expect(track.getAttribute('tabindex')).toBe('0');
    for (const cls of ['prev', 'next']) {
      const btn = wall.querySelector<HTMLButtonElement>(`.wall__nav--${cls}`)!;
      expect(btn.getAttribute('aria-label')).toBeTruthy();
      expect(btn.getAttribute('aria-controls')).toBe(track.id);
    }
    expect(wall.querySelector('img')).toBeNull();
    wall.remove();
  });
});

