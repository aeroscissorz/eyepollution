# 👁️ EYE POLLUTION

A satirical one-page website about the ugly AI-generated event flyers that are now on every lamp post. In its default "slop" theme, every section looks like a different overdesigned AI flyer: a fire-and-chrome hero, a red "grand opening" curtain for the rant, a corkboard Wall of Shame, a rainbow charity rally for the petition, and a flaming dumpster for the footer. The artwork is generated images (see [Artwork](#artwork)). All text, links and buttons are real HTML on top of textless art. Visitors scroll through the rant and the Wall of Shame, then sign a petition with a live, shared counter. Signing counts the signature. Turning the site clean after signing (the "unslop") sits behind a feature flag and is off for now; see [Feature flags](#feature-flags).

Stack: Vite + TypeScript + GSAP (ScrollTrigger), self-hosted fonts, Supabase for the counter. No framework.

Fonts (all via `@fontsource`): Anton for oversized display type, Archivo Black for bold supporting headings, Barlow Condensed for compact information and body text, Permanent Marker for hand-written notes, Inter for the clean theme. Pacifico, Rye, Bangers, and Creepster appear only inside the fake AI flyers.

Styles, in load order (`src/main.ts`):
- `tokens.css`: palette, fonts and shared variables.
- `poster.css`, `exhibits.css`, `collage.css`: base layout, the CSS placeholder flyers, stickers, notes and the unslop overlay.
- `slop-v3.css`: the generated-art theme, scoped to `html[data-theme='slop']`.
- `legacy-hero.css`: nav and hero layout rules the clean theme still uses.
- `clean.css`: the post-signing theme.

## Interaction

- **Rant:** the first paragraphs show by default. "Read the full rant" opens the rest, plus the symptoms and testimonials.
- **Wall of Shame:** a horizontal carousel. Scroll or swipe it, use the prev/next buttons, or focus the track and use the arrow keys.
- **Sound:** the "AI video" ding is synthesised with Web Audio in `src/lib/sound.ts`, so there are no audio files. Section titles ding as they scroll in, anchor links pop, and signing plays a chime. Nothing plays until the visitor first clicks or presses a key. The Sound button in the top bar mutes it, and the choice is saved under `eyepollution:sound`.

## Run locally

```powershell
npm install
copy .env.example .env    # then fill in the two Supabase values (optional)
npm run dev
```

Without Supabase values the site still works. The counter shows "Counter offline", and signing still triggers the unslop.

To sign again, clear `localStorage` for the site (DevTools → Application → Local Storage → delete `eyepollution:signed`).

## Feature flags

Flags are build-time environment variables, read in `src/features.ts` (and in the pre-paint script in `index.html`).

| Variable | Default | What it does |
|---|---|---|
| `VITE_FEATURE_UNSLOP` | `false` | `true`: signing runs the 10-second unslop, shows the thank-you, and that browser stays on the clean theme on later visits. `false`: everyone always sees the slop theme; signing only counts and replaces the button with the signed note. |

Set it in `.env` (or the host's build settings) and rebuild.

## Supabase setup

1. Create a project at https://supabase.com.
2. Open **SQL Editor**, paste `supabase/migrations/001_petition.sql`, and run it. The migration can safely be run again.
3. Optional check: paste `supabase/tests/petition.sql` and run it. It should end with the notice `ALL PETITION TESTS PASSED`. It runs inside a transaction that is rolled back, so it leaves no data behind.
4. Open **Project Settings → API** and copy the Project URL and the `anon` public key into `.env`:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
   The anon key is meant to be public. Never use the `service_role` key here.

How the counting works:
- Each browser gets a random ID in `localStorage`. Each ID counts once.
- The browser also computes a device fingerprint (audio, WebGL, canvas, Intl, and navigator values, following [this article](https://royfish.dev/fingerprints-are-the-new-cookies)) and sends only its SHA-256 hash. At most 3 signatures count per hash. That limit allows a few identical devices but stops endless signing from private windows.
- The public can only read the counter row. The only write path is the `sign_petition` RPC, a `security definer` function that enforces both rules. Signatures cannot be read publicly.
- The counter streams to every open tab through Supabase Realtime.

## Adding real flyers to the Wall of Shame

Put images in `public/shame/` (WebP, about 600 px wide, is best) and add `src` to entries in `src/data/shame.ts`:

```ts
{ src: '/shame/karaoke.webp', title: 'Karaoke Night flyer', caption: 'The microphone is on fire.' }
```

Entries without `src` render as placeholder flyers. An entry with `art: 'flyer-NN'` shows the generated flyer `public/assets/illustrations/flyers/flyer-NN.webp` in the slop theme. The clean theme always shows the plain text card.

## Artwork

The slop theme's images live in `public/assets/` (backgrounds, borders, buttons, icons, illustrations, stickers, textures), listed with their source IDs in `public/assets/manifest.json`. They were generated from the prompt pack in `design/image-generation-prompts.md`. The real people in the hero crowd are never named and say nothing.

To regenerate or add an image:

```powershell
node design/generate.mjs --ids WL-F16          # Codex CLI (default); writes design/incoming/WL-F16.png
node design/generate.mjs --tier 3 --dry-run    # print the prompts without generating
node design/process.mjs                        # converts design/incoming/*.png to WebP in public/assets/
```

`generate.mjs` skips images that already exist unless you pass `--force`. `--engine gemini` uses the Gemini API instead, with `GEMINI_API_KEY` in `.env.local` (this needs a paid tier; the free tier has no image quota).

The Lost Cat!! flyer (WL-F16) has not been generated yet, so it still uses the CSS placeholder.

## Editing text

All copy (hero, rant, testimonials, tropes, petition, thank-you, footer) lives in `src/content/copy.ts`. Wrap words in `*asterisks*` to get a marker highlight.

## Tests

```powershell
npm test            # unit tests (Vitest + jsdom)
npm run test:e2e    # Playwright, Supabase mocked: signing with the unslop off, plus a full-page render
$env:VITE_FEATURE_UNSLOP="true"; npm run test:e2e   # also runs sign -> 10s unslop -> thank-you -> reload stays clean
```

The first e2e run needs `npx playwright install chromium`.

## Deploy

```powershell
npm run build       # outputs static files to dist/
```

Upload `dist/` to any static host. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as build-time environment variables in the host's dashboard.

- **Vercel / Netlify:** build command `npm run build`, output directory `dist`.
- **Cloudflare Pages:** framework preset "Vite", output directory `dist`.

## Accessibility notes

- No strobing. Every loop is slow (2.5 s or longer), which stays under the WCAG 2.3.1 flash limit.
- With `prefers-reduced-motion`, scroll animations are off and the unslop is a 1-second fade.
- Decorative elements are `aria-hidden`. The petition status uses a live region.
