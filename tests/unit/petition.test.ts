import { describe, expect, it, vi } from 'vitest';
import { copy } from '../../src/content/copy';
import { normalizeSupabaseUrl, parseSignResult, type PetitionApi, type SignResult } from '../../src/petition/client';
import { isSigned } from '../../src/petition/identity';
import { mountPetition, renderPetition, type SignOutcome } from '../../src/sections/petition';

const FP = 'a'.repeat(64);

function mockApi(sign: PetitionApi['sign'], initial = 10) {
  let push: (n: number) => void = () => {};
  const api: PetitionApi & { push: (n: number) => void } = {
    fetchCount: vi.fn(async () => initial),
    subscribe: vi.fn((cb: (n: number) => void) => {
      push = cb;
      return vi.fn();
    }),
    sign: vi.fn(sign),
    push: (n) => push(n),
  };
  return api;
}

function setup(api: PetitionApi | null, signed = false) {
  const section = renderPetition(signed);
  document.body.append(section);
  const onSigned = vi.fn<(o: SignOutcome) => void>();
  const ctrl = mountPetition(section, {
    signed,
    reducedMotion: true,
    loadApi: async () => api,
    fingerprint: async () => FP,
    defer: (fn) => fn(),
    retryDelayMs: 0,
    onSigned,
  });
  return { section, ctrl, onSigned };
}

const btnOf = (s: HTMLElement) => s.querySelector<HTMLButtonElement>('.petition__btn');
const statusOf = (s: HTMLElement) => s.querySelector('.petition__status')!.textContent;
const countOf = (s: HTMLElement) => s.querySelector<HTMLElement>('.petition__count')!;

async function clickAndWait(section: HTMLElement, onSigned: ReturnType<typeof vi.fn>) {
  btnOf(section)!.click();
  await vi.waitFor(() => expect(onSigned).toHaveBeenCalledTimes(1));
}

describe('petition section', () => {
  it('shows the live count and updates it when a Realtime event arrives', async () => {
    const api = mockApi(async () => ({ status: 'ok', count: 11 }));
    const { section, ctrl } = setup(api);
    await ctrl.ready;
    expect(countOf(section).dataset.count).toBe('10');
    expect(countOf(section).textContent).toBe((10).toLocaleString());

    api.push(1234);
    expect(countOf(section).dataset.count).toBe('1234');
    expect(ctrl.getCount()).toBe(1234);

    api.push(1200); // stale, out-of-order event is ignored
    expect(ctrl.getCount()).toBe(1234);
  });

  it.each<[SignResult['status'], string]>([
    ['ok', copy.petition.status.ok],
    ['already', copy.petition.status.already],
    ['capped', copy.petition.status.capped],
  ])('hides the button for good after a %s result', async (status, message) => {
    const api = mockApi(async () => ({ status, count: 99 }));
    const { section, ctrl, onSigned } = setup(api);
    await ctrl.ready;
    await clickAndWait(section, onSigned);

    expect(api.sign).toHaveBeenCalledWith(expect.stringMatching(/^[0-9a-f-]{36}$/), FP);
    expect(onSigned).toHaveBeenCalledWith(status);
    expect(btnOf(section)).toBeNull();
    expect(section.querySelector('.petition__signed')).not.toBeNull();
    expect(statusOf(section)).toBe(message);
    expect(isSigned()).toBe(true);
    expect(ctrl.getCount()).toBe(99);
  });

  it('does not render the button when this browser already signed', async () => {
    const api = mockApi(async () => ({ status: 'ok' }));
    const { section, ctrl } = setup(api, true);
    await ctrl.ready;
    expect(btnOf(section)).toBeNull();
    expect(section.querySelector('.petition__signed')!.textContent).toBe(copy.petition.signedNote);
    expect((section.querySelector('.thanks') as HTMLElement).hidden).toBe(false);
    expect(countOf(section).dataset.count).toBe('10');
  });

  it('retries once, then falls back to offline but still completes the experience', async () => {
    const api = mockApi(async () => {
      throw new Error('network down');
    });
    const { section, ctrl, onSigned } = setup(api);
    await ctrl.ready;
    await clickAndWait(section, onSigned);

    expect(api.sign).toHaveBeenCalledTimes(2);
    expect(onSigned).toHaveBeenCalledWith('offline');
    expect(statusOf(section)).toBe(copy.petition.status.offline);
    expect(btnOf(section)).toBeNull();
    expect(isSigned()).toBe(true);
  });

  it('succeeds on the retry after one network failure', async () => {
    let calls = 0;
    const api = mockApi(async () => {
      calls += 1;
      if (calls === 1) throw new Error('blip');
      return { status: 'ok', count: 12 };
    });
    const { section, ctrl, onSigned } = setup(api);
    await ctrl.ready;
    await clickAndWait(section, onSigned);
    expect(api.sign).toHaveBeenCalledTimes(2);
    expect(onSigned).toHaveBeenCalledWith('ok');
  });

  it('cannot be double-clicked into two requests', async () => {
    let release!: (r: SignResult) => void;
    const api = mockApi(() => new Promise<SignResult>((r) => (release = r)));
    const { section, ctrl, onSigned } = setup(api);
    await ctrl.ready;
    const btn = btnOf(section)!;
    btn.click();
    btn.click();
    btn.click();
    expect(btn.disabled).toBe(true);
    await vi.waitFor(() => expect(api.sign).toHaveBeenCalled());
    release({ status: 'ok', count: 11 });
    await vi.waitFor(() => expect(onSigned).toHaveBeenCalled());
    expect(api.sign).toHaveBeenCalledTimes(1);
  });

  it('shows the counter as offline when Supabase is not configured, and signing still works', async () => {
    const { section, ctrl, onSigned } = setup(null);
    await ctrl.ready;
    expect(countOf(section).textContent).toBe(copy.petition.counterOffline);
    await clickAndWait(section, onSigned);
    expect(onSigned).toHaveBeenCalledWith('offline');
    expect(isSigned()).toBe(true);
  });
});

describe('normalizeSupabaseUrl', () => {
  it('strips a pasted /rest/v1/ suffix and trailing slashes', () => {
    expect(normalizeSupabaseUrl('https://abc.supabase.co/rest/v1/')).toBe('https://abc.supabase.co');
    expect(normalizeSupabaseUrl('https://abc.supabase.co/')).toBe('https://abc.supabase.co');
    expect(normalizeSupabaseUrl(' https://abc.supabase.co ')).toBe('https://abc.supabase.co');
  });
});

describe('parseSignResult', () => {
  it('accepts valid results and rejects anything else', () => {
    expect(parseSignResult({ status: 'ok', count: 3 })).toEqual({ status: 'ok', count: 3 });
    expect(parseSignResult({ status: 'capped' })).toEqual({ status: 'capped', count: undefined });
    expect(() => parseSignResult({ status: 'hacked' })).toThrow();
    expect(() => parseSignResult(null)).toThrow();
  });
});
