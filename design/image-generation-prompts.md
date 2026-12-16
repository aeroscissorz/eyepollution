# Image-generation prompt pack (v2)

Status: **for review**. Inventory: `asset-inventory.md`. Integration: `asset-mapping.md`. Direction: `visual-direction.md`.

**Changes in v2:**
- **Meaning:** every subject now comes from the finalised Eye Pollution copy, and only the rendering style comes from the reference.
- **Prompt order:** every prompt that puts text in the image uses the order style, then layout row by row, then a `LABELS` line quoting every word, then "no other words".

## How to use this pack

1. **Where the files go:** generate in ChatGPT (gpt-image). Save each result as `/design/incoming/<ID>.png`, for example `HR-01.png`. I handle keying, cropping, resizing and compression.
2. **Size setting:** square prompts use 1024×1024. Landscape (16:9, 2:1, 3:1, 4:1, 6:1, 8:1, 21:9) uses 1536×1024. Portrait (2:3, 9:16) uses 1024×1536. Each prompt says where the subject must sit, so I can crop to the final ratio.
3. **Transparency:** for every prompt marked "transparent", add "transparent background, PNG" in ChatGPT. If it still gives a background, the prompts already ask for flat green #00FF00, and I key that out.
4. **Pasting:** paste each **Prompt** block whole. Then send its **Avoid** line as "Avoid: …" at the end of the same message.
5. **Consistency:** for paired assets (BT-01 and BT-02, BT-03 and BT-04, BT-05 and BT-06, HR-06 and PT-06), generate the second one in the **same chat**, straight after the first, and say "edit the previous image". The shapes then match.
6. **Wrong text:** if a label comes out misspelled or extra words appear, reply in the same chat with "Fix the text: it must read exactly …". Don't regenerate from scratch.
7. **HR-05 (the crowd):** paste either the `[REAL]` or the `[KNOCKOFF]` line, not both. ChatGPT normally refuses `[REAL]`.

**Shared wording** (already written into each prompt):
- **GREEN:** "Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges."
- **BLACK:** "On a pure solid black #000000 background, nothing but light on black, no other objects."
- **NO-WORDS:** "Any flyers, signs or screens in the scene show only colourful shapes and illegible squiggles, never real words or letters."

---

## 1. Global decorations and UI parts (no text in any of them)

### TX-01 · textures/grain-jpeg.webp
- **Section:** all slop sections · **Size:** 1:1, 1024² → ship 512² · **Alpha:** opaque, `overlay` blend at about 35 % · **Integration:** repeating full-page overlay, must tile.

**Prompt:** Seamless tileable texture of mid-grey #808080 with heavy photographic film grain, JPEG compression blocking, faint dust specks, tiny scratches and subtle print banding, like a cheaply printed flyer scanned at a copy shop. Uniform across the whole tile with no focal point, no vignette and no objects. Even flat lighting, neutral grey only, medium-density noise. Square, edges wrap perfectly on all four sides.

**Avoid:** colour, objects, text, vignette, seams, large blotches, gradients.

### TX-02 · textures/fx-flames.webp
- **Section:** hero (behind the wordmark), footer, CTA · **Size:** 3:1 (from 1536×1024, flames in the bottom half) → ship 1920×640 · **Alpha:** black background, `screen` blend.

**Prompt:** A wide horizontal wall of roaring, over-the-top fire rising from the bottom edge of the frame, in the style of the flames an AI flyer generator puts behind every headline. The flames are tallest in the middle and lower at the sides, with curling tongues, flying embers and sparks drifting upward. Hot white-yellow cores at the base turn fire orange #F25C05, then deep red at the tips. Very bright, saturated, sharp cinematic detail. The flames occupy only the bottom half of the image, and the bottom edge is solid bright flame. On a pure solid black #000000 background, nothing but light on black, no other objects.

**Avoid:** smoke clouds, logs, ground, people, text, blue flames, any non-black background.

### TX-03 · textures/fx-fireworks.webp
- **Section:** hero, rant, petition · **Size:** 1:1, 1024² · **Alpha:** black, `screen`.

**Prompt:** A cluster of five overlapping firework bursts of different sizes (gold willow, red peony, white crackle, blue chrysanthemum, green ring) with long glittering trails, crackle points and light bloom, like the fireworks AI flyers add to every event. Sharp long-exposure photography, very dense in the center and thinning to the edges. On a pure solid black #000000 background, nothing but light on black, no other objects.

**Avoid:** skyline, smoke haze, stars, moon, people, text, a coloured sky.

### TX-04 · textures/fx-lens-flare.webp
- **Section:** anatomy, wall, hero · **Size:** 16:9 (from 1536×1024) → ship 1280×720 · **Alpha:** black, `screen`.

**Prompt:** An absurd anamorphic lens flare "from no known sun", the kind AI flyers add for no reason. A blinding white-cyan core sits slightly left of center with a long horizontal blue-cyan streak across the full width. A diagonal chain of hexagonal ghost rings in pink, violet and orange runs toward the lower right, with starburst diffraction around the core, a rainbow halo ring and soft bloom. Very intense. On a pure solid black #000000 background, nothing but light on black, no other objects.

**Avoid:** sun disc with a landscape, sky, clouds, objects, text.

### TX-05 · textures/fx-sparkles.webp
- **Section:** everywhere ("sparkles in your peripheral vision") · **Size:** 1:1, 1024² → ship 768² · **Alpha:** black, `screen`.

**Prompt:** A dense scatter of glittering sparkles: four-point star glints, tiny cross flares, glitter dust, a few big eight-point twinkle stars and bokeh dots, in white, gold, pale cyan and pink with glow halos. Spread across the whole frame and denser in the center. On a pure solid black #000000 background, nothing but light on black, no other objects.

**Avoid:** flat emoji stars, confetti shapes, objects, text, any non-black background.

### ST-01 · stickers/starburst.webp
- **Section:** all, for HTML badges such as "Seen it 40x" and "Caution: eye hazard" (hue-rotated per section) · **Size:** 1:1, 1024² → ship 512² · **Alpha:** transparent · **Integration:** HTML text sits in the center 55 %.

**Prompt:** A single glossy 3D promotional starburst sale badge, the classic burst from AI-generated flyers, with no text on it. It has 24 sharp spiky points and a bright lemon-yellow #FFE11A face whose center is smooth, flat and evenly lit. A thick red #D7141A outer rim has a bevelled edge, a thin white inner stroke and a heavy black outline. Glossy highlight in the upper left, a small drop shadow beneath it, straight-on view. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** any text, letters or numbers, tilt, textures in the center, green in the badge.

### BD-01 · borders/ribbon.webp
- **Section:** hero subtitle "Your flyer looks like", fact labels, section kickers · **Size:** 6:1 (from 1536×1024, ribbon centered horizontally across the middle) → ship 1536×256 · **Alpha:** transparent · **Integration:** `border-image`, 12 % slices on the left and right. The middle stretches.

**Prompt:** A single long, straight horizontal 3D ribbon banner with no text, like the banners on AI-generated event flyers. It spans 90 % of the image width across the vertical center and is only one sixth of the image height. The center band is a uniform glossy deep red #B3121B with thin bevelled gold #E8B33A top and bottom edges and a heavy black outline. Folded swallow-tail ends tuck behind at both sides in darker red. The band is perfectly uniform from 15 % to 85 % of its length. Soft top highlight, straight-on. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, crisp clean edges.

**Avoid:** text, waves or curves in the band, perspective, patterns, green.

### BD-02 · borders/frame-gold.webp
- **Section:** hero warnings ("Looks lazy!", "Disgustingly unoriginal", "Nobody checked it"), facts, contents · **Size:** 3:2, 1536×1024 → ship 1200×800 · **Alpha:** transparent outside the frame, with an opaque near-black center · **Integration:** `border-image`, 9-slice at 10 %.

**Prompt:** A rectangular promo info panel with no text. A flat matte near-black #0B0706 center fills 80 % of the area and is perfectly uniform. Around it runs a double frame: an outer bevelled shiny gold #E8B33A molding, then a thin glossy red #D7141A inner line, with small gold rivets at the four corners. The frame is the same width on all sides and the corners are identical and mirror-symmetric. Straight-on, glossy highlight on the gold. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** text, icons, perspective, filigree that varies along an edge, texture in the center, green.

