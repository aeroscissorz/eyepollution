# Asset mapping: where each asset goes and how

Status: **for review**. This is the integration plan for Phase F. Nothing here is implemented yet.

## Rules that apply to every asset

- **Decorative images** (flanks, cutouts, FX, crowd) are `<span class="slop-deco …" aria-hidden="true">` elements with the asset as a CSS background, or `<img alt="" aria-hidden="true">` where intrinsic sizing helps. The unslop timeline already removes every `.slop-deco`, and `clean.css` hides it.
- **Surfaces behind real content** (frames, parchment, pledge scroll, hologram, ticker, buttons) are `border-image` or `background-image` on the existing element, scoped to `[data-theme='slop']`. The clean theme stays exactly as it is.
- **Wordmarks** sit inside the existing heading as `<img class="wordmark" alt="" aria-hidden="true">`, and the heading text moves into a `.sr-only` span. `h1` textContent stays "Eye Pollution", so the existing test passes.
- **Buttons and links** stay `<a>` and `<button>` with live text. State swaps (`:hover`, `:focus-visible`, `:active`, `[aria-busy]`) change `background-image` between the paired assets. A visible `:focus-visible` outline is kept in addition to the glow.
- **FX images** (TX-02 to TX-05) use `mix-blend-mode: screen` and `pointer-events: none`.
- **Responsive:** `<picture>` or `image-set()` with `-desktop` and `-mobile` art for the backgrounds at 900 px. Every other asset scales with `clamp()` widths. Flank cutouts drop out below 600 px when they would cover text.
- **Loading:** HR-01/02, HR-03 and NV-01 are preloaded (`<link rel="preload" as="image" imagesrcset>`). Everything below the fold is lazy-loaded (`loading="lazy"` for images; backgrounds are added when a section is about to enter the viewport).
- `/public/assets/manifest.json` lists each `id`, `file`, `section`, `purpose`, `width`, `height`, `alpha`, `bytes` and `source` (generator and date). I create it as assets arrive.

## Mapping

