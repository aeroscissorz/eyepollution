// Self-hosted fonts, Latin subset only. Browsers only download the ones actually used.
// Poster theme: Anton (oversized headings), Archivo Black (aggressive orange headlines),
// Barlow Condensed (compact info text and bold italics), Permanent Marker (hand-written notes).
// Clean theme: Inter. The AI-flyer exhibits use Pacifico, Rye, Bangers, Creepster.
import '@fontsource/anton/latin-400.css';
import '@fontsource/archivo-black/latin-400.css';
import '@fontsource/barlow-condensed/latin-500.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800.css';
import '@fontsource/barlow-condensed/latin-700-italic.css';
import '@fontsource/barlow-condensed/latin-800-italic.css';
import '@fontsource/barlow-condensed/latin-900-italic.css';
import '@fontsource/permanent-marker/latin-400.css';
import '@fontsource/pacifico/latin-400.css';
import '@fontsource/rye/latin-400.css';
import '@fontsource/bangers/latin-400.css';
import '@fontsource/creepster/latin-400.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-800.css';

import './styles/tokens.css';
import './styles/poster.css';
import './styles/exhibits.css';
import './styles/collage.css';
import './styles/slop-v3.css';
import './styles/legacy-hero.css';
import './styles/clean.css';
import './styles/interact.css';

import { gsap } from 'gsap';
import { features } from './features';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './lib/dom';
import { loadPetitionApi, type PetitionApi } from './petition/client';
import { isSigned } from './petition/identity';
import { audioReady, play, unlockAudio } from './lib/sound';
import { renderFooter } from './sections/footer';
import { animateHero, renderHero } from './sections/hero';
import { animateMessage, mountMessage, renderMessage } from './sections/message';
import { mountNav, renderNav } from './sections/nav';
import { animatePetition, mountPetition, renderPetition, type PetitionController } from './sections/petition';
import { animateWall, mountWall, renderWall } from './sections/wall';
import { applyCleanTheme, runUnslop } from './unslop/timeline';

gsap.registerPlugin(ScrollTrigger);

export interface MountOptions {
  loadApi?: () => Promise<PetitionApi | null>;
  fingerprint?: () => Promise<string>;
  defer?: (fn: () => void) => void;
  /** Overrides the UNSLOP feature flag (tests). */
  unslop?: boolean;
}

export interface App {
  petition: PetitionController;
  /** Resolves when the unslop sequence finishes (only after signing, with the unslop feature on). */
  unslopDone: Promise<void> | null;
}

export function mount(root: HTMLElement, options: MountOptions = {}): App {
  const unslop = options.unslop ?? features.unslop;
  const signed = isSigned();
  // With the unslop feature off, signed browsers keep the slop theme; they only lose the button.
  const clean = unslop && signed;
  const reducedMotion = prefersReducedMotion();
  if (clean) applyCleanTheme();

  const nav = renderNav();
  const hero = renderHero();
  const message = renderMessage();
  const wall = renderWall();
  const petitionSection = renderPetition(signed, clean);
  const footer = renderFooter();
  root.replaceChildren(hero, message, wall, petitionSection);
  root.before(nav);
  root.after(footer);
  mountNav(nav);
  mountMessage(message);
  mountWall(wall);
  mountSound();

  // Slop-only animations live in one context so they can be torn down in a single call.
  let slopCtx: gsap.Context | null = null;
  if (!clean && !reducedMotion) {
    slopCtx = gsap.context(() => {
      animateHero(hero);
      animateMessage(message);
      animateWall(wall);
      animatePetition(petitionSection);
    });
  }

  const app: App = { petition: undefined as unknown as PetitionController, unslopDone: null };

  app.petition = mountPetition(petitionSection, {
    signed,
    reducedMotion,
    loadApi: options.loadApi ?? loadPetitionApi,
    fingerprint: options.fingerprint,
    defer: options.defer,
    onSigned: () => {
      play('chime');
      if (!unslop) return;
      app.unslopDone = runUnslop({
        reducedMotion,
        onSwap: () => {
          slopCtx?.revert();
          slopCtx = null;
        },
      });
    },
  });

  return app;
}

let soundMounted = false;

/**
 * Sound wiring: the first click or key press unlocks audio, in-page links "pop", and once
 * audio is unlocked each section title dings as it scrolls in, like captions in an AI video.
 */
function mountSound(): void {
  if (soundMounted) return;
  soundMounted = true;
  const unlock = () => unlockAudio();
  document.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  document.addEventListener('keydown', unlock, { capture: true });
  document.addEventListener('click', (e) => {
    const link = (e.target as Element | null)?.closest?.('a[href^="#"]');
    if (link) play('pop');
  });
  if (typeof IntersectionObserver === 'undefined') return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        if (audioReady() && document.documentElement.dataset.theme === 'slop') play('ding');
      });
    },
    { threshold: 0.6 },
  );
  document.querySelectorAll('.section .section-head__title').forEach((el) => io.observe(el));
}

const root = document.getElementById('app');
if (root && import.meta.env.MODE !== 'test') {
  mount(root);
}
