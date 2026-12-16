import { describe, expect, it, vi } from 'vitest';
import { getVisitorId, isSigned, markSigned, SIGNED_KEY, VISITOR_KEY } from '../../src/petition/identity';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('identity', () => {
  it('creates the visitor ID once and then reuses it', () => {
    const first = getVisitorId();
    expect(first).toMatch(UUID);
    expect(localStorage.getItem(VISITOR_KEY)).toBe(first);
    expect(getVisitorId()).toBe(first);
  });

  it('replaces a corrupted stored ID', () => {
    localStorage.setItem(VISITOR_KEY, 'not-a-uuid');
    const id = getVisitorId();
    expect(id).toMatch(UUID);
    expect(localStorage.getItem(VISITOR_KEY)).toBe(id);
  });

  it('round-trips the signed flag through localStorage', () => {
    expect(isSigned()).toBe(false);
    markSigned();
    expect(localStorage.getItem(SIGNED_KEY)).toBe('1');
    expect(isSigned()).toBe(true);
  });

  it('keeps working when localStorage throws', () => {
    const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    try {
      const id = getVisitorId();
      expect(getVisitorId()).toBe(id);
      expect(isSigned()).toBe(false);
      markSigned();
      expect(isSigned()).toBe(true);
    } finally {
      get.mockRestore();
      set.mockRestore();
    }
  });
});
