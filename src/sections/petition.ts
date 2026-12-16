import { gsap } from 'gsap';
import { copy } from '../content/copy';
import { img } from '../lib/assets';
import { note, tearTabs } from '../lib/collage';
import { esc, fromHtml } from '../lib/dom';
import { marks } from '../lib/marks';
import type { PetitionApi, SignResult } from '../petition/client';
import { getFingerprint } from '../petition/fingerprint';
import { getVisitorId, markSigned } from '../petition/identity';

const p = copy.petition;

export type SignOutcome = SignResult['status'] | 'offline';

export interface PetitionOptions {
  signed: boolean;
  reducedMotion: boolean;
  loadApi: () => Promise<PetitionApi | null>;
  /** Called once after a sign attempt finishes (any outcome). Starts the unslop when that feature is on. */
  onSigned: (outcome: SignOutcome) => void;
  fingerprint?: () => Promise<string>;
  /** Delay before the single retry, in ms. */
  retryDelayMs?: number;
  /** Defers the backend load until after first paint. */
  defer?: (fn: () => void) => void;
}

export interface PetitionController {
  /** Current number shown (or last number received). */
  getCount(): number | null;
  /** Resolves once the backend has loaded and the first count is in (or failed). */
  ready: Promise<void>;
  destroy(): void;
}

