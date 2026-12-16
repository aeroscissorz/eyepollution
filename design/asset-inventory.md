# Asset inventory

Status: **for review**. Companion docs: `visual-direction.md`, `image-generation-prompts.md`, `asset-mapping.md`.

## Part A: Project inspection findings

**Stack:** vanilla TypeScript, Vite, GSAP and ScrollTrigger, with Supabase for the petition. There is a single page, and `src/main.ts` mounts the sections in this order: nav (before `#app`), hero, message, wall, anatomy, petition, footer (after `#app`). There is no router. Navigation is in-page anchors (`#top`, `#message`, `#wall`, `#anatomy`, `#petition`).

### Sections, purpose and content type

| Section | File | Purpose | Static content | Dynamic content |
|---|---|---|---|---|
| Nav | `sections/nav.ts` | Sticky top bar, brand, 4 anchor links, active-section highlight | Brand, issue, link labels | Active link class (scroll-spy) |
| Hero `#top` | `sections/hero.ts` | Title, the "your flyer looks like garbage" hook, warnings, fake event facts, contents, CTA | All copy | Entrance animation only |
| Rant `#message` | `sections/message.ts` | Editor's letter (5 paragraphs, word-split for animation), pull quote, symptoms, 4 testimonials | All copy | Scroll animation only |
| Wall `#wall` | `sections/wall.ts` + `data/shame.ts` | 16 "exhibits" | Manifest of 16 entries. Entries with `src` render an `<img>`, the rest a CSS placeholder flyer | Scroll animation only |
| Anatomy `#anatomy` | `sections/anatomy.ts` | Specimen flyer with 10 `data-trope` hotspots plus 10 numbered callouts that light up on scroll | Tropes and specimen copy | Scroll-linked highlight (`data-trope` ↔ `data-trope-ref`) |
| Petition `#petition` | `sections/petition.ts` | Pledge, live counter, sign button, status, thank-you | Pledge and labels | **Live count** (Supabase), button → signed note, status messages (`aria-live`), thank-you panel, triggers the 10 s unslop |
| Footer | `sections/footer.ts` | "Ain't nobody reading all that garbage!", fake info bar, privacy, credit | All copy | None |
| Unslop | `unslop/timeline.ts` | Knocks every `.slop-deco` off the page, drains colour, wipes to the clean theme | — | Theme switch (`data-theme`) |

### Interactive elements, all kept as real HTML

- `a.topbar__brand`, and 4 links `a.topbar__link`.
- 4 links `.contents a`, and `a.hero__cta` ("Read the rant").
- `button.petition__btn` ("Sign to end the slop"), which becomes `p.petition__signed`.
- `.thanks` (`tabindex=-1`, receives focus).

The tests depend on these selectors: `.hero__cta`, `.contents a`, `.message__p`, `.testimonial`, `.shame-card(--image|--placeholder)`, `.flyer__badge`, `.callout`, `[data-trope]`, `.petition__btn`, `.petition__count`, `.petition__status`, `.petition__signed`, `.thanks`, `.topbar__link`, `h1` text = "Eye Pollution". **All of them stay.**

### Existing assets

| Asset | Decision |
|---|---|
| Fonts (Anton, Archivo Black, Barlow Condensed, Bangers, Rye, Pacifico, Creepster, Permanent Marker, Inter) | **Keep.** They cover the "too many fonts" look. |
| `src/assets/cutouts/*.svg` (10 photocopy-zine cutouts) | **Retire** from the slop theme. They belong to the old navy-zine direction. |
| `src/lib/illustrations.ts` (SVG crowd, bins, icons) | **Retire.** Replaced by HR-05 and IC-01. |
| CSS placeholder flyers on the Wall | **Keep as a fallback** for any entry without a generated image. |
| `clean.css` clean theme | **Keep unchanged.** |

## Part B: Assets to generate

**Legend:**
- **Alpha:** `T` = transparent cutout (native alpha, or chroma green `#00FF00` that I key out). `B` = generated on pure black and composited with `screen` blend. `O` = opaque.
- **Ship size** is the final file I export (WebP/AVIF). In ChatGPT, generate at 1024×1024, 1536×1024 or 1024×1536 as each prompt says, and I crop to the listed aspect ratio. The "Generate ≥" column applies to tools with free aspect ratios.
- **Meaning:** every subject comes from the finalised copy in `copy.ts` and `shame.ts`. Only the rendering style comes from the reference (see `visual-direction.md` §2).
- **Tier 1** assets are generated first. I integrate the hero and nav with them so you can judge the direction before the other 50+ images are made.

