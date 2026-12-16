const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escapes text for safe use inside HTML content or attribute values. */
export function esc(value: string | number): string {
  return String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

/** Builds a single element from an HTML string. */
export function fromHtml<T extends HTMLElement = HTMLElement>(html: string): T {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  const el = tpl.content.firstElementChild;
  if (!el) throw new Error('fromHtml: empty markup');
  return el as T;
}

/**
 * Turns copy with *highlight* markers into escaped HTML.
 * With `splitWords`, every word gets its own span so it can be revealed on scroll.
 */
export function richText(text: string, splitWords = false): string {
  return text
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((part) => {
      const highlighted = part.startsWith('*') && part.endsWith('*');
      const raw = highlighted ? part.slice(1, -1) : part;
      const inner = splitWords ? wrapWords(raw) : esc(raw);
      return highlighted ? `<mark class="hl">${inner}</mark>` : inner;
    })
    .join('');
}

function wrapWords(text: string): string {
  return text
    .split(/(\s+)/)
    .map((token) => (token.trim() === '' ? token : `<span class="w">${esc(token)}</span>`))
    .join('');
}

/** Plain-text version of copy with *highlight* markers removed. */
export function plainText(text: string): string {
  return text.replace(/\*/g, '');
}

export function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
