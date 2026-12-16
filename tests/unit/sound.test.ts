import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountNav, renderNav } from '../../src/sections/nav';
import { isSoundOn, play, resetSoundForTests, setSound, SOUND_KEY, unlockAudio } from '../../src/lib/sound';

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
  resetSoundForTests();
});

/** Just enough of the Web Audio API to count the oscillators a sound starts. */
function fakeAudio() {
  const started: number[] = [];
  const param = () => ({ value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });
  const node = () => ({ connect: (n: unknown) => n, gain: param() });
  class FakeContext {
    state = 'running';
    currentTime = 0;
    destination = {};
    createGain = node;
    createDynamicsCompressor = node;
    createOscillator = () => ({ ...node(), type: 'sine', frequency: param(), start: (t: number) => started.push(t), stop: vi.fn() });
    resume = vi.fn();
  }
  vi.stubGlobal('AudioContext', FakeContext);
  return started;
}

describe('sound', () => {
  it('is silent and safe without Web Audio (jsdom)', () => {
    expect(() => play('ding')).not.toThrow();
  });

  it('plays a bell ding made of several partials', () => {
    const started = fakeAudio();
    resetSoundForTests();
    unlockAudio();
    play('ding');
    expect(started.length).toBeGreaterThanOrEqual(4);
  });

  it('stays quiet when muted, and remembers the choice', () => {
    const started = fakeAudio();
    resetSoundForTests();
    setSound(false);
    play('ding');
    expect(started).toHaveLength(0);
    expect(localStorage.getItem(SOUND_KEY)).toBe('off');
    resetSoundForTests();
    expect(isSoundOn()).toBe(false);
  });

  it('the top-bar toggle flips aria-pressed and the stored setting', () => {
    const nav = renderNav();
    document.body.append(nav);
    mountNav(nav);
    const btn = nav.querySelector<HTMLButtonElement>('.topbar__sound')!;
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.textContent).toContain('Sound');
    btn.click();
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(isSoundOn()).toBe(false);
    btn.click();
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(localStorage.getItem(SOUND_KEY)).toBe('on');
    nav.remove();
  });
});