### Global decorations and UI parts

| ID | File (`/public/assets/…`) | What | Aspect | Generate ≥ | Ship | Alpha | Used in | Tier |
|---|---|---|---|---|---|---|---|---|
| TX-01 | textures/grain-jpeg.webp | Seamless grain, JPEG-crunch and dust tile | 1:1 | 1024² | 512² | O (overlay blend) | All slop sections | 1 |
| TX-02 | textures/fx-flames.webp | Horizontal wall of flames | 3:1 | 1536×512 | 1920×640 | B | Hero, footer, CTA | 1 |
| TX-03 | textures/fx-fireworks.webp | Firework bursts cluster | 1:1 | 1024² | 1024² | B | Hero, rant, petition | 1 |
| TX-04 | textures/fx-lens-flare.webp | Anamorphic lens flare with rings | 16:9 | 1536×864 | 1280×720 | B | Anatomy, wall, hero | 2 |
| TX-05 | textures/fx-sparkles.webp | Sparkle and glitter cluster | 1:1 | 1024² | 768² | B | Everywhere | 1 |
| ST-01 | stickers/starburst.webp | Textless glossy yellow-red starburst badge | 1:1 | 1024² | 512² | T | "Seen it 40x", "Caution", badges (hue-rotated per section) | 1 |
| BD-01 | borders/ribbon.webp | Textless 3D folded red ribbon banner | 6:1 | 1536×256 | 1536×256 | T | Hero subtitle, fact labels, section kickers | 1 |
| BD-02 | borders/frame-gold.webp | Black panel with bevelled gold and red double frame, uniform edges | 3:2 | 1536×1024 | 1200×800 | T (center opaque black) | Hero warnings, facts, contents | 1 |
| BD-03 | borders/frame-marquee.webp | Gold frame lined with lit bulbs, hollow center | 3:2 | 1536×1024 | 1200×800 | T (hollow) | Hero "start here" CTA box | 2 |
| BD-04 | borders/sign-hazard.webp | Yellow sign with black-yellow hazard-stripe border, flat yellow center | 3:2 | 1536×1024 | 1200×800 | T | Rant symptoms list | 2 |
| IC-01 | icons/icon-sheet.webp → sliced to icons/*.webp | 8 glossy 3D icons on a 4×2 grid: warning triangle, disgusted face, brain, calendar, clock, map pin, price tag, eyeball | 2:1 | 2048×1024 | 8 × 256² | T | Hero warnings and facts | 1 |

### Nav

| ID | File | What | Aspect | Generate ≥ | Ship | Alpha | Used in | Tier |
|---|---|---|---|---|---|---|---|---|
| NV-01 | backgrounds/nav-strip.webp | Riveted black-chrome strip with red and gold pinstripes, repeats horizontally | 8:1 band (cropped from 3:1) | 1536×512 | 1920×240 | O | `.topbar` | 1 |
| BT-01 | buttons/nav-tab.webp | Textless chrome tab, slightly angled | 3:1 | 768×256 | 384×128 | T | `.topbar__link` | 1 |
| BT-02 | buttons/nav-tab-active.webp | The same tab glowing red-hot | 3:1 | 768×256 | 384×128 | T | Active and hover link | 1 |

### Hero: "Eye Pollution. Your flyer looks like garbage."

| ID | File | What | Aspect | Generate ≥ | Ship | Alpha | Used in | Tier |
|---|---|---|---|---|---|---|---|---|
| HR-01 | backgrounds/hero-desktop.webp | Full collage scene, no lettering | 16:9 | 1792×1008 | 2400×1350 | O | `.hero` ≥ 900 px | 1 |
| HR-02 | backgrounds/hero-mobile.webp | The same scene recomposed tall | 9:16 | 1008×1792 | 1080×1920 | O | `.hero` < 900 px | 1 |
| HR-03 | illustrations/wordmark-eye-pollution.webp | "EYE POLLUTION" in 3D chrome, fire and gold | 2:1 | 1536×768 | 1800×900 | T | `h1` visual | 1 |
| HR-04 | illustrations/wordmark-garbage.webp | "GARBAGE." in molten orange-yellow 3D letters with flames | 3:1 | 1536×512 | 1800×600 | T | Hero subtitle word, footer shout | 1 |
| HR-05 | illustrations/crowd.webp | Cutout crowd strip reacting to the flyer (see the real-people rules) | 3:1 | 1536×512 | 2400×800 | T | Hero bottom edge, footer | 1 |
| HR-06 | illustrations/mascot-eye.webp | 3D cartoon sore, bloodshot eyeball mascot, fed up | 1:1 | 1024² | 768² | T | Hero, reused in petition | 1 |
| HR-07 | illustrations/printer-fire.webp | Office printer on fire spewing flyers | 1:1 | 1024² | 768² | T | Hero right flank | 2 |
| HR-08 | illustrations/eye-drops.webp | Giant glossy eye-drops bottle with flames | 2:3 | 1024×1536 | 512×768 | T | "Price: your eyesight" fact | 2 |
| HR-09 | stickers/corner-tag.webp | Textless torn red promo tag, tilted | 3:2 | 1024×683 | 768×512 | T | Hero kicker "Issue #01…" | 1 |
| BT-03 | buttons/cta-flame.webp | Textless glossy red-to-yellow 3D button wreathed in flames | 4:1 | 1536×384 | 1200×300 | T | `a.hero__cta` | 1 |
| BT-04 | buttons/cta-flame-hover.webp | The same button, brighter, bigger flames | 4:1 | 1536×384 | 1200×300 | T | `.hero__cta:hover/:focus-visible` | 1 |

### Rant: "My eyes hurt" (style skin: grand-opening blowout)

| ID | File | What | Aspect | Generate ≥ | Ship | Alpha | Used in | Tier |
|---|---|---|---|---|---|---|---|---|
| MS-01 | backgrounds/rant-desktop.webp | The editor's walk: café door, lamp post, gym window and bus stop buried in flyers, a burning guitar, a phone bursting with flyers, grand-opening balloons, no lettering | 16:9 | 1792×1008 | 2400×1350 | O | `.message` | 2 |
| MS-02 | backgrounds/rant-mobile.webp | The same scene, tall | 9:16 | 1008×1792 | 1080×1920 | O | `.message` mobile | 2 |
| MS-03 | borders/parchment.webp | Burnt-edge parchment sheet, uniform edges (9-slice) | 2:3 | 1024×1536 | 1000×1500 | T | Paragraph columns | 2 |
| MS-04 | illustrations/wordmark-my-eyes-hurt.webp | "MY EYES HURT" in star-spangled chrome | 3:1 | 1536×512 | 1500×500 | T | `#message-title` visual | 2 |
| MS-05 | illustrations/guitar-fire.webp | The rant's "guitar on fire for a garage sale" | 1:1 | 1024² | 768² | T | Rant flank | 2 |
| MS-06 | stickers/burst-quote.webp | Textless comic burst with a triple neon outline (the quote's joke) | 3:2 | 1536×1024 | 900×600 | T | Pull quote | 2 |
| MS-07 | borders/letter-card.webp | Textless "letter to the editor": envelope with a blank letter sheet | 4:3 | 1024×768 | 800×600 | T | 4 testimonials (CSS tilt and hue) | 2 |

### Wall: "Community bulletin board"

| ID | File | What | Aspect | Generate ≥ | Ship | Alpha | Used in | Tier |
|---|---|---|---|---|---|---|---|---|
| WL-01 | backgrounds/corkboard.webp | Seamless overloaded corkboard with staples and paper scraps | 1:1 | 1024² | 1024² | O | `.wall` (repeat) | 2 |
| WL-02 | illustrations/wordmark-wall-of-shame.webp | "WALL OF SHAME" neon sign with gold balloons | 3:1 | 1536×512 | 1500×500 | T | `#wall-title` visual | 2 |
| WL-03 | stickers/tape-sheet.webp → sliced | 6 tape strips and 2 pushpins on a grid | 2:1 | 2048×1024 | 8 pieces | T | Card corners | 2 |
| WL-F01 … WL-F16 | illustrations/flyers/flyer-01 … 16.webp | One complete AI flyer per `shame.ts` entry | 2:3 | 1024×1536 | 800×1200 | O | `shame[i].src` | 3 |

### Anatomy: "Anatomy of Slop", a field-guide dissection (style skin: synthwave)

| ID | File | What | Aspect | Generate ≥ | Ship | Alpha | Used in | Tier |
|---|---|---|---|---|---|---|---|---|
| AN-01 | backgrounds/anatomy-desktop.webp | Neon dissection lab in space: operating table with a flyer, magnifying glass, scalpel, specimen jars, no lettering | 16:9 | 1792×1008 | 2400×1350 | O | `.anatomy` | 2 |
| AN-02 | backgrounds/anatomy-mobile.webp | The same, tall | 9:16 | 1008×1792 | 1080×1920 | O | `.anatomy` mobile | 2 |
| AN-03 | illustrations/specimen-kava.webp | The "Kava Karaoke" specimen flyer with the 10 tropes at fixed positions | 2:3 | 1024×1536 | 1000×1500 | O | `.specimen` (hotspots overlaid) | 2 |
| AN-04 | illustrations/wordmark-anatomy.webp | "ANATOMY OF SLOP" in neon tubes on chrome | 3:1 | 1536×512 | 1500×500 | T | `#anatomy-title` visual | 2 |
| AN-05 | borders/hologram-panel.webp | Textless glowing cyan-pink hologram chart panel, uniform edges | 2:3 | 1024×1536 | 1000×1500 | T | `ol.callouts` | 2 |
| AN-06 | stickers/marker-badge.webp | Textless glossy neon-pink circle badge | 1:1 | 512² | 256² | T | `.anatomy__marker`, `.callout__num` | 2 |
| AN-07 | illustrations/astronaut.webp | Floating astronaut with a karaoke mic, sunset visor reflection | 1:1 | 1024² | 768² | T | Anatomy flank | 2 |

### Petition: "Sign the petition to end the flyer slop" (style skin: heroic charity rally)

| ID | File | What | Aspect | Generate ≥ | Ship | Alpha | Used in | Tier |
|---|---|---|---|---|---|---|---|---|
| PT-01 | backgrounds/petition-desktop.webp | A rally of cartoon eyeballs with blank placards, a sunrise breaking through clouds of flyers, brooms sweeping flyers away, no lettering | 16:9 | 1792×1008 | 2400×1350 | O | `.petition` | 2 |
| PT-02 | backgrounds/petition-mobile.webp | The same, tall | 9:16 | 1008×1792 | 1080×1920 | O | `.petition` mobile | 2 |
| PT-03 | illustrations/wordmark-sign-petition.webp | "SIGN THE PETITION" as a heroic gold-and-sky-blue rally title | 3:1 | 1536×512 | 1500×500 | T | `#petition-title` visual | 2 |
| PT-04 | borders/pledge-scroll.webp | Textless petition document, gold border, eye-shaped seal | 3:2 | 1536×1024 | 1500×1000 | T | Pledge | 2 |
| PT-05 | borders/counter-display.webp | Scoreboard display with eyeball ornaments and an empty LED screen ("Eyes saved so far") | 3:1 | 1536×512 | 1200×400 | T | `.petition__counter` (live number overlaid) | 2 |
| BT-05 | buttons/sign.webp | Textless giant 3D green-and-gold "sign" button with a pen nib | 4:1 | 1536×384 | 1400×350 | T | `button.petition__btn` | 2 |
| BT-06 | buttons/sign-active.webp | The same, pressed and glowing | 4:1 | 1536×384 | 1400×350 | T | `:hover`, `:active`, `:focus-visible`, `[aria-busy]` | 2 |
| PT-06 | illustrations/mascot-signing.webp | The HR-06 eyeball mascot signing with a giant gold pen | 1:1 | 1024² | 768² | T | Petition flank | 2 |

### Footer: "Ain't nobody reading all that garbage!"

| ID | File | What | Aspect | Generate ≥ | Ship | Alpha | Used in | Tier |
|---|---|---|---|---|---|---|---|---|
| FT-01 | backgrounds/footer.webp | Flaming dumpster and trash can overflowing with flyers, seagulls carrying flyers away, sunset, no lettering | 21:9 | 1792×768 | 2400×1030 | O | `.footer` | 2 |
| FT-02 | borders/ticker.webp | Textless chrome LED ticker strip, uniform ends | 8:1 | 1536×192 | 1600×200 | T | `.footer__bar` | 2 |

### Optional

| ID | File | What | Aspect | Ship | Alpha |
|---|---|---|---|---|---|
| SO-01 | og-image.jpg | Social share card: hero art with the wordmark | 1.91:1 | 1200×630 | O |

**Totals:**
- 52 unique generations plus 16 Wall flyers, 68 in all (69 with SO-01).
- Tier 1 is 20 assets and is enough to rebuild the nav and hero as the direction check.
- Deliberately **not** generated:
  - Separate mobile versions of the UI parts (they scale).
  - Colour variants of the starburst and ribbon (CSS `hue-rotate`).
  - Disabled button states (the button is replaced after signing).
  - Clean-theme art (the clean theme stays text-only).
