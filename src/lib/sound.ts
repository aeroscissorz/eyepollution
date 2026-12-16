/**
 * The bright "ding" every AI-made video plays when a caption pops in, synthesised with
 * the Web Audio API (no audio files). Sounds only play after a click or key press, because
 * browsers block audio before that. People can mute it with the toggle in the top bar.
 */

export const SOUND_KEY = 'eyepollution:sound';

export type Sound = 'ding' | 'pop' | 'chime';

type AudioCtor = typeof AudioContext;

let ctx: AudioContext | null = null;
let enabled = readPref();

function readPref(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

function audioCtor(): AudioCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

export function isSoundOn(): boolean {
  return enabled;
}

export function setSound(on: boolean): void {
  enabled = on;
  if (on) startMusic();
  else stopMusic();
  try {
    localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
  } catch {
    /* storage blocked: the choice lasts for this visit */
  }
}

/** Creates or resumes the audio context. Call from a click or key handler. */
export function unlockAudio(): void {
  const Ctor = audioCtor();
  if (!Ctor) return;
  try {
    ctx ??= new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
    startMusic();
  } catch {
    ctx = null;
  }
}

/** True once a gesture has unlocked audio, so sounds not tied to a click can play. */
export function audioReady(): boolean {
  return !!ctx && ctx.state === 'running';
}

/** One bell strike: a sine fundamental plus three inharmonic partials, fast attack, long tail. */
function strike(ac: AudioContext, out: AudioNode, at: number, freq: number, level: number, length: number): void {
  const partials: [ratio: number, gain: number, decay: number][] = [
    [1, 1, 1],
    [2.01, 0.42, 0.6],
    [2.76, 0.22, 0.4],
    [5.4, 0.08, 0.22],
  ];
  for (const [ratio, gain, decay] of partials) {
    const osc = ac.createOscillator();
    const env = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq * ratio;
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(level * gain, at + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, at + length * decay);
    osc.connect(env).connect(out);
    osc.start(at);
    osc.stop(at + length * decay + 0.05);
  }
}

export function play(sound: Sound = 'ding'): void {
  if (!enabled) return;
  unlockAudio();
  const ac = ctx;
  if (!ac || ac.state === 'closed') return;
  try {
    const out = ac.createGain();
    out.gain.value = 0.32;
    const limiter = ac.createDynamicsCompressor();
    out.connect(limiter).connect(ac.destination);
    const t = ac.currentTime + 0.01;
    if (sound === 'ding') {
      strike(ac, out, t, 1318.5, 0.9, 1.6); // E6
      strike(ac, out, t, 1323, 0.35, 1.2); // slight detune: the shimmer
    } else if (sound === 'pop') {
      strike(ac, out, t, 1760, 0.5, 0.35); // A6, short
    } else {
      [1318.5, 1661.2, 1975.5, 2637].forEach((f, i) => strike(ac, out, t + i * 0.09, f, 0.75, 1.4)); // E6 G#6 B6 E7
    }
  } catch {
    /* audio is decoration; never let it break a click */
  }
}

/** Test hook: forget the audio context and re-read the stored preference. */
export function resetSoundForTests(): void {
  stopMusic();
  ctx = null;
  enabled = readPref();
}

/* ---------- Background music ----------
 * A generated loop, composed by code at play time (no audio files): a slow synthwave
 * progression (Am F C G) with a soft pad and a repeating arpeggio. A scheduler
 * queues one bar at a time a little ahead of the clock. It follows the Sound toggle.
 */

const BPM = 84;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const MUSIC_LEVEL = 0.06;
// Root (Hz), then chord tones as semitone offsets from the root.
const PROGRESSION: { root: number; tones: number[] }[] = [
  { root: 110.0, tones: [0, 3, 7] }, // Am
  { root: 87.31, tones: [0, 4, 7] }, // F
  { root: 130.81, tones: [0, 4, 7] }, // C
  { root: 98.0, tones: [0, 4, 7] }, // G
];
const ARP = [0, 1, 2, 1, 2, 1, 2, 1]; // chord-tone index per eighth note

let musicBus: GainNode | null = null;
let musicTimer: ReturnType<typeof setInterval> | null = null;
let nextBar = 0;
let barIndex = 0;

const hz = (root: number, semis: number) => root * 2 ** (semis / 12);

function tone(ac: AudioContext, out: AudioNode, type: OscillatorType, freq: number, at: number, length: number, peak: number, attack = 0.01): void {
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(peak, at + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

function scheduleBar(ac: AudioContext, out: AudioNode, at: number, index: number): void {
  const { root, tones } = PROGRESSION[index % PROGRESSION.length];
  // Pad: the chord an octave up, two detuned saws per note, swelling over the bar.
  for (const semis of tones) {
    // Slightly flat and slightly sharp. Never negative: a negative frequency makes the
    // oscillator spike on start, which was the "bang" at the top of some bars.
    for (const detune of [0.997, 1.003]) {
      tone(ac, out, 'sawtooth', hz(root * 2, semis) * detune, at, BAR * 1.05, 0.03, BAR * 0.4);
    }
  }
  // Arpeggio: eighth notes, two octaves above the pad, softly plucked.
  ARP.forEach((step, i) => {
    const semis = tones[step] + (i % 4 === 3 ? 12 : 0);
    tone(ac, out, 'triangle', hz(root * 4, semis), at + (i * BEAT) / 2, BEAT * 0.9, 0.1, 0.03);
  });
}

function startMusic(): void {
  if (!enabled || musicTimer || !ctx || ctx.state === 'closed') return;
  const ac = ctx;
  try {
    const lowpass = ac.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 1400;
    const limiter = ac.createDynamicsCompressor();
    musicBus = ac.createGain();
    musicBus.gain.setValueAtTime(0.0001, ac.currentTime);
    musicBus.gain.linearRampToValueAtTime(MUSIC_LEVEL, ac.currentTime + 3);
    musicBus.connect(lowpass).connect(limiter).connect(ac.destination);
    nextBar = ac.currentTime + 0.1;
    barIndex = 0;
    const pump = () => {
      // Keep about two bars queued ahead of the audio clock.
      while (musicBus && nextBar < ac.currentTime + BAR * 2) {
        scheduleBar(ac, musicBus, nextBar, barIndex++);
        nextBar += BAR;
      }
    };
    pump();
    musicTimer = setInterval(pump, 500);
  } catch {
    stopMusic();
  }
}

function stopMusic(): void {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
  const bus = musicBus;
  musicBus = null;
  if (!bus || !ctx) return;
  try {
    const now = ctx.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setValueAtTime(Math.max(bus.gain.value, 0.0001), now);
    bus.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
    setTimeout(() => bus.disconnect(), 600);
  } catch {
    /* already gone */
  }
}
