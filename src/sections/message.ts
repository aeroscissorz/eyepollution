import { gsap } from 'gsap';
import { copy } from '../content/copy';
import { img } from '../lib/assets';
import { arrows, note, sticker } from '../lib/collage';
import { esc, fromHtml, richText } from '../lib/dom';
import { play } from '../lib/sound';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const m = copy.message;

/** "My eyes hurt" -> "My eyes" + accented "hurt". */
export function accentLast(title: string): string {
  const i = title.lastIndexOf(' ');
  if (i < 0) return `<span class="display--accent">${esc(title)}</span>`;
  return `${esc(title.slice(0, i))} <span class="display--accent">${esc(title.slice(i + 1))}</span>`;
}

export function renderMessage(): HTMLElement {
  const [lead, ...rest] = m.paragraphs;
  const closing = rest.pop()!;
  return fromHtml(`
    <section class="section message paper" id="message" aria-labelledby="message-title">
      <div class="message__bg slop-deco" aria-hidden="true"><span class="message__flare"></span></div>
      ${img('illustrations/guitar-fire', { cls: 'message__guitar slop-deco', width: 428, height: 768 })}
      ${sticker('Font count: 11', 'stk--burst message__fonts')}
      <header class="section-head">
        <p class="label section-head__kicker">${esc(m.kicker)}</p>
        <h2 class="display section-head__title" id="message-title">
          ${img('illustrations/wordmark-my-eyes-hurt', { cls: 'wordmark wordmark--section', width: 1500, height: 911 })}
          <span class="wordmark-text">${accentLast(m.title)}</span>
        </h2>
        ${sticker('(every single day)', 'stk--burst stk--red message__note-head')}
      </header>

      <div class="message__layout">
        <div class="message__body">
          <p class="message__p message__p--lead">${richText(lead, true)}</p>
          <button type="button" class="slop-btn message__toggle" aria-expanded="false" aria-controls="rant-more rant-symptoms rant-letters">
            <span class="message__toggle-text">${esc(m.more)}</span> <span aria-hidden="true">+</span>
          </button>
          <div class="message__more" id="rant-more" hidden>
          <div class="message__columns">
            ${rest.map((p) => `<p class="message__p">${richText(p, true)}</p>`).join('')}
          </div>
          <p class="message__p message__p--closing">${richText(closing, true)}</p>
          </div>
          <div class="message__found slop-deco" aria-hidden="true">
            <span class="stk stk--burst message__found-stk"><span class="stk__text">Found: bus stop, 08:12</span></span>
            <span class="note message__note-found">${arrows.curve}<span class="note__text">peeled off. 3 more underneath.</span></span>
          </div>
        </div>

        <aside class="message__aside">
          <blockquote class="pullquote">
            <span class="pullquote__mark slop-deco" aria-hidden="true">“</span>
            <p>${esc(m.pullQuote)}</p>
          </blockquote>
          <div class="panel panel--ink message__symptoms message__more" id="rant-symptoms" hidden>
            <h3 class="label">${esc(m.symptomsTitle)}</h3>
            <ul class="emoji-list">
              ${m.symptoms.map((s) => `<li>${esc(s)}</li>`).join('')}
            </ul>
          </div>
          <div class="message__evidence slop-deco" aria-hidden="true">
            ${img('illustrations/printer-fire', { cls: 'message__printer', width: 698, height: 768 })}
            <span class="stk stk--burst stk--red message__exhibit"><span class="stk__text">Exhibit A: the crime scene</span></span>
            <span class="note message__note-copier"><span class="note__text">500 copies. nobody proofread.</span>${arrows.zig}</span>
          </div>
        </aside>
      </div>

      <div class="letters message__more" id="rant-letters" hidden>
        ${note('*all 100% real. probably.', 'letters__note')}
        <h3 class="label letters__title">${esc(m.testimonialsTitle)}</h3>
        <div class="testimonials">
          ${m.testimonials
            .map(
              (t, i) => `<figure class="testimonial testimonial--${i % 4}">
                <blockquote class="testimonial__quote">“${esc(t.quote)}”</blockquote>
                <figcaption class="testimonial__name">— ${esc(t.name)}</figcaption>
              </figure>`,
            )
            .join('')}
        </div>
      </div>
    </section>
  `);
}

/** "Read the full rant" toggle. Works in both themes and without animation. */
export function mountMessage(section: HTMLElement): void {
  const btn = section.querySelector<HTMLButtonElement>('.message__toggle');
  const label = btn?.querySelector('.message__toggle-text');
  const sign = btn?.querySelector('[aria-hidden]');
  const parts = [...section.querySelectorAll<HTMLElement>('.message__more')];
  btn?.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    parts.forEach((p) => (p.hidden = !open));
    if (label) label.textContent = open ? m.less : m.more;
    if (sign) sign.textContent = open ? '−' : '+';
    play(open ? 'ding' : 'pop');
    // Closing a long rant from far down would leave the reader lost: jump back to its top.
    if (!open && section.getBoundingClientRect().top < 0) section.scrollIntoView?.({ block: 'start' });
    ScrollTrigger.refresh();
  });
}

export function animateMessage(section: HTMLElement): void {
  const q = gsap.utils.selector(section);

  gsap.from(q('.section-head > *'), {
    opacity: 0,
    y: 40,
    stagger: 0.1,
    duration: 0.7,
    ease: 'power4.out',
    scrollTrigger: { trigger: section, start: 'top 75%' },
  });
  gsap.from(q('.wordmark--section'), {
    opacity: 0,
    scale: 1.5,
    rotation: -5,
    duration: 0.6,
    ease: 'back.out(1.6)',
    scrollTrigger: { trigger: section, start: 'top 70%' },
  });

  q('.message__p').forEach((p) => {
    gsap.fromTo(
      p.querySelectorAll('.w'),
      { opacity: 0.18 },
      {
        opacity: 1,
        stagger: 0.05,
        ease: 'none',
        scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 60%', scrub: true },
      },
    );
  });

  gsap.from(q('.pullquote, .message__symptoms'), {
    opacity: 0,
    x: 60,
    rotation: 4,
    stagger: 0.15,
    duration: 0.8,
    ease: 'power4.out',
    scrollTrigger: { trigger: q('.message__aside')[0], start: 'top 80%' },
  });

  gsap.from(q('.testimonial'), {
    opacity: 0,
    y: 50,
    rotation: () => gsap.utils.random(-8, 8),
    stagger: 0.1,
    duration: 0.7,
    ease: 'back.out(1.6)',
    scrollTrigger: { trigger: q('.testimonials')[0], start: 'top 85%' },
  });

  gsap.to(q('.message__guitar, .message__printer'), {
    yPercent: (i) => (i % 2 ? -18 : 12),
    ease: 'none',
    scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
  });
}