### BD-03 · borders/frame-marquee.webp
- **Section:** hero "start here" box around "Read the rant" · **Size:** 3:2, 1536×1024 → ship 1200×800 · **Alpha:** transparent outside and in the hollow center · **Integration:** `border-image`, 9-slice at 12 %.

**Prompt:** A marquee-sign frame: a rectangular glossy gold #E8B33A frame lined with evenly spaced glowing warm-white light bulbs (about 14 along the long sides and 9 along the short sides), with a red #D7141A inner trim. Each bulb has a small halo. The frame band is the same width on all sides, the corners are identical, the view is straight on, and the inside is completely empty. Isolated on a perfectly flat pure chroma green #00FF00 background that also fills the hollow center, no gradient, no floor, no cast shadow, crisp clean edges.

**Avoid:** text, anything inside the frame, perspective, uneven bulb spacing, green in the frame.

### BD-04 · borders/sign-hazard.webp
- **Section:** rant "Common symptoms" list · **Size:** 3:2, 1536×1024 → ship 1200×800 · **Alpha:** transparent outside · **Integration:** `border-image`, 9-slice at 12 %, with black HTML text on yellow.

**Prompt:** A rectangular warning sign with no text. A flat, evenly lit, uniform safety yellow #FFC21A center covers 75 % of the area. A thick border of diagonal black-and-yellow hazard stripes, the same width on all sides, is outlined in black. Slightly scuffed edges, four silver bolts in the corners, straight-on. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** text, symbols, perspective, dirt in the center, green.

### IC-01 · icons/icon-sheet.webp
- **Section:** hero warnings (looks lazy, disgustingly unoriginal, nobody checked it) and facts (date, time, location, price) plus an eye · **Size:** 2:1 (from 1536×1024, grid in the middle) · **Alpha:** transparent · **Integration:** I slice it into eight 256² icons.

**Prompt:** A sprite sheet of eight separate glossy 3D icons in an over-rendered inflated-plastic emoji style. They sit on an even grid of 4 columns × 2 rows with generous empty space between them, all at the same scale and front-on. Row 1, left to right: a red-and-yellow warning triangle with an exclamation mark, a green disgusted emoji face, a pink cartoon brain with a question mark floating above it, a red tear-off calendar page with a blank face. Row 2, left to right: a gold alarm clock with no hands, a red map pin, an orange price tag on a string with a blank face, a bloodshot cartoon eyeball. Every icon has a thick black outline, glossy highlights and saturated colours. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, crisp clean edges.

**Avoid:** overlapping icons, text, numbers, grid lines, green in the icons, flat vector style.

---

## 2. Nav (no text)

### NV-01 · backgrounds/nav-strip.webp
- **Section:** `.topbar` · **Size:** from 1536×1024, cropped to an 8:1 band → ship 1920×240 · **Alpha:** opaque · **Integration:** `repeat-x`.

**Prompt:** Across the vertical middle of the image, a full-width horizontal strip one eighth of the image height: heavy riveted polished black chrome with a thin glossy red #D7141A pinstripe along its top edge and a gold #E8B33A pinstripe along its bottom edge. Evenly spaced chrome rivets run in a row, with brushed-metal reflections and a faint ember glow under the bottom edge. Perfectly uniform from left to right. Plain black above and below the strip. Straight-on, even lighting.

**Avoid:** text, logos, perspective, bends, details that vary along the length.

### BT-01 · buttons/nav-tab.webp
- **Section:** `.topbar__link` (Rant, Wall, Anatomy, Petition) · **Size:** 3:1 (from 1536×1024, tab centered) → ship 384×128 · **Alpha:** transparent · **Integration:** `border-image`, 20 % side slices.

**Prompt:** A single small 3D button tab with no text, shaped as a parallelogram slanting slightly to the right. It is about three times as wide as it is tall and fills 80 % of the image width. Its face is polished dark gunmetal chrome with a flat, uniform center, surrounded by a thin gold bevel and a heavy black outline, with a glossy highlight streak along the top. Straight-on. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, crisp clean edges.

**Avoid:** text, icons, a rounded pill shape, perspective, green.

### BT-02 · buttons/nav-tab-active.webp
- **Section:** active, hover and focus link · Same size and alpha as BT-01. Generate it in the same chat as BT-01.

**Prompt:** Edit the previous image. Keep exactly the same parallelogram tab shape, proportions, gold bevel and black outline, with no text. Make the face glow red-hot: molten red #FF2A1A shading to orange #FF7A00 at the bottom edge, a bright inner glow, a strong glossy highlight and tiny embers around the edges. The center stays flat and uniform. Same flat chroma green #00FF00 background.

**Avoid:** text, any change of shape, perspective, green on the tab.

---

## 3. Hero: "Eye Pollution. Your flyer looks like garbage."

### HR-01 · backgrounds/hero-desktop.webp
- **Section:** `.hero` at 900 px and wider · **Size:** 16:9 (from 1536×1024, keep the top and bottom 8 % unimportant) → ship 2400×1350 · **Alpha:** opaque · **Integration:** `cover`. The wordmark sits over the center-top area.

