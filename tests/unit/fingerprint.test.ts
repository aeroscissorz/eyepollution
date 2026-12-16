import { describe, expect, it } from 'vitest';
import { collectComponents, FAILED, getFingerprint, gpuName, type Collector } from '../../src/petition/fingerprint';

const HEX64 = /^[0-9a-f]{64}$/;

function collectors(overrides: Partial<Record<string, Collector>> = {}): Record<string, Collector> {
  return {
    audio: async () => '35.749',
    webgl: () => 'apple m4/1a2b3c4d/5e6f7a8b',
    canvas: () => 'deadbeef',
    intl: () => 'Asia/Kolkata/en-IN/gregory/latn/h12/12,34,567.891',
    navigator: () => '8/8/en-IN',
    ...overrides,
  } as Record<string, Collector>;
}

describe('fingerprint', () => {
  it('gives the same hash for the same inputs', async () => {
    const a = await getFingerprint(collectors());
    const b = await getFingerprint(collectors());
    expect(a).toMatch(HEX64);
    expect(a).toBe(b);
  });

  it('gives a different hash when any input changes', async () => {
    const base = await getFingerprint(collectors());
    expect(await getFingerprint(collectors({ canvas: () => 'cafebabe' }))).not.toBe(base);
    expect(await getFingerprint(collectors({ navigator: () => '4/8/en-IN' }))).not.toBe(base);
  });

  it('still yields a stable hash when a measurement throws or hangs', async () => {
    const broken = collectors({
      audio: () => new Promise<string>(() => {}), // never resolves
      webgl: () => {
        throw new Error('no webgl');
      },
    });
    const parts = await collectComponents(broken, 50);
    expect(parts).toContain(`audio=${FAILED}`);
    expect(parts).toContain(`webgl=${FAILED}`);

    const fallback = collectors({ audio: () => FAILED, webgl: () => FAILED });
    expect(await getFingerprint(fallback)).toMatch(HEX64);
  });

  it('does not depend on collector order', async () => {
    const c = collectors();
    const reversed = Object.fromEntries(Object.entries(c).reverse());
    expect(await getFingerprint(reversed)).toBe(await getFingerprint(c));
  });

  it('runs with the real collectors in a browser-like environment', async () => {
    expect(await getFingerprint()).toMatch(HEX64);
  });

  it('strips versions from GPU names', () => {
    expect(gpuName('ANGLE (Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)')).toBe('apple m4');
    expect(gpuName('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x00002504) Direct3D11 vs_5_0 ps_5_0, D3D11)')).toBe('nvidia geforce rtx 3060');
  });
});
