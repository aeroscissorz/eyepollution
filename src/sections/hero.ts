import { gsap } from 'gsap';
import { copy } from '../content/copy';
import { icon, img, type Icon } from '../lib/assets';
import { sticker } from '../lib/collage';
import { esc, fromHtml, richText } from '../lib/dom';

const h = copy.hero;
const WARN_ICONS: Icon[] = ['warning', 'disgusted', 'brain'];
const FACT_ICONS: Record<string, Icon> = { date: 'calendar', time: 'clock', location: 'pin', price: 'price-tag' };

/** "Your flyer looks like garbage." -> ["Your flyer looks like", "garbage."] */
function splitLast(text: string): [string, string] {
  const i = text.lastIndexOf(' ');
  return i < 0 ? ['', text] : [text.slice(0, i), text.slice(i + 1)];
}

function renderFact(f: { label: string; value: string }): string {
  const key = f.label.toLowerCase();
  const ic = FACT_ICONS[key] ? `<span class="fact__icon slop-deco" aria-hidden="true">${icon(FACT_ICONS[key])}</span>` : '';
  // The date keeps its split: month small, the impossible day huge.
  const value =
    key === 'date'
      ? (() => {
          const [month, day] = splitLast(f.value);
          return `<span class="fact__month">${esc(month)}</span> <span class="fact__day">${esc(day)}</span>`;
        })()
      : esc(f.value);
  return `<div class="facts__row fact fact--${esc(key)}"><dt>${ic}${esc(f.label)}</dt><dd>${value}</dd></div>`;
}