**Prompt:** **Style:** an insanely overdesigned AI-generated promo-poster background, as a dense photographic collage. Hyper-saturated, over-sharpened HDR, flames, fireworks, lightning, lens flares, sparks and slight JPEG crunch. No empty space.
**Scene (meaning: everyone's eyes are assaulted by the same garbage flyer):**
- **Left and right thirds:** a city street at night where every lamp post, wall, shop window and café door is buried under hundreds of copies of the same garish flyer, layered and peeling.
- **Mid-ground:** office printers and photocopiers spew endless streams of that same flyer into the air like confetti, and overflowing trash cans burst with crumpled copies of it.
- **Top center:** a colossal bloodshot human eyeball rises like a burning sun, red veins glowing and tears streaming, in a sky of fireworks and lightning.
- **Center, between 15 % and 60 % of the height:** darker orange smoke and embers only, to leave room for a giant headline.
- **Bottom edge:** a heap of crumpled flyers and glowing debris spills toward the viewer.

**Palette:** black, blood red #B3121B, fire orange #F25C05, mustard yellow #FFC21A, hot white highlights. Fire rim lighting and harsh flash. Any flyers, signs or screens in the scene show only colourful shapes and illegible squiggles, never real words or letters.

**Avoid:** readable text, logos, brand names, food, real people, calm areas, minimalism, flat cartoon style, watermarks, borders.

### HR-02 · backgrounds/hero-mobile.webp
- **Section:** `.hero` below 900 px · **Size:** 9:16 (from 1024×1536) → ship 1080×1920 · **Alpha:** opaque · **Integration:** the wordmark covers 8–35 % of the height. HTML panels sit from 35 % down.

**Prompt:** **Style:** an insanely overdesigned AI-generated promo-poster background, as a tall vertical dense photographic collage. Hyper-saturated HDR, flames, fireworks, lightning, lens flares, sparks and slight JPEG crunch.
**Scene (meaning: everyone's eyes are assaulted by the same garbage flyer):**
- **Top 8 %:** a colossal bloodshot eyeball rises like a burning sun, tears streaming, in a firework sky.
- **8–35 %:** darker smoke and embers, to leave room for a headline.
- **Left and right edges, all the way down:** lamp posts and walls buried under hundreds of copies of the same garish flyer.
- **Middle:** photocopiers spew flyers like confetti.
- **Bottom third:** overflowing trash cans and a mountain of crumpled flyers, darker toward the bottom.

**Palette:** black, blood red #B3121B, fire orange #F25C05, mustard yellow #FFC21A. Any flyers, signs or screens show only colourful shapes and illegible squiggles, never real words or letters.

**Avoid:** readable text, logos, food, real people, calm areas, minimalism, flat style, watermarks.

### HR-03 · illustrations/wordmark-eye-pollution.webp
- **Section:** `h1.hero__title` visual (the HTML text stays for screen readers) · **Size:** 2:1 (from 1536×1024, the logo fills the middle 90 % × 60 %) → ship 1800×900 · **Alpha:** transparent

**Prompt:** **Style:** a gigantic over-the-top 3D blockbuster promo title logo. Ultra-bold condensed slab capitals with polished chrome faces, thick bevelled gold #E8B33A face edges, a deep red #B3121B 3D extrusion, a fat black outline and an outer white stroke. Flames lick up from behind the letters, molten sparks fly off them and a lens flare glints. Glossy reflections, dramatic under-lighting, slight upward perspective.
**Layout:**
- **Row 1:** a smaller word, centered.
- **Row 2:** a huge word, twice the height of row 1, centered beneath it.

**LABELS:** row 1 reads exactly "EYE". Row 2 reads exactly "POLLUTION". Spell them E-Y-E and P-O-L-L-U-T-I-O-N. Render no other words, letters or numbers.
**Background:** isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** misspelling, extra words, taglines, script fonts, flat 2D lettering, green in the logo, a background scene.

### HR-04 · illustrations/wordmark-garbage.webp
- **Section:** `.hero__sub-word` visual and the footer shout · **Size:** 3:1 (from 1536×1024, the word fills the middle 90 % × 40 %) → ship 1800×600 · **Alpha:** transparent

**Prompt:** **Style:** an explosive 3D promo title word in heavy italic brush-marker capitals, molten glossy orange #F25C05 shading to yellow #FFC21A, with a thick black outline, a blue #236CFF offset shadow and a white outer stroke. Flames burst from the tops of the letters, molten drips run off the bottoms, and sparks and two tiny cartoon flies buzz around. The whole word tilts up 6 degrees to the right.
**Layout:**
- **Row 1:** one word, centered.

**LABELS:** it reads exactly "GARBAGE." with the full stop. Spell it G-A-R-B-A-G-E. Render no other words.
**Background:** isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** misspelling, extra words, green slime, a background, flat lettering.

### HR-05 · illustrations/crowd.webp (the only real-people slot)
- **Section:** hero bottom edge, overlapping the next section, and the footer · **Size:** 3:1 (from 1536×1024, the crowd fills the bottom 60 %) → ship 2400×800 · **Alpha:** transparent · **Integration:** decoration only, never captioned or named.

**Prompt:** **Style:** a wide photographic cutout strip in the over-sharpened, over-saturated, slightly uncanny sticker-collage look of an AI-generated poster. Each person is cut out with a thin white sticker border, and they overlap tightly with no gaps.
**Scene (meaning: the audience shaking their heads at your flyer):** a packed crowd from the chest up fills the bottom 60 % of the image. Every person reacts in pain to a blinding flyer in front of them: shaking their heads, shielding their eyes, squinting, rubbing their eyes, wearing sunglasses. One person cries, one has eye drops, one holds up a phone to film it. Fire-orange rim light from below and harsh flash.
- **[REAL]** The crowd includes the recognisable public figures Donald Trump, Elon Musk, Kanye West and Kim Kardashian, shown only reacting in this way, holding nothing and wearing nothing with text.
- **[KNOCKOFF]** The crowd includes a generic orange-tanned politician in a navy suit and red tie, a generic tech billionaire in a black T-shirt, a generic rapper in dark sunglasses and a generic glamorous influencer, none of them real individuals, plus an off-model yellow sponge-like cartoon creature and a slightly wrong yellow electric-mouse mascot.

**Background:** isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, crisp clean edges.

**Avoid:** text, signs, logos, jerseys, slogan hats, flags, people holding products, thumbs up, smiling approval, green clothing, gaps in the crowd.

### HR-06 · illustrations/mascot-eye.webp
- **Section:** hero right flank, and the base for PT-06 · **Size:** 1:1, 1024² → ship 768² · **Alpha:** transparent

**Prompt:** A 3D animated-movie-style cartoon mascot of a giant human eyeball, the zine's sore-eyed hero. It is bloodshot with red veins, a blue iris and a single tear running down, and has mirrored aviator sunglasses pushed up on top, stubby white-gloved cartoon arms rubbing one side as if it hurts and little sneakers. Its expression is overwhelmed and fed-up. Glossy subsurface render, orange and blue rim light, a few sparkles. Full body, three-quarter view. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** text, logos, gore, a realistic medical eye, green, a background.

### HR-07 · illustrations/printer-fire.webp
- **Section:** hero right flank (desktop only) · **Size:** 1:1, 1024² → ship 768² · **Alpha:** transparent

**Prompt:** A beige office photocopier photographed with harsh flash, lid open and flames bursting out of the top. A fountain of identical garish neon flyers shoots out of the output tray and arcs up and to the left, with dozens of sheets fluttering. This is the "500 copies, nobody proofread" printer. Smoke wisps and sparks. Hyper-real product-photo look, over-sharpened and saturated. The flyers show only colourful shapes and illegible squiggles, never real words or letters. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** readable text, brand logos on the printer, green, an office background.

### HR-08 · illustrations/eye-drops.webp
- **Section:** the "Price: your eyesight" fact · **Size:** 2:3 (from 1024×1536) → ship 512×768 · **Alpha:** transparent

**Prompt:** A giant glossy plastic eye-drops squeeze bottle, white with a red cap and a blank orange label, with a single heroic drop falling from the tip. It is shot like a supermarket "hero product": flames rising behind it, gold sparkles, a dramatic spotlight from above and a strong glossy reflection. Upright and centered. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** any text or brand on the label, green.

### HR-09 · stickers/corner-tag.webp
- **Section:** hero kicker "Issue #01 · A zine against AI flyer slop" (HTML text on top) · **Size:** 3:2, 1536×1024 → ship 768×512 · **Alpha:** transparent

**Prompt:** A torn paper promo tag with no text, rotated about −6 degrees and filling 80 % of the image. It is glossy red #D7141A with a flat, even center, ragged torn edges on the left and bottom, a white outer stroke and a thin yellow #FFC21A inner pinstripe, with small flames licking the top right corner. It looks like a sticker slapped onto a flyer. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, crisp clean edges.

**Avoid:** text, patterns in the center, green.

### BT-03 · buttons/cta-flame.webp
- **Section:** `a.hero__cta` ("Read the rant ↓") · **Size:** 4:1 (from 1536×1024, the button fills 90 % of the width across the middle) → ship 1200×300 · **Alpha:** transparent · **Integration:** HTML text sits in the center 70 % × 55 %.

**Prompt:** A single huge 3D promo button with no text, the "CLICK HERE NOW" button of an AI flyer. It is four times as wide as it is tall and spans 90 % of the image width across the vertical middle. It is a slightly slanted rounded-rectangle slab with a glossy candy-red #D7141A face that grades to fire orange #F25C05 at the bottom, and its center area is smooth and uniform. A thick gold #E8B33A bevelled rim, a heavy black outline and a white outer stroke surround it, with a big glossy highlight across the top half. Flames rise only from behind the top edge, with sparks and two small sparkles at the corners. Straight-on. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, crisp clean edges.

**Avoid:** text, arrows, icons, perspective, green, flames below the button.

### BT-04 · buttons/cta-flame-hover.webp
- **Section:** `.hero__cta:hover`, `:focus-visible` · Same as BT-03. Generate it in the same chat as BT-03.

**Prompt:** Edit the previous image. Keep exactly the same button shape, rim, outline and size, with no text. Power it up: the face is brighter and glowing orange-yellow #FFB000 with a strong inner glow, the flames behind the top edge are bigger and taller, there are more sparks, and electric arcs crackle along the gold rim. Same flat chroma green #00FF00 background.

**Avoid:** text, any change of shape, perspective, green on the button.

---

## 4. Rant: "My eyes hurt" (style skin: "GRAND OPENING blowout")

### MS-01 · backgrounds/rant-desktop.webp
- **Section:** `.message` at 900 px and wider · **Size:** 16:9 (from 1536×1024) → ship 2400×1350 · **Alpha:** opaque · **Integration:** the parchment columns cover the middle 60 %.

**Prompt:** **Style:** an absurdly overdesigned AI-generated "GRAND OPENING blowout" poster background, as a dense photographic collage. Hyper-saturated HDR, gold and red foil balloons, confetti cannons, fireworks, spotlights, lens flares and slight JPEG crunch.
**Scene (meaning: the editor's daily walk, where every surface shouts):**
- **Left third, top to bottom:** a café glass door and a lamp post, both plastered with layers of garish flyers, with grand-opening balloons tied to everything.
- **Right third, top to bottom:** a gym's glass wall covered in flyers, and a bus stop shelter whose ad panel is a glowing flyer.
- **Bottom right:** an acoustic guitar on fire, propped against the bus stop.
- **Bottom left:** a smartphone exploding with dozens of flyers bursting out of its screen like a firework.
- **Middle 60 % of the width:** only darker red curtain, balloons and bokeh, to leave room for text.

**Palette:** red #D21F26, white, royal blue #1F3FBF, gold #E8B33A. Any flyers, signs or screens show only colourful shapes and illegible squiggles, never real words or letters.

**Avoid:** readable text, logos, brand names, real people, flags, eagles, calm areas.

### MS-02 · backgrounds/rant-mobile.webp
- **Section:** `.message` below 900 px · **Size:** 9:16 (from 1024×1536) → ship 1080×1920 · **Alpha:** opaque

**Prompt:** **Style:** an absurdly overdesigned AI-generated "GRAND OPENING blowout" poster background, as a tall vertical dense photographic collage. Hyper-saturated HDR, foil balloons, confetti, fireworks, spotlights and lens flares.
**Scene (meaning: the editor's daily walk, where every surface shouts):**
- **Top 15 %:** a café door and a lamp post plastered with flyers, with balloons tied on.
- **Middle 15–80 %:** darker red curtain and bokeh only, to leave room for text.
- **Bottom 20 %:** a bus stop covered in flyers, an acoustic guitar on fire and a smartphone exploding with flyers.

**Palette:** red #D21F26, white, royal blue #1F3FBF, gold #E8B33A. Any flyers, signs or screens show only colourful shapes and illegible squiggles, never real words or letters.

**Avoid:** readable text, logos, real people, flags, eagles, calm areas.

### MS-03 · borders/parchment.webp
- **Section:** `.message__columns` (the 5 paragraphs) · **Size:** 2:3, 1024×1536 → ship 1000×1500 · **Alpha:** transparent outside the burnt edge · **Integration:** `border-image`, 9-slice at 9 %, with dark HTML text.

**Prompt:** A single sheet of aged parchment, straight-on and flat, with no writing, filling 90 % of the image. The center 82 % is a pale, even cream #F3E6C8 with only very faint fibre texture and no stains, so text stays readable. The edges are burnt and charred, the same width on all four sides, with glowing orange ember specks along the rim and a thin gold-foil border just inside the burn. The corners match each other. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, crisp clean edges.

**Avoid:** any writing, wax seals, folds, curling, perspective, dark stains, green.

### MS-04 · illustrations/wordmark-my-eyes-hurt.webp
- **Section:** `#message-title` visual · **Size:** 3:1 (from 1536×1024, the word fills the middle 90 % × 40 %) → ship 1500×500 · **Alpha:** transparent

**Prompt:** **Style:** a grand-opening 3D promo title. "MY EYES" is in red #D21F26 neon-tube script with a white glow. "HURT" is huge, in inflated gold-foil balloon capitals with a glossy reflection, a black outline and a white outer stroke. Confetti, a few small stars and a single tear-drop sparkle falls from the word.
**Layout:**
- **Row 1:** the smaller neon script words, left-aligned and overlapping the top of row 2.
- **Row 2:** the huge balloon word, centered.

**LABELS:** row 1 reads exactly "MY EYES". Row 2 reads exactly "HURT". Render no other words.
**Background:** isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** misspelling, extra words, a background scene, green.

### MS-05 · illustrations/guitar-fire.webp
- **Section:** rant flank ("a guitar on fire for what turns out to be a garage sale") · **Size:** 1:1, 1024² → ship 768² · **Alpha:** transparent

**Prompt:** A glossy acoustic guitar standing upright and completely engulfed in dramatic flames, shot like a heroic rock-poster product photo. A cheap paper garage-sale price sticker shaped like a small orange circle with no writing hangs from the tuning pegs. Sparks, embers, a lens flare and gold sparkles. Hyper-saturated, over-sharpened. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** text on the sticker, brand logos, hands, people, green.

### MS-06 · stickers/burst-quote.webp
- **Section:** `.pullquote` ("Nobody checked it. It got a triple neon outline anyway.") · **Size:** 3:2, 1536×1024 → ship 900×600 · **Alpha:** transparent · **Integration:** the quote sits in the center 60 % white area.

**Prompt:** A big comic-book explosion speech burst with no text. It has jagged spiky edges and a flat pure white #FFFFFF center covering 60 % of the area. Around the white sits a triple outline of hot pink, then electric cyan, then lime neon glow, with a heavy black outer outline, a slight 3D bevel and gloss, and tiny firework sparks around it. Straight-on, filling 85 % of the image. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, crisp clean edges.

**Avoid:** text, a speech tail running out of the frame, green fill.

### MS-07 · borders/letter-card.webp
- **Section:** `.testimonial` ×4 ("Letters to the editor"), tilted and hue-shifted with CSS · **Size:** 4:3, 1024×768 → ship 800×600 · **Alpha:** transparent · **Integration:** the HTML quote and name sit on the white letter area.

**Prompt:** An over-the-top "letter to the editor" card with no text: a glossy opened envelope with a gold #E8B33A foil lining and a red wax seal, and a crisp white letter sheet sliding up out of it. The white sheet covers 65 % of the image area and is completely blank, flat and evenly lit. Small sparkles, a tiny cartoon tear drop and a lipstick-red heart sticker sit on the envelope corner, with a heavy black outline around the whole thing. Straight-on. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** writing or lines on the sheet, stamps with text, addresses, perspective, green.

---

## 5. Wall: "Wall of Shame", the evidence locker

### WL-01 · backgrounds/corkboard.webp
- **Section:** `.wall` (repeating background) · **Size:** 1:1, 1024² · **Alpha:** opaque · **Must tile.**

**Prompt:** Seamless tileable photo texture of a heavily overused community corkboard under harsh fluorescent light. Warm brown cork is covered edge to edge with leftover staples, pushpin holes, torn paper scraps and ripped-off flyer corners in neon pink, lime, yellow and cyan, layered and overlapping. Faded tape residue and a few strips of yellow evidence tape with blank black stripes. Flat even lighting, medium-high density, no focal point, wraps seamlessly on all four sides. The scraps show only colour, never letters.

**Avoid:** complete flyers, readable text, the board's frame or edge, vignette, seams.

### WL-02 · illustrations/wordmark-wall-of-shame.webp
- **Section:** `#wall-title` visual · **Size:** 3:1 (from 1536×1024, the logo fills the middle 90 % × 45 %) → ship 1500×500 · **Alpha:** transparent

**Prompt:** **Style:** a gaudy evidence-locker promo title. The small words are hot-pink #FF2E9A neon script tubes, and the big word is in huge 3D gold-foil balloon capitals with a black outline and a white outer stroke. A strip of yellow-and-black police tape with blank stripes runs diagonally across the bottom corner. Camera-flash sparkles and confetti burst around it.
**Layout:**
- **Row 1:** small neon words, left-aligned.
- **Row 2:** the huge gold word, centered beneath them.

**LABELS:** row 1 reads exactly "WALL OF". Row 2 reads exactly "SHAME". The police tape has no words. Render no other words.
**Background:** isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** misspelling, text on the tape, extra words, a background, green.

### WL-03 · stickers/tape-sheet.webp
- **Section:** shame-card corners · **Size:** 2:1 (from 1536×1024, grid in the middle) · **Alpha:** transparent · **Integration:** I slice it into 8 pieces.

**Prompt:** A sprite sheet of eight separate objects on an even grid of 4 columns × 2 rows with generous empty space between them, all laid horizontally. Columns 1–3, row 1: clear glossy packing tape, neon pink duct tape, silver duct tape. Columns 1–3, row 2: clear packing tape, neon pink duct tape, yellow-and-black hazard tape with blank stripes. Each strip has torn ends and is slightly crumpled. Column 4: a shiny red plastic pushpin in row 1 and a gold pushpin in row 2, seen at an angle. Photoreal, flat even lighting. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, crisp clean edges.

**Avoid:** text on any tape, overlapping objects, green tape, grid lines.

### WL-F01 … WL-F16 · illustrations/flyers/flyer-NN.webp
- **Section:** Wall cards via `shame[i].src` · **Size:** 2:3 (1024×1536) → ship 800×1200 · **Alpha:** opaque
- **Integration:** `<img>` in `figure.shame-card--image`. The `title` stays the alt text and the HTML caption sits below.
- **Meaning:** each is the faithful re-creation of its `shame.ts` entry (kicker, title, badge and caption joke). Every label comes from `shame.ts`. The info bar uses the placeholders' existing "123 MAIN ST" and "555-0123".

**Shared style block.** Every flyer prompt below begins with it, already pasted in:
> **Style:** a complete printed portrait event flyer, viewed flat-on and filling the entire frame edge to edge with no border, in the unmistakable overdesigned style of an AI-generated ChatGPT promo poster. It uses at least five clashing fonts, triple outlines, rainbow gradients, glossy 3D chrome headline lettering, a starburst badge, lens flares and sparkles. Hyper-saturated, over-sharpened, maximum density, no empty space. Small print and icon captions are tiny illegible grey squiggles, not words.

**WL-F01 · flyer-01 · Adult Night**
**Prompt:** [Style block] Purple, hot pink, electric cyan and chrome palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** small script line.
- **Row 2 (10–35 %):** huge 3D chrome-and-neon headline.
- **Rows 3–4 (35–75 %):** one single giant glowing roller skate with flames on its wheels over a disco-ball galaxy with laser beams, and a pink-and-yellow starburst badge overlapping the skate's top right.
- **Row 5 (75–85 %):** a row of four icons with illegible captions.
- **Row 6 (85–95 %):** a dark info bar with a map-pin icon and a phone icon.
- **Row 7 (95–100 %):** illegible fine print.

**LABELS:** row 1 "Skate Station presents"; row 2 "ADULT NIGHT"; badge "16+"; info bar "123 MAIN ST" and "555-0123". Render no other words.
**Avoid:** a photo of a wall, a hand holding the flyer, a border, real brand logos, extra words.

**WL-F02 · flyer-02 · 250 Miles of Hope**
**Prompt:** [Style block] Sunset orange, magenta, galaxy purple and gold palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** script line.
- **Row 2 (10–32 %):** huge 3D gold western-style headline on two lines.
- **Rows 3–4 (32–75 %):** a glossy classic car on an endless highway into a sunset that is also a spiral galaxy, with a rainbow, doves and lens flares all at once, and a red ribbon banner across the lower part of the scene.
- **Row 5 (75–85 %):** an icon row with illegible captions.
- **Row 6 (85–95 %):** an info bar with map-pin and phone icons.
- **Row 7:** illegible fine print.

**LABELS:** row 1 "Cruising for the light"; row 2 "250 MILES OF HOPE"; ribbon "JULY 4"; info bar "123 MAIN ST" and "555-0123". Render no other words.
**Avoid:** a photo of a wall, a border, real car logos, extra words.

**WL-F03 · flyer-03 · Karaoke Night!**
**Prompt:** [Style block] Black, red, neon purple and gold palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** a yellow banner.
- **Row 2 (10–32 %):** a huge neon-tube headline with a rainbow gradient.
- **Rows 3–4 (32–75 %):** a giant chrome microphone fully engulfed in flames on a stage, with music notes, spotlights and smoke, and a starburst badge at the left.
- **Row 5:** icon row, illegible captions.
- **Row 6:** info bar with map-pin and phone icons.
- **Row 7:** illegible fine print.

**LABELS:** banner "TONIGHT ONLY!"; headline "KARAOKE NIGHT!"; badge "9PM"; info bar "123 MAIN ST" and "555-0123". Render no other words.
**Avoid:** a photo of a wall, a border, real logos, extra words.

**WL-F04 · flyer-04 · Kava?**
**Prompt:** [Style block] Jungle green, lime, magenta and gold palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** script line.
- **Row 2 (10–32 %):** a huge glowing lime-green 3D headline.
- **Rows 3–4 (32–75 %):** a coconut shell of brown kava drink in a night-time tropical jungle with tiki torches, and for no reason an astronaut floating in the top-right corner of this area. A yellow starburst badge sits at the left.
- **Row 5:** icon row, illegible captions.
- **Row 6:** a red info bar with map-pin and phone icons.
- **Row 7:** illegible fine print.

**LABELS:** row 1 "What is"; headline "KAVA?"; badge "1ST SHELL FREE"; info bar "123 MAIN ST" and "555-0123". Render no other words.
**Avoid:** a photo of a wall, a border, real logos, extra words.

**WL-F05 · flyer-05 · $20 All You Can Drink**
**Prompt:** [Style block] Magenta, purple, cyan and white palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** a ribbon banner.
- **Row 2 (10–35 %):** a huge white-and-pink chrome headline on two lines.
- **Rows 3–4 (35–75 %):** exactly four glowing cocktails in a row with splashes, two of them with whole fruit trees growing out of the glass, on a neon bar background, and a starburst badge at the top right.
- **Row 5:** icon row, illegible captions.
- **Row 6:** info bar with map-pin and phone icons.
- **Row 7:** illegible fine print.

**LABELS:** ribbon "EVERY FRIDAY"; headline "$20 ALL YOU CAN DRINK"; badge "SPECIAL!"; info bar "123 MAIN ST" and "555-0123". Render no other words.
**Avoid:** a photo of a wall, a border, alcohol brand logos, extra words.

**WL-F06 · flyer-06 · Tropical Terror Swap Meet**
**Prompt:** [Style block] Orange, teal, purple and lime palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** script line.
- **Row 2 (10–38 %):** a huge dripping horror-font headline on three lines with a tropical rainbow gradient, with palm trees growing through the letters.
- **Rows 3–4 (38–75 %):** a grinning skull wearing a flower lei above swap-meet tables piled with junk, bats, hibiscus flowers and a sunset lens flare, and a badge at the right.
- **Row 5:** icon row, illegible captions.
- **Row 6:** info bar with map-pin and phone icons.
- **Row 7:** illegible fine print.

**LABELS:** row 1 "Fear market"; headline "TROPICAL TERROR SWAP MEET"; badge "10A-4P"; info bar "123 MAIN ST" and "555-0123". Render no other words.
**Avoid:** a photo of a wall, a border, real logos, extra words.

**WL-F07 · flyer-07 · Grand Opening!**
**Prompt:** [Style block] Barn red, gold, teal and cream palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** two words in mismatched fonts separated by a bullet.
- **Row 2 (10–32 %):** a huge 3D gold-and-wood headline.
- **Rows 3–4 (32–75 %):** a red farmhouse barn glowing from inside like a spaceship, with sofas, a dining table and lamps floating around it, balloons and fireworks, and a red ribbon banner across the bottom of this area.
- **Row 5:** icon row, illegible captions.
- **Row 6:** info bar with map-pin and phone icons.
- **Row 7:** illegible fine print.

**LABELS:** row 1 "RUSTIC • MODERN"; headline "GRAND OPENING!"; ribbon "JUNE 19-21"; info bar "123 MAIN ST" and "555-0123". Render no other words.
**Avoid:** a photo of a wall, a border, real logos, extra words.

**WL-F08 · flyer-08 · Spades Game Night**
**Prompt:** [Style block] Black, emerald green, gold and red palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** a banner.
- **Row 2 (10–32 %):** a huge 3D gold casino-style headline.
- **Rows 3–4 (32–75 %):** four laughing card players around a table seen from above, playing cards exploding into the air, plates of food and a flaming spade symbol. The players' hands have slightly wrong numbers of fingers, the classic AI mistake. A starburst badge sits at the top right.
- **Row 5:** icon row, illegible captions.
- **Row 6:** info bar with map-pin and phone icons.
- **Row 7:** illegible fine print.

**LABELS:** banner "BRING YOUR A-GAME"; headline "SPADES GAME NIGHT"; badge "FREE FOOD"; info bar "123 MAIN ST" and "555-0123". Render no other words.
**Avoid:** a photo of a wall, a border, real logos, recognisable real people, extra words.

**WL-F09 · flyer-09 · Night Market**
**Prompt:** [Style block] Midnight blue, violet, gold and teal palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** script line.
- **Row 2 (10–30 %):** a huge glowing celestial-gold headline.
- **Rows 3–4 (30–75 %):** a metaphysical faire with crystals, tarot cards, a giant moon, a third eye in the sky and lanterns, with nine overlapping blank ribbon banners at different angles and one badge.
- **Row 5:** icon row, illegible captions.
- **Row 6:** info bar with map-pin and phone icons.
- **Row 7:** illegible fine print.

**LABELS:** row 1 "Mid summer"; headline "NIGHT MARKET"; badge "10% OFF"; info bar "123 MAIN ST" and "555-0123". The nine ribbons are blank. Render no other words.
**Avoid:** a photo of a wall, a border, real logos, words on the ribbons.

**WL-F10 · flyer-10 · 250th!**
**Prompt:** [Style block] Red, white, navy and gold palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** a banner.
- **Row 2 (10–32 %):** a huge red-white-blue chrome headline.
- **Rows 3–4 (32–75 %):** a small roadside gas station being scrubbed by a giant cartoon sponge and bubbles while massive fireworks explode behind it, with a starburst badge at the top left.
- **Row 5:** icon row, illegible captions.
- **Row 6:** info bar with map-pin and phone icons.
- **Row 7:** illegible fine print.

**LABELS:** banner "AMERICA TURNS"; headline "250TH!"; badge "FREE!"; info bar "123 MAIN ST" and "555-0123". Render no other words.
**Avoid:** a photo of a wall, a border, oil-company logos, flags with text, extra words.

**WL-F11 · flyer-11 · Program!**
**Prompt:** [Style block] Teal, coral, gold and cream palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** a banner.
- **Row 2 (10–30 %):** a huge 3D teal-and-gold headline.
- **Rows 3–4 (30–75 %):** exactly twelve different blank punch cards fanned out and flying through the air with coins, gift boxes and confetti, a smiling cartoon coffee cup with arms, and a ribbon banner across the bottom of this area.
- **Row 5:** icon row, illegible captions.
- **Row 6:** info bar with map-pin and phone icons.
- **Row 7:** illegible fine print.

**LABELS:** banner "NEW LOYALTY"; headline "PROGRAM!"; ribbon "STARTS NOW"; info bar "123 MAIN ST" and "555-0123". The punch cards are blank. Render no other words.
**Avoid:** a photo of a wall, a border, coffee brand logos, words on the cards.

**WL-F12 · flyer-12 · On Your Hot Dog**
**Prompt:** [Style block] Lime green, mustard yellow, red and black palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** script line.
- **Row 2 (10–32 %):** a huge green drip-font headline.
- **Rows 3–4 (32–75 %):** a giant hot dog drowning in bright green pickle sauce next to a sauce bottle glowing radioactively with light rays, with flying pickles and a starburst badge at the top right.
- **Row 5:** icon row, illegible captions.
- **Row 6:** info bar with map-pin and phone icons.
- **Row 7:** illegible fine print.

**LABELS:** row 1 "Put this"; headline "ON YOUR HOT DOG"; badge "BAD DECISIONS"; info bar "123 MAIN ST" and "555-0123". The bottle label is blank. Render no other words.
**Avoid:** a photo of a wall, a border, condiment brand logos, extra words.

**WL-F13 · flyer-13 · Boos Cruise**
**Prompt:** [Style block] Orange, purple, teal and lime palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** script line.
- **Row 2 (10–30 %):** a huge spooky orange-and-purple 3D headline.
- **Rows 3–4 (30–75 %):** a party yacht at sunset with a witch on deck, a skeleton holding a margarita and a band in white captain hats, with jack-o'-lanterns, bats and palm trees, and a ribbon banner across the bottom of this area.
- **Row 5:** icon row, illegible captions.
- **Row 6:** info bar with map-pin and phone icons.
- **Row 7:** illegible fine print.

**LABELS:** row 1 "Margaritaville"; headline "BOOS CRUISE"; ribbon "OCT 2026"; info bar "123 MAIN ST" and "555-0123". Render no other words.
**Avoid:** a photo of a wall, a border, real logos, recognisable real people, extra words.

**WL-F14 · flyer-14 · Travel Ball Team**
**Prompt:** [Style block] Royal blue, orange, white and gold palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** a banner.
- **Row 2 (10–32 %):** a huge 3D varsity-block headline with a flame trail.
- **Rows 3–4 (32–75 %):** a fierce anthropomorphic buttermilk biscuit holding a baseball bat, exploding out of a stadium with lightning, fireworks and a flaming baseball, and a shield badge at the top right.
- **Row 5:** icon row, illegible captions.
- **Row 6:** info bar with map-pin and phone icons.
- **Row 7:** illegible fine print.

**LABELS:** banner "NOW FORMING"; headline "TRAVEL BALL TEAM"; badge "8U"; info bar "123 MAIN ST" and "555-0123". Render no other words.
**Avoid:** a photo of a wall, a border, real team logos, extra words.

**WL-F15 · flyer-15 · 10K Now Open!**
**Prompt:** [Style block] Royal blue, sky blue, white and gold palette.
**Layout, top to bottom:**
- **Row 1 (0–10 %):** script line.
- **Row 2 (10–30 %):** a huge 3D blue chrome headline.
- **Rows 3–4 (30–75 %):** a crowd of joyful runners crossing a finish line, every runner with exactly the same face (the classic AI glitch), with blue ribbons, confetti, a sunrise lens flare and a city skyline, and a starburst badge at the top left.
- **Row 5:** icon row, illegible captions.
- **Row 6:** info bar with map-pin and phone icons.
- **Row 7:** illegible fine print.

**LABELS:** row 1 "Run for the blue"; headline "10K NOW OPEN!"; badge "$20"; info bar "123 MAIN ST" and "555-0123". The race bibs are blank. Render no other words.
**Avoid:** a photo of a wall, a border, sponsor logos, recognisable real people, numbers on bibs.

**WL-F16 · flyer-16 · Lost Cat!!**
**Prompt:** [Style block], but with seven different clashing fonts on one lost-pet flyer: script, western, graffiti, horror, bubble, gothic and comic. Rainbow on a purple galaxy palette.
**Layout, top to bottom:**
- **Row 1 (0–25 %):** a huge headline, each letter in a different font.
- **Rows 2–3 (25–70 %):** a fluffy orange cat photo inside a glowing heart frame with angel wings, floating in a galaxy with rainbows and sparkles, and a huge starburst badge at the bottom right.
- **Row 4 (70–85 %):** an icon row with illegible captions.
- **Row 5 (85–100 %):** a tear-off strip of eight vertical tabs.

**LABELS:** headline "LOST CAT!!"; badge "REWARD"; each of the eight tear-off tabs reads "555-0123". Render no other words.
**Avoid:** a photo of a wall, a border, real logos, extra words.

---

## 6. Anatomy: "Anatomy of Slop", a field guide that dissects one flyer

### AN-01 · backgrounds/anatomy-desktop.webp
- **Section:** `.anatomy` at 900 px and wider · **Size:** 16:9 (from 1536×1024) → ship 2400×1350 · **Alpha:** opaque

**Prompt:** **Style:** an absurdly overdesigned AI-generated synthwave poster background, dense and glowing, with heavy bloom, lens flares, chromatic aberration, sparkles and slight JPEG crunch.
**Scene (meaning: a field-guide dissection lab for flyers):**
- **Overall:** a neon laboratory floating in space. A neon magenta-and-cyan perspective grid floor recedes to a striped retro sunset, with ringed planets, a nebula and laser beams in the sky.
- **Right third:** a glowing operating table holding a crumpled flyer under a giant magnifying glass, with a neon scalpel, tweezers, specimen jars containing tiny glowing starbursts and lens flares, and hanging blank specimen tags.
- **Left 55 %:** darker, emptier deep-purple space with sparkles only, to leave room for a flyer and a list.

**Palette:** deep purple #1A0533, hot pink #FF2E9A, cyan #22E5FF, sunset yellow. Any flyers, tags or screens show only colourful shapes and illegible squiggles, never real words or letters.

**Avoid:** readable text, logos, people, gore, calm areas.

### AN-02 · backgrounds/anatomy-mobile.webp
- **Section:** `.anatomy` below 900 px · **Size:** 9:16 (from 1024×1536) → ship 1080×1920 · **Alpha:** opaque

**Prompt:** **Style:** an absurdly overdesigned AI-generated synthwave poster background, tall and vertical, with heavy bloom, lens flares, chromatic aberration and sparkles.
**Scene (meaning: a field-guide dissection lab for flyers):**
- **Top 15 %:** ringed planets, laser beams and a giant magnifying glass.
- **Middle 15–85 %:** darker deep-purple space with sparkles only, to leave room for content.
- **Bottom 15 %:** a neon grid floor with a glowing operating table holding a crumpled flyer, a neon scalpel and specimen jars of tiny glowing starbursts.

**Palette:** deep purple #1A0533, hot pink #FF2E9A, cyan #22E5FF, sunset yellow. Any flyers or tags show only colourful shapes and illegible squiggles.

**Avoid:** readable text, logos, people, gore, calm areas.

### AN-03 · illustrations/specimen-kava.webp (the dissection specimen)
- **Section:** `.specimen` · **Size:** 2:3 (1024×1536) → ship 1000×1500 · **Alpha:** opaque
- **Integration:** the 10 `data-trope` hotspots are positioned over this image by percentage, so the layout is required. I measure the final positions after generation. Every label is from `copy.anatomy.specimen`.

**Prompt:** **Style:** a complete printed portrait event flyer, viewed flat-on and filling the entire frame edge to edge with no border, in the unmistakable overdesigned style of an AI-generated ChatGPT promo poster. Hyper-saturated, glossy, over-sharpened, maximum density. The background is a neon purple galaxy with palm trees and sparkles. Palette: deep purple, hot pink, cyan, sunset yellow and lime.
**Layout, top to bottom, with each element in exactly this zone:**
- **Row 1 (4–10 % height, centered):** one line in a curly gold script font.
- **Top-left corner (5–30 % width, 8–22 % height):** a huge blinding cyan-white lens flare with rainbow rings.
- **Row 2 (12–30 %):** one giant word in fat 3D letters with a full rainbow gradient running pink to yellow to cyan.
- **Row 3 (30–42 %):** one word in comic letters with a triple outline of black, then white, then neon green.
- **Left (5–35 % width, 42–58 % height):** a yellow-and-red starburst badge.
- **Right (62–95 % width, 40–65 % height):** an astronaut in a white spacesuit, floating for no reason and holding a coconut shell.
- **Row 4 (60–67 %):** a red ribbon banner.
- **Row 5 (68–78 %):** a row of four glossy emoji icons (microphone, coconut shell, music notes, gift box), each with a very small caption under it.
- **Row 6 (80–88 %):** a block of microscopic illegible grey fine print.
- **Row 7 (90–98 %):** a dark info bar with a map-pin icon, an address, a phone icon and a phone number.

**LABELS:**
- Row 1: "Mackenzie's Light Presents".
- Row 2: "KAVA".
- Row 3: "KARAOKE!".
- Starburst: "BEST SELECTION!".
- Ribbon: "JULY 4TH 2026".
- Icon captions, left to right: "Karaoke all night", "Shell is on us", "Thousands of songs", "Limited giveaways".
- Info bar: "1198 Edgewood Ave S" and "352-423-12311".
- The fine print is not words.

Render no other words.

**Avoid:** misspelling, moving elements out of their zones, extra words, a photo of a wall, a border, real logos, a visible face inside the astronaut's helmet.

### AN-04 · illustrations/wordmark-anatomy.webp
- **Section:** `#anatomy-title` visual · **Size:** 3:1 (from 1536×1024, the logo fills the middle 90 % × 45 %) → ship 1500×500 · **Alpha:** transparent

**Prompt:** **Style:** a synthwave field-guide title. The small words are glowing cyan #22E5FF neon-tube capitals. The big word is huge 3D chrome capitals with a hot pink #FF2E9A to sunset-yellow gradient reflection, a purple extrusion, a black outline, a white outer stroke and a laser-grid reflection in the chrome. A tiny neon scalpel cuts across the top of the big word, with sparkles and a small lens flare.
**Layout:**
- **Row 1:** the small neon words, left-aligned.
- **Row 2:** the huge chrome word beneath them.

**LABELS:** row 1 reads exactly "ANATOMY OF". Row 2 reads exactly "SLOP". Render no other words.
**Background:** isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** misspelling, extra words, a background scene, green.

### AN-05 · borders/hologram-panel.webp
- **Section:** `ol.callouts` (the 10 trope callouts) · **Size:** 2:3, 1024×1536 → ship 1000×1500 · **Alpha:** transparent outside · **Integration:** `border-image`, 9-slice at 8 %, with white HTML text.

**Prompt:** A tall rectangular holographic specimen-chart panel with no text, filling 90 % of the image. A flat, uniform, dark translucent deep purple #1A0533 center covers 85 % of the area. A glowing cyan #22E5FF border line with hot pink #FF2E9A corner brackets runs the same width on all sides, with tiny tick marks along the edges, scanline shimmer only on the border and a faint glow halo. The corners are identical, straight-on. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, crisp clean edges.

**Avoid:** text, numbers, charts in the center, perspective, green.

### AN-06 · stickers/marker-badge.webp
- **Section:** `.anatomy__marker`, `.callout__num` (HTML numbers 1–10 on top) · **Size:** 1:1, 1024² → ship 256² · **Alpha:** transparent

**Prompt:** A single glossy 3D circular badge with no text, like a candy button, filling 80 % of the image. Its face is a flat, evenly coloured hot pink #FF2E9A, with a thick cyan #22E5FF bevelled neon ring, a black outline, a strong glossy highlight in the upper left and a small sparkle on the rim. Straight-on. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, crisp clean edges.

**Avoid:** text, numbers, icons, perspective, green.

### AN-07 · illustrations/astronaut.webp
- **Section:** anatomy flank, trope 10 "Unrelated astronaut" ("It is a kava bar. Why is he here.") · **Size:** 1:1, 1024² → ship 768² · **Alpha:** transparent

**Prompt:** A photoreal astronaut in a plain white spacesuit with no flags or patches, floating weightlessly at a jaunty angle, holding a sparkling karaoke microphone in one hand and a coconut-shell cup in the other. His gold visor reflects a synthwave sunset and a neon grid. Pink and cyan rim light, small sparkles around him. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** text, flags, patches, logos, a face visible through the visor, green.

---

## 7. Petition: "Sign the petition to end the flyer slop" (style skin: heroic charity-rally poster)

### PT-01 · backgrounds/petition-desktop.webp
- **Section:** `.petition` at 900 px and wider · **Size:** 16:9 (from 1536×1024) → ship 2400×1350 · **Alpha:** opaque

**Prompt:** **Style:** an absurdly overdesigned AI-generated heroic charity-rally poster background, as a dense photographic collage. Hyper-saturated HDR, god rays, a rainbow, doves, lens flares, confetti and slight JPEG crunch.
**Scene (meaning: the eyes of the world unite to end flyer slop):**
- **Left and right thirds:** a cheering rally of hundreds of cartoon eyeballs with tiny arms, many wearing sunglasses, raising blank protest placards and pens high.
- **Top:** a sunrise breaks dramatically through storm clouds made of swirling flyers, and a rainbow and doves burst out of it.
- **Bottom edge:** giant brooms and leaf blowers sweep piles of flyers away.
- **Center 50 %:** a softer, darker blue sky with god rays only, to leave room for a pledge, a counter and a button.

**Palette:** sunrise gold #FFC21A, sky blue #2E8BFF, white, fresh green #2ECC71, with warm orange light. Every placard is blank, and flyers show only colourful shapes and illegible squiggles, never real words or letters.

**Avoid:** readable text, words on placards, logos, real people, political symbols, flags, calm areas.

### PT-02 · backgrounds/petition-mobile.webp
- **Section:** `.petition` below 900 px · **Size:** 9:16 (from 1024×1536) → ship 1080×1920 · **Alpha:** opaque

**Prompt:** **Style:** an absurdly overdesigned AI-generated heroic charity-rally poster background, tall and vertical, with hyper-saturated HDR, god rays, a rainbow, doves, lens flares and confetti.
**Scene (meaning: the eyes of the world unite to end flyer slop):**
- **Top 15 %:** a sunrise breaks through storm clouds made of swirling flyers, with a rainbow and doves.
- **Middle 15–80 %:** a softer, darker blue sky with god rays only, to leave room for content.
- **Bottom 20 %:** a cheering rally of cartoon eyeballs in sunglasses raising blank placards and pens, with brooms sweeping flyers away.

**Palette:** sunrise gold #FFC21A, sky blue #2E8BFF, white, fresh green #2ECC71. Placards are blank, and flyers show only shapes and squiggles.

**Avoid:** readable text, words on placards, logos, real people, political symbols, flags.

### PT-03 · illustrations/wordmark-sign-petition.webp
- **Section:** `#petition-title` visual · **Size:** 3:1 (from 1536×1024, the logo fills the middle 90 % × 45 %) → ship 1500×500 · **Alpha:** transparent

**Prompt:** **Style:** a heroic charity-rally 3D title. The small words are white brush-script capitals with a sky-blue glow. The big word is huge 3D polished gold capitals with a sky-blue #2E8BFF extrusion, a black outline, a white outer stroke and god rays bursting from behind it. A tiny dove sits on the last letter, with sparkles and a small rainbow arc behind it.
**Layout:**
- **Row 1:** the small brush words, left-aligned.
- **Row 2:** the huge gold word beneath them.

**LABELS:** row 1 reads exactly "SIGN THE". Row 2 reads exactly "PETITION". Render no other words.
**Background:** isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, the whole subject inside the frame with a 6% margin, crisp clean edges.

**Avoid:** misspelling, extra words, a background scene, green.

### PT-04 · borders/pledge-scroll.webp
- **Section:** the pledge ("I, the undersigned pair of eyeballs…", HTML text on top) · **Size:** 3:2, 1536×1024 → ship 1500×1000 · **Alpha:** transparent outside · **Integration:** `border-image`, 9-slice at 10 %.

**Prompt:** A blank official petition document with no text, straight-on and flat, filling 90 % of the image. A flat, even cream #F6EDD3 center covers 78 % of the area with only a faint watermark pattern of tiny eyes. An ornate shiny gold #E8B33A border runs the same width on all sides with identical corners and a thin sky-blue inner line. A glossy gold seal shaped like an eye, with blue ribbons, sits in the bottom-right corner over the border. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, crisp clean edges.

**Avoid:** any text, signatures, writing lines, perspective, a seal in the center, green.

### PT-05 · borders/counter-display.webp
- **Section:** `.petition__counter` ("Eyes saved so far" plus the live HTML count) · **Size:** 3:1 (from 1536×1024, the display fills the middle 90 % × 35 %) → ship 1200×400 · **Alpha:** transparent

**Prompt:** A big glossy stadium-scoreboard style display with no digits or text. A wide rectangle of polished chrome and gold has a rim of chasing white and sky-blue marquee bulbs, and two small glossy cartoon eyeballs sit on top as ornaments. Inside is a flat, uniform, empty glossy black LED screen covering 70 % of the area, with a faint grid of unlit dots. Glossy highlight, straight-on. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, crisp clean edges.

**Avoid:** digits, text, symbols on the screen, perspective, green.

### BT-05 · buttons/sign.webp
- **Section:** `button.petition__btn` ("Sign to end the slop →") · **Size:** 4:1 (from 1536×1024, the button fills 90 % of the width across the middle) → ship 1400×350 · **Alpha:** transparent · **Integration:** HTML text sits in the center 75 % × 55 %. The real `<button>` keeps focus, the disabled state and `aria-busy`.

**Prompt:** A single giant 3D promo push-button with no text, the hero button of a charity-rally flyer. It is four times as wide as it is tall and spans 90 % of the image width across the vertical middle. It is a wide rounded-rectangle slab with a glossy fresh green #2ECC71 face grading to deeper green at the bottom, and its center is smooth and uniform. A thick polished gold #E8B33A bevelled rim, a heavy black outline and a white outer stroke surround it. A big glossy highlight sweeps across the top half, and a giant gold fountain-pen nib pokes out from behind the right end, with small sparkles at the top corners. Straight-on. Isolated on a perfectly flat pure chroma green #00FF00 background, no gradient, no floor, no cast shadow on the background, crisp clean edges. Keep the button face clearly a different, deeper green than the background.

**Avoid:** text, symbols, perspective, a face the same colour as the background.

> **Keying note:** the button face is green, so if ChatGPT doesn't give a transparent background, use magenta #FF00FF instead of #00FF00 for BT-05 and BT-06.

### BT-06 · buttons/sign-active.webp
- **Section:** `.petition__btn:hover`, `:active`, `:focus-visible`, `[aria-busy=true]` · Same as BT-05. Generate it in the same chat as BT-05.

**Prompt:** Edit the previous image. Keep exactly the same button shape, rim, outline, pen nib and size, with no text. Make it pressed and triumphant: the face glows bright mint-white with a strong inner light, god rays and confetti burst from behind it, a small rainbow arcs over the top, and there are sparkles everywhere. Same background as before.

**Avoid:** text, any change of shape, perspective.

### PT-06 · illustrations/mascot-signing.webp
- **Section:** petition flank ("the undersigned pair of eyeballs") · **Size:** 1:1, 1024² → ship 768² · **Alpha:** transparent · **Integration:** must match HR-06, so generate it in the same chat after HR-06.

**Prompt:** Edit the previous image of the eyeball mascot. Keep the same character design: a giant bloodshot human eyeball with a blue iris, mirrored aviators pushed up, white-gloved cartoon arms and little sneakers. Now a second identical eyeball mascot stands beside it, making a pair. Together they proudly sign a blank golden scroll with one giant gold fountain pen, with tears of joy, gold sparkles and a spotlight. Glossy render, full bodies, three-quarter view. Same flat chroma green #00FF00 background.

**Avoid:** text on the scroll, gore, a background, green.

---

## 8. Footer: "Ain't nobody reading all that garbage!"

### FT-01 · backgrounds/footer.webp
- **Section:** `.footer` · **Size:** 21:9 (from 1536×1024, keep the top and bottom 15 % unimportant) → ship 2400×1030 · **Alpha:** opaque · **Integration:** HTML text and the ticker sit across the middle band.

**Prompt:** **Style:** an absurdly overdesigned AI-generated poster background, as a dense photographic collage. Hyper-saturated HDR, flames, embers, lens flare and slight JPEG crunch.
**Scene (meaning: nobody reads that garbage, it all ends up in the bin):**
- **Right third:** a gigantic dumpster overflowing with thousands of crumpled garish flyers, on fire.
- **Left third:** more flyers blow out of an overflowing trash can, and seagulls fly off carrying flyers away.
- **Behind:** a dramatic orange-magenta sunset sky with toxic lime #9BFF2E smoke.
- **Middle horizontal band (35–65 % of the height):** darker sky and smoke only, to leave room for text.

**Palette:** sunset orange, magenta, toxic lime, black. Flyers show only colourful shapes and illegible squiggles, never real words or letters.

**Avoid:** readable text, logos, people, calm areas.

### FT-02 · borders/ticker.webp
- **Section:** `.footer__bar` ("1198 Your Retina Ave · 1-800-MY-EYES · Admission: your sanity" in HTML on top) · **Size:** 8:1 (from 1536×1024, the strip spans the middle) → ship 1600×200 · **Alpha:** transparent · **Integration:** `border-image`, 8 % end slices.

**Prompt:** A long horizontal chrome LED news-ticker strip with no text, spanning 95 % of the image width across the vertical middle and one eighth of the image height. It is a flat, uniform, empty black LED panel with faint amber unlit dots, framed by polished chrome top and bottom rails with a thin toxic lime #9BFF2E pinstripe, and rounded chrome end caps with a small hazard-stripe detail. Perfectly uniform along its length, straight-on. Isolated on a perfectly flat pure magenta #FF00FF background, no gradient, no floor, no cast shadow on the background, crisp clean edges.

**Avoid:** text, characters, perspective, magenta on the strip.

---

## 9. Optional

### SO-01 · og-image.jpg
I composite it from HR-01, HR-03 and HR-04 once they exist (1200×630), so nothing needs to be generated.
