# Eye Pollution: visual direction (v3, "AI flyer overload")

Status: **for review**. No frontend code has been changed for this direction yet.

## 1. Concept

The site is a stack of the worst AI-generated promotional flyers ever made, and each one is about Eye Pollution's own message. Each section is styled as a different flyer genre, made by the same tireless, tasteless machine. The style reference is the "Arby's Takeover" flyer, along with the genres collected in 404 Media's "These Are the Worst ChatGPT Flyers You've Sent Us": restaurant table cards, municipal event posters, community fundraisers, beer ads with wrong logos and garage sales. Only the style is taken from them. None of their subjects or text are.

The joke has to be visible in the first second. Too many headlines compete, the lettering is chrome and on fire, sparkles and lens flares come from nowhere, nobody explains the cutouts, and there is no empty space.

The Eye Pollution identity, all copy in `src/content/copy.ts`, the petition, the live counter, the 10-second "unslop" and the clean theme all stay. Only the slop theme's visual layer is replaced.

## 2. Meaning stays, style changes

The style comes from the reference: overdone AI-flyer rendering. The **meaning** is the one we finalised in `copy.ts`. Every image must show something that section actually says, drawn as if an AI flyer generator had made it. No image may introduce a topic the copy doesn't have (no fast-food takeover, no casino, no patriotism, no unrelated celebrities endorsing things).

Each section gets its own palette so the sections clash with each other on purpose, but the subject of every image comes from that section's copy.

| Section | What it means (from `copy.ts`) | What the images show | Style skin and palette |
|---|---|---|---|
| Nav | "Eye Pollution · Issue 01", the zine's table of contents | Chrome strip and tabs only | Grand-opening chrome: black, chrome, red, gold |
| Hero `#top` | "Eye Pollution. Your flyer looks like garbage." Audiences shake their heads at the same flyer made from the same prompt. Warnings: looks lazy, disgustingly unoriginal, nobody checked it. Fake facts: February 30nd, 4 – ?, every lamp post, price: your eyesight | A street where every lamp post, wall and window is buried under identical garish flyers. Printers spew copies of the same flyer. Trash cans overflow with them. A giant bloodshot eye glares over it all. A crowd shields its eyes. Eye drops are the "price" | Blockbuster flames: black, blood red #B3121B, fire orange #F25C05, mustard #FFC21A |
| Rant `#message` | "My eyes hurt." The editor's walk past the café door, the lamp post, the gym's glass wall and the WhatsApp group. Eleven fonts, a lens flare from no known sun, a guitar on fire for a garage sale. "Everything is a GRAND OPENING." Symptoms list, letters to the editor | That walk: a café door, a lamp post, a gym window and a bus stop all covered in flyers, a phone bursting with flyers, the burning guitar from the garage-sale flyer, "grand opening" balloons on everything | "GRAND OPENING blowout": red, white, royal blue, gold, balloon foil |
| Wall `#wall` | "Wall of Shame", an evidence locker of faithful re-creations of real sightings | An overloaded corkboard with the 16 flyers from `shame.ts`, tape, pins and evidence tape | Fluorescent bulletin board; each flyer has its own palette |
| Anatomy `#anatomy` | "Anatomy of Slop", a field guide that dissects one flyer (Kava Karaoke) into its 10 tropes | The specimen flyer laid out for dissection: neon lab table, magnifying glass, scalpel, specimen labels, the "unrelated astronaut" | Synthwave karaoke: deep purple #1A0533, hot pink #FF2E9A, cyan #22E5FF |
| Petition `#petition` | "Sign the petition to end the flyer slop." The pledge is from "the undersigned pair of eyeballs". "Eyes saved so far" | A heroic rally of cartoon eyeballs wearing sunglasses and holding blank protest signs, a sunrise breaking through clouds of flyers, flyers being swept away. A glowing pledge scroll and pen | Over-the-top charity-rally poster: sunrise gold, sky blue, white, green |
| Footer | "Ain't nobody reading all that garbage!" | A flaming dumpster overflowing with flyers | Dumpster-fire sunset: orange, magenta, toxic lime #9BFF2E, black |
| Clean theme | Unchanged: calm Inter page | No images (every generated asset is hidden) | Unchanged |

## 3. Typography system

There are two layers, and they never swap roles.

