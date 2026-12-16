/**
 * Hand-drawn marks as inline SVG strings. They use currentColor so CSS picks the ink.
 * All are decorative: callers wrap them in aria-hidden elements.
 */
const svg = (viewBox: string, body: string, cls: string) =>
  `<svg class="mark ${cls}" viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

export const marks = {
  /** Loose curved arrow pointing down-right. */
  arrow: svg(
    '0 0 120 90',
    '<path d="M8 12c22-6 52 2 66 22 9 13 11 28 9 40" stroke-width="5"/><path d="M68 66l15 12 14-17" stroke-width="5"/>',
    'mark--arrow',
  ),
  /** Scribbled five-point star. */
  star: svg(
    '0 0 100 100',
    '<path d="M50 6l12 30 33 3-25 21 8 33-28-18-29 18 9-33L5 39l33-3z" stroke-width="5"/>',
    'mark--star',
  ),
  /** Rough underline swoosh. */
  underline: svg(
    '0 0 300 30',
    '<path d="M4 20c60-10 130-14 200-10 30 2 60 5 92 1" stroke-width="7"/><path d="M30 26c70-6 150-8 240-4" stroke-width="3" opacity=".7"/>',
    'mark--underline',
  ),
  /** Hand-drawn circle, slightly open. */
  circle: svg(
    '0 0 200 120',
    '<path d="M150 14C110-2 30 8 12 48c-14 32 30 62 92 60 58-2 92-28 84-58-5-18-28-30-56-34" stroke-width="5"/>',
    'mark--circle',
  ),
  /** Small spark / emphasis lines. */
  spark: svg(
    '0 0 60 60',
    '<path d="M30 4v16M30 40v16M4 30h16M40 30h16M12 12l10 10M38 38l10 10M48 12L38 22M22 38L12 48" stroke-width="5"/>',
    'mark--spark',
  ),
};