export function renderHero(): HTMLElement {
  const [subLead, subWord] = splitLast(h.subtitle);
  const price = h.facts.find((f) => f.label.toLowerCase() === 'price');
  const infoFacts = h.facts.filter((f) => f !== price);

  return fromHtml(`
    <section class="section hero" id="top" aria-labelledby="hero-title">
      <div class="hero__bg slop-deco" aria-hidden="true">
        <span class="hero__fx hero__fx--fireworks-l"></span>
        <span class="hero__fx hero__fx--fireworks-r"></span>
        <span class="hero__fx hero__fx--sparkles"></span>
        <span class="hero__flames"></span>
      </div>

      ${img('illustrations/mascot-eye', { cls: 'hero__mascot slop-deco', width: 750, height: 800 })}
      ${img('illustrations/printer-fire', { cls: 'hero__printer slop-deco', width: 698, height: 768 })}
      ${sticker('Caution: eye hazard', 'stk--burst hero__hazard')}
      ${sticker('yes, yours.', 'stk--burst stk--red hero__note-yours')}

      <div class="hero__grid">
        <header class="hero__head">
          <p class="label hero__kicker">${esc(h.kicker)}</p>
          <h1 class="hero__title" id="hero-title">
            ${img('illustrations/wordmark-eye-pollution', { cls: 'wordmark wordmark--title', width: 1400, height: 917, eager: true })}
            <span class="hero__line hero__line--top"><span class="display hero__title-top">${esc(h.titleTop)}</span></span>
            <span class="hero__line hero__line--bottom"><span class="display hero__title-bottom">${esc(h.titleBottom)}</span></span>
          </h1>
          <p class="tape hero__subtitle">
            <span class="hero__sub-lead">${esc(subLead)}</span>
            <span class="hero__sub-word">${img('illustrations/wordmark-garbage', { cls: 'wordmark wordmark--garbage', width: 1200, height: 622, eager: true })}<span class="wordmark-text">${esc(subWord)}</span></span>
          </p>
        </header>

        <ul class="warnings" aria-label="Symptoms">
          ${h.stickers
            .map(
              (s, i) => `<li class="warning warning--${i}">
                <span class="warning__icon" aria-hidden="true">${icon(WARN_ICONS[i % WARN_ICONS.length])}</span>
                <span class="warning__text">${esc(s)}</span>
              </li>`,
            )
            .join('')}
        </ul>

        <p class="hero__lead">${richText(h.lead)}</p>

        <dl class="facts" aria-label="Event details">
          ${infoFacts.map(renderFact).join('')}
          ${sticker('not a real date', 'stk--burst stk--red hero__note-date')}
        </dl>

        <div class="hero__actions">
          <p class="hero__annotation">${esc(h.annotation)}</p>
          <a class="slop-btn hero__cta" href="#message">${esc(h.cta)} <span aria-hidden="true">→</span></a>
        </div>

        ${
          price
            ? `<div class="hero__price">
                <dl class="facts facts--price">
                  ${renderFact(price)}
                </dl>
                ${img('illustrations/eye-drops', { cls: 'hero__drops slop-deco', width: 271, height: 512 })}
                ${sticker('non-refundable', 'stk--burst stk--red hero__note-price')}
              </div>`
            : ''
        }

        <nav class="contents" aria-label="${esc(h.contentsTitle)}">
          <p class="label contents__title">${esc(h.contentsTitle)} <span class="contents__star slop-deco" aria-hidden="true">${icon('eyeball')}</span></p>
          <ol>
            ${h.contents
              .map(
                (c, i) => `<li><a href="${esc(c.href)}"><span class="contents__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>${esc(c.label)}</a></li>`,
              )
              .join('')}
          </ol>
        </nav>

        ${sticker('100% prompt-made', 'stk--burst hero__made')}
        ${sticker('Seen it 40×', 'stk--burst hero__seen')}

        <p class="fine-print hero__fine">${esc(h.finePrint)}</p>
      </div>

      ${img('illustrations/crowd', { cls: 'hero__crowd slop-deco', width: 1536, height: 879 })}
    </section>
  `);
}

/** Flyer "slam" entrance plus light scroll parallax. Call inside a gsap.context. */
export function animateHero(section: HTMLElement): void {
  const q = gsap.utils.selector(section);
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

  tl.from(q('.hero__fx, .hero__flames'), { opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power2.out' })
    .from(q('.hero__kicker'), { opacity: 0, y: -30, rotation: -12, duration: 0.45, ease: 'back.out(2)' }, 0.1)
    .from(q('.wordmark--title'), { opacity: 0, scale: 1.6, rotation: -6, duration: 0.6, ease: 'back.out(1.6)' }, 0.15)
    .from(q('.hero__sub-lead'), { opacity: 0, x: -80, duration: 0.45 }, 0.5)
    .from(q('.hero__sub-word'), { opacity: 0, scale: 1.8, rotation: 8, duration: 0.55, ease: 'back.out(1.8)' }, 0.6)
    .from(q('.hero__lead, .hero__actions, .hero__price, .contents'), { opacity: 0, y: 24, duration: 0.5, stagger: 0.07 }, 0.85)
    .from(q('.warning'), { opacity: 0, x: -50, rotation: () => gsap.utils.random(-10, 10), duration: 0.5, stagger: 0.08, ease: 'back.out(2)' }, 0.9)
    .from(q('.facts .fact'), { opacity: 0, x: 50, duration: 0.45, stagger: 0.07 }, 1)
    .from(q('.hero__mascot, .hero__printer, .hero__crowd'), { opacity: 0, y: 80, duration: 0.7, stagger: 0.1, ease: 'back.out(1.4)' }, 1)
    .from(q('.stk, .contents__star'), { opacity: 0, scale: 0.3, duration: 0.45, stagger: 0.05, ease: 'back.out(3)' }, 1.15);

  // Fireworks and sparkles keep pulsing; the mascot bobs. Both stop when the slop context is reverted.
  gsap.to(q('.hero__fx'), { opacity: 0.55, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.5, delay: 1 });
  gsap.to(q('.hero__drops'), { rotation: 8, y: -6, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.5 });
  gsap.to(q('.hero__mascot'), { y: -14, rotation: 3, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.7 });

  const scrub = { trigger: section, start: 'top top', end: 'bottom top', scrub: true };
  gsap.to(q('.hero__crowd'), { yPercent: -10, ease: 'none', scrollTrigger: scrub });
  gsap.to(q('.hero__fx'), { yPercent: -20, ease: 'none', scrollTrigger: { ...scrub } });
}