| Asset | Element (existing selector unless marked NEW) | Technique |
|---|---|---|
| TX-01 | `body[data-theme=slop]::after` | Fixed, repeating, `overlay` at 35 % |
| NV-01 | `.topbar` | `background: repeat-x` |
| BT-01 / BT-02 | `.topbar__link` / `.topbar__link.is-active`, `:hover`, `:focus-visible` | `border-image` 20 % slice, text on top |
| HR-01 / HR-02 | `.hero` | `image-set` / media query, `cover` |
| TX-02 | NEW `.hero__flames` (deco) behind the wordmark and above the background | `screen` |
| TX-03, TX-05 | NEW `.hero__fx` (deco) | `screen`, slow GSAP drift (slop context only) |
| HR-03 | `h1.hero__title` → `img.wordmark` + `.sr-only` | `<img>` |
| BD-01 | `.hero__sub-lead` ("Your flyer looks like") | `border-image` |
| HR-04 | `.hero__sub-word` → `img.wordmark` + `.sr-only`; reused in `.footer__shout-word` | `<img>` |
| HR-09 | `.hero__kicker` | Background, text rotated −6° |
| BD-02 | `.warning`, `.fact`, `.contents` | `border-image` 10 % |
| IC-01 → icons/* | `.warning__icon` (3), `.fact` icons (date, time, location, price), eye | Replaces `ill.*` SVGs |
| ST-01 | "Seen it 40x", "Caution: eye hazard" stickers | Background, hue-rotate per section |
| BD-03 | `.hero__actions` ("start here" box) | `border-image` 12 % |
| BT-03 / BT-04 | `a.hero__cta` | Background swap on hover and focus |
| HR-05 | NEW `.hero__crowd` (deco), straddling the hero/rant seam; reused in the footer | `<img>`, full width |
| HR-06, HR-07 | NEW `.hero__mascot`, `.hero__printer` (deco) | Absolute flanks; the printer is hidden below 900 px |
| HR-08 | `.hero__price` | Replaces the current eye-drops art |
| MS-01 / MS-02 | `.message` | `cover` |
| MS-04 | `#message-title` → wordmark + `.sr-only` | `<img>` |
| MS-03 | `.message__columns` | `border-image` 9 % |
| MS-06 | `.pullquote` | Background, quote centered |
| BD-04 | `.emoji-list` (symptoms) | `border-image` 12 % |
| MS-07 | `.testimonial` ×4 | Background, `--tilt`, hue-rotate per card |
| MS-05, TX-03 | NEW `.message__guitar`, `.message__fx` (deco) | Flanks |
| WL-01 | `.wall` | `repeat` |
| WL-02 | `#wall-title` → wordmark + `.sr-only` | `<img>` |
| WL-03 → tape and pins | `.shame-card::before/::after` | Background, randomised per card index |
| WL-F01…F16 | `src/data/shame.ts` → `src: '/assets/illustrations/flyers/flyer-NN.webp'` | The existing `<img>` path in `wall.ts`. Placeholders stay as the fallback |
| TX-04 | NEW `.wall__flare` (deco) | `screen` |
| AN-01 / AN-02 | `.anatomy` | `cover` |
| AN-04 | `#anatomy-title` → wordmark + `.sr-only` | `<img>` |
| AN-03 | `.specimen` → `<img>` background layer; the existing `[data-trope]` spans become transparent hotspot boxes at measured `%` positions | Keeps `role="img"`, the `aria-label`, the `data-trope` ids and the scroll-linked highlight. The test that maps `.callout` to `[data-trope]` still passes |
| AN-05 | `ol.callouts` | `border-image` 8 % |
| AN-06 | `.anatomy__marker`, `.callout__num` | Background, number in HTML |
| AN-07 | NEW `.anatomy__astronaut` (deco) | Flank, slow float |
| PT-01 / PT-02 | `.petition` | `cover` |
| PT-03 | `#petition-title` → wordmark + `.sr-only` | `<img>` |
| PT-04 | Pledge paragraph container | `border-image` 10 % |
| PT-05 | `.petition__counter` (`aria-live` unchanged) | Background. `.petition__count` styled as an LED number |
| BT-05 / BT-06 | `button.petition__btn` | Background swap on `:hover`, `:active`, `:focus-visible`, `[aria-busy=true]`; `disabled` dims it |
| PT-06 | NEW `.petition__mascot` (deco) | Flank |
| FT-01 | `.footer` | `cover` |
| FT-02 | `.footer__bar` | `border-image` 8 % |
| HR-04, HR-05, TX-02 | Footer shout word, crowd, flames | Reuse |
| SO-01 | `index.html` `og:image` | Static |

## Code that will change in Phase F

**Changed:**
- `src/sections/*.ts` gets wordmark `<img>`s, `.sr-only` heading text, and the NEW deco spans listed above. No logic changes.
- `src/data/shame.ts` gets a `src` added to each entry.
- New `src/styles/slop-v3.css` replaces `poster.css`, `exhibits.css` and `collage.css` in `main.ts` imports. The old files are deleted after the new layer passes review.
- `src/lib/illustrations.ts` and `src/assets/cutouts/` are deleted once nothing references them.
- `README.md` gets an assets section.

**Unchanged:**
- `src/petition/*`, `src/unslop/timeline.ts`, `clean.css`, `copy.ts` (apart from the optional parody line), Supabase, and the unit and e2e tests.

## Open items for you

1. Approve the real-people limits in `visual-direction.md` §4, and choose `[REAL]` or `[KNOCKOFF]` for HR-05.
2. Approve the new footer line "Parody. Nobody pictured endorses this, or anything."
3. Approve the asset list, or strike items to cut the 68-image load. The 16 Wall flyers are the easiest to defer, because the CSS placeholders already work.
4. Generate **Tier 1** first (TX-01, TX-02, TX-03, TX-05, ST-01, BD-01, BD-02, IC-01, NV-01, BT-01, BT-02, HR-01 to HR-06, HR-09, BT-03, BT-04). I'll build the nav and hero with them as the direction check before you make the rest.