1. **Generated wordmarks** are images: 3D chrome, flaming, neon or gold lettering for the big display words "EYE POLLUTION", "GARBAGE.", "MY EYES HURT", "WALL OF SHAME", "ANATOMY OF SLOP" and "SIGN THE PETITION". The real HTML heading text stays in the DOM as screen-reader text, so headings, tests and SEO are unchanged. If a generator misspells a wordmark, regenerate it. Don't ship a misspelled heading.
2. **HTML text** carries everything functional or long: paragraphs, buttons, nav, facts, the counter, captions and callouts. It is set in the fonts already installed, mixed deliberately the way AI flyers mix them:
   - Anton and Archivo Black for shouty heavy caps.
   - Barlow Condensed 800/900 italic for skewed promo lines (the "THIS WEEKEND ONLY!" look).
   - Bangers for comic callouts.
   - Rye for western drama.
   - Pacifico for "script for the vibe".
   - Creepster for the footer horror.
   - Permanent Marker for annotations.

CSS gives HTML text thick black strokes, hard drop shadows and glows, which is standard text styling and doesn't redraw any asset.

Text inside generated artwork may be garbled. On flyers and backgrounds that's part of the satire (see the Wall flyers). No information the reader needs may exist only inside an image.

## 4. Real people, brands and characters

I'm following your decision with these limits, which keep it satire and not fabrication:

- Real public figures appear only as **cutout reaction crowds** (HR-05): cheering, screaming or shielding their eyes from the flyer. They are never captioned and never named in on-page text. They are never shown endorsing, attending, performing at or paying for anything ("guest appearance by", "live performance by" or giant cheques are out). Your own rule was "no invented endorsements", and a named guest line on an event flyer is one.
- **Excluded:** figures whose inclusion only works as a reference to criminal allegations (for example Bill Cosby, O.J. Simpson, Sean Combs and Jeffrey Epstein from the reference). Also excluded are the reference's "All money will go to Israel" line, MAGA merchandise and the sports-jersey giveaway. None of these are Eye Pollution content, and the first two add a political or ethnic target the satire doesn't need.
- **Brands and characters:** the reference's brands (Arby's, Long John Silver's, McDonald's) are not Eye Pollution content, so they are not used. Fictional characters get two variants in the prompts: `[REAL]`, which names the character, and `[KNOCKOFF]`, an off-model "AI bootleg" such as "a yellow sponge-like cartoon creature". The knockoff is the default. It is closer to what AI flyers actually produce, and it avoids trademark takedowns on a public site. Swap in `[REAL]` if you accept that risk.
- Add a footer line: "Parody. Nobody pictured endorses this, or anything." It needs your approval because it's new copy.
- Practical note: OpenAI, Gemini and some Midjourney settings refuse named real people. The `[KNOCKOFF]` variant ("generic tech billionaire in a black T-shirt") is the fallback when a tool refuses.

## 5. Production rules for generated art

- **Prompts with text in them** follow a fixed order: style constraints first, then the layout row by row, then a `LABELS` line that quotes every word verbatim, followed by "render no other words". Loosely described boxes make the generator invent its own labels. Text in images is always Eye Pollution copy or `shame.ts` copy.

- **Transparency:** if the tool supports a native alpha channel (gpt-image-1 `background: transparent`), use it. Otherwise generate on flat chroma green `#00FF00` with no cast shadow on the background, and I key it out. Use flat magenta `#FF00FF` for green subjects.
- **Glow effects** (flames, sparkles, flares, fireworks) are generated on pure black `#000000` and composited with `mix-blend-mode: screen`. They don't need transparency.
- **Textless UI art:** buttons, ribbons, frames, badges and panels have no text in them. HTML text sits on top.
- **Readability:** long text always sits on an opaque generated surface (parchment, pledge scroll, hologram panel, gold frame), never directly on busy artwork. WCAG AA contrast is checked on the final build.
- **Delivery:** save raw outputs to `/design/incoming/` named `<ASSET-ID>.png` (for example `HR-01.png`). I crop, key, resize, convert to WebP/AVIF and place them in `/public/assets/...`.
- **Budget:** about 6 MB total over the wire. Hero backgrounds are 400 KB or less. Below-the-fold images are lazy-loaded.
- **Unslop compatibility:** every decorative image gets `slop-deco` and `aria-hidden="true"`, so the existing 10-second timeline knocks it off the page and `clean.css` hides it.

## 6. It must not look like

A SaaS app, an AI dashboard, an agency site, an editorial site, generic brutalism, or a normal website with stickers on it. It also shouldn't look like the previous navy photocopy-zine direction, which is retired.
