export const VISITOR_KEY = 'eyepollution:visitorId';
export const SIGNED_KEY = 'eyepollution:signed';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** In-memory fallback for browsers where localStorage throws (some private modes, blocked storage). */
const memory = new Map<string, string>();

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    memory.set(key, value);
  }
}

function randomUuid(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Random per-browser ID. Created once, then reused. */
export function getVisitorId(): string {
  const existing = read(VISITOR_KEY);
  if (existing && UUID_RE.test(existing)) return existing;
  const id = randomUuid();
  write(VISITOR_KEY, id);
  return id;
}

export function isSigned(): boolean {
  return read(SIGNED_KEY) === '1';
}

export function markSigned(): void {
  write(SIGNED_KEY, '1');
}

/** Test helper. */
export function _resetMemoryStore(): void {
  memory.clear();
}