/** `showThanks` defaults to `signed`; it is false when the unslop feature is off. */
export function renderPetition(signed: boolean, showThanks = signed): HTMLElement {
  return fromHtml(`
    <section class="section petition" id="petition" aria-labelledby="petition-title">
      <span class="halftone petition__dots slop-deco" aria-hidden="true"></span>
      ${note("your flyer's next home", 'note--orange petition__note-trash', 'curve')}
      ${tearTabs('1-800-MY-EYES', 8, [2, 5], 'petition__tabs')}
      <div class="petition__grid">
        <div class="petition__copy">
          <header class="section-head">
            <p class="label section-head__kicker">${esc(p.kicker)}</p>
            <h2 class="display section-head__title" id="petition-title">
              ${img('illustrations/wordmark-sign-petition', { cls: 'wordmark wordmark--section', width: 1500, height: 716 })}
              <span class="wordmark-text">${esc(p.title)} <span class="display--accent">${esc(p.titleAccent)}</span></span>
            </h2>
            <p class="tape tape--blue">${esc(p.subtitle)}</p>
          </header>
          <div class="panel panel--paper petition__pledge">
            <p>${esc(p.pledge)}</p>
            <span class="petition__sig slop-deco" aria-hidden="true">x ______________________</span>
          </div>
        </div>

        <div class="petition__box">
          <span class="petition__star slop-deco" aria-hidden="true">${marks.star}</span>
          <span class="petition__mascot slop-deco" aria-hidden="true">${img('illustrations/mascot-signing', { cls: 'petition__mascot-img', width: 768, height: 641 })}</span>
          ${note('one click. that is it.', 'petition__note-btn', 'zig')}
          <div class="petition__counter" aria-live="polite" aria-atomic="true">
            <span class="label petition__count-label">${esc(p.counterLabel)}</span>
            <span class="petition__count" data-count="" data-state="loading">${esc(p.counterLoading)}</span>
          </div>

          <div class="petition__action">
            ${
              signed
                ? `<p class="petition__signed">${esc(p.signedNote)}</p>`
                : `<button type="button" class="slop-btn slop-btn--giant petition__btn">${esc(p.button)} <span aria-hidden="true">→</span></button>
                   <p class="fine-print petition__fine">${esc(p.finePrint)}</p>`
            }
            <p class="petition__status" role="status" aria-live="polite"></p>
          </div>
        </div>
      </div>

      <div class="thanks" ${showThanks ? '' : 'hidden'} tabindex="-1">
        <h2 class="thanks__title">${esc(p.thanks.title)}</h2>
        ${p.thanks.body.map((b) => `<p>${esc(b)}</p>`).join('')}
      </div>
    </section>
  `);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function defaultDefer(fn: () => void): void {
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  if (ric) ric(fn, { timeout: 1500 });
  else setTimeout(fn, 200);
}

export function mountPetition(section: HTMLElement, opts: PetitionOptions): PetitionController {
  const countEl = section.querySelector<HTMLElement>('.petition__count')!;
  const statusEl = section.querySelector<HTMLElement>('.petition__status')!;
  const btn = section.querySelector<HTMLButtonElement>('.petition__btn');
  const fingerprint = opts.fingerprint ?? getFingerprint;
  const retryDelay = opts.retryDelayMs ?? 1200;

  let current: number | null = null;
  const display = { value: 0 };
  let unsubscribe: (() => void) | null = null;
  let destroyed = false;

  const showCount = (n: number) => {
    if (destroyed || !Number.isFinite(n)) return;
    // Never show a lower number than we already have (out-of-order events).
    if (current !== null && n < current) return;
    current = n;
    countEl.dataset.count = String(n);
    countEl.dataset.state = 'live';
    if (opts.reducedMotion) {
      countEl.textContent = n.toLocaleString();
      return;
    }
    gsap.to(display, {
      value: n,
      duration: 1.2,
      ease: 'power3.out',
      overwrite: true,
      onUpdate: () => {
        countEl.textContent = Math.round(display.value).toLocaleString();
      },
    });
  };

  const setOffline = () => {
    countEl.textContent = p.counterOffline;
    countEl.dataset.state = 'offline';
  };

  let resolveReady!: () => void;
  const ready = new Promise<void>((r) => (resolveReady = r));
  let apiPromise: Promise<PetitionApi | null> | null = null;
  const getApi = () => (apiPromise ??= opts.loadApi().catch(() => null));

  (opts.defer ?? defaultDefer)(async () => {
    const api = await getApi();
    if (destroyed) return resolveReady();
    if (!api) {
      if (current === null) setOffline();
      return resolveReady();
    }
    unsubscribe = api.subscribe(showCount);
    try {
      showCount(await api.fetchCount());
    } catch {
      if (current === null) setOffline();
    }
    resolveReady();
  });

  async function attemptSign(api: PetitionApi, visitorId: string, fp: string): Promise<SignResult> {
    try {
      return await api.sign(visitorId, fp);
    } catch {
      statusEl.textContent = p.status.retrying;
      await sleep(retryDelay);
      return api.sign(visitorId, fp);
    }
  }

  async function onClick() {
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    statusEl.textContent = p.status.signing;

    let outcome: SignOutcome;
    try {
      const [api, fp] = await Promise.all([getApi(), fingerprint()]);
      if (!api) throw new Error('Petition backend not configured');
      const result = await attemptSign(api, getVisitorId(), fp);
      outcome = result.status;
      if (typeof result.count === 'number') showCount(result.count);
    } catch {
      outcome = 'offline';
    }

    // Whatever happened, this browser is done signing.
    markSigned();
    statusEl.textContent = p.status[outcome];
    const action = section.querySelector('.petition__action')!;
    action.querySelector('.petition__fine')?.remove();
    btn.replaceWith(fromHtml(`<p class="petition__signed">${esc(p.signedNote)}</p>`));
    opts.onSigned(outcome);
  }

  btn?.addEventListener('click', onClick);

  if (import.meta.env.DEV && import.meta.env.MODE !== 'test' && !opts.signed) {
    defaultDefer(() => fingerprint().then((fp) => console.info('[eyepollution] device hash:', fp)));
  }

  return {
    getCount: () => current,
    ready,
    destroy() {
      destroyed = true;
      unsubscribe?.();
      btn?.removeEventListener('click', onClick);
    },
  };
}

/** Zine-theme entrance for the petition section. */
export function animatePetition(section: HTMLElement): void {
  const q = gsap.utils.selector(section);
  gsap.from(q('.section-head > *, .petition__pledge'), {
    opacity: 0,
    y: 50,
    stagger: 0.1,
    duration: 0.7,
    ease: 'power4.out',
    scrollTrigger: { trigger: section, start: 'top 70%' },
  });
  gsap.from(q('.petition__box'), {
    opacity: 0,
    x: 80,
    rotation: 3,
    duration: 0.9,
    ease: 'power4.out',
    scrollTrigger: { trigger: section, start: 'top 60%' },
  });
  gsap.from(q('.petition__btn'), {
    opacity: 0,
    y: 30,
    duration: 0.6,
    ease: 'back.out(2.5)',
    scrollTrigger: { trigger: q('.petition__action')[0], start: 'top 90%' },
  });
}
