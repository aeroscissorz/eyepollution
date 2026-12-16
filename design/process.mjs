// Turns design/incoming/*.png into shippable WebP under public/assets/ + manifest.json.
// Usage: node design/process.mjs
import sharp from 'sharp';
import { mkdirSync, writeFileSync, statSync, existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';

const IN = 'design/incoming';
const OUT = 'public/assets';

// id -> { file, section, purpose, alpha, max (longest edge), crop?, kind? }
const JOBS = [
  { id: 'TX-01', file: 'textures/grain-jpeg', section: 'global', purpose: 'grain overlay', alpha: false, max: 1024 },
  { id: 'TX-02', file: 'textures/fx-flames', section: 'hero', purpose: 'flame FX (screen blend)', alpha: false, max: 1536 },
  { id: 'TX-03', file: 'textures/fx-fireworks', section: 'hero', purpose: 'fireworks FX (screen blend)', alpha: false, max: 1024 },
  { id: 'TX-05', file: 'textures/fx-sparkles', section: 'hero', purpose: 'sparkle FX (screen blend)', alpha: false, max: 1024 },
  { id: 'ST-01', file: 'stickers/starburst', section: 'hero', purpose: 'starburst sticker', alpha: true, max: 600 },
  { id: 'BD-01', file: 'borders/ribbon', section: 'hero', purpose: 'ribbon behind sub-lead', alpha: true, max: 1400 },
  { id: 'BD-02', file: 'borders/frame-gold', section: 'global', purpose: 'gold frame border-image', alpha: true, max: 1200, kind: 'flatten' },
  { id: 'HR-09', file: 'borders/sign-hazard', section: 'hero', purpose: 'torn sign behind kicker', alpha: true, max: 1400 },
  { id: 'NV-01', file: 'backgrounds/nav-strip', section: 'nav', purpose: 'nav bar strip (repeat-x)', alpha: false, max: 1536, kind: 'band' },
  { id: 'HR-01', file: 'backgrounds/hero-desktop', section: 'hero', purpose: 'hero background ≥900px', alpha: false, max: 1536 },
  { id: 'HR-02', file: 'backgrounds/hero-mobile', section: 'hero', purpose: 'hero background <900px', alpha: false, max: 1536 },
  { id: 'BT-01', file: 'buttons/nav-tab', section: 'nav', purpose: 'nav tab', alpha: true, max: 800 },
  { id: 'BT-02', file: 'buttons/nav-tab-active', section: 'nav', purpose: 'nav tab active/hover', alpha: true, max: 800 },
  { id: 'BT-03', file: 'buttons/cta-flame', section: 'hero', purpose: 'hero CTA', alpha: true, max: 1000 },
  { id: 'BT-04', file: 'buttons/cta-flame-hover', section: 'hero', purpose: 'hero CTA hover', alpha: true, max: 1000 },
  { id: 'HR-03', file: 'illustrations/wordmark-eye-pollution', section: 'hero', purpose: 'h1 wordmark', alpha: true, max: 1400 },
  { id: 'HR-04', file: 'illustrations/wordmark-garbage', section: 'hero', purpose: 'GARBAGE. wordmark', alpha: true, max: 1200 },
  { id: 'HR-05', file: 'illustrations/crowd', section: 'hero', purpose: 'crowd shielding eyes', alpha: true, max: 1536 },
  { id: 'HR-06', file: 'illustrations/mascot-eye', section: 'hero', purpose: 'eyeball mascot', alpha: true, max: 800 },
  { id: 'IC-01', file: 'icons/icon', section: 'global', purpose: 'icon', alpha: true, max: 256, kind: 'icons',
    names: ['warning', 'disgusted', 'brain', 'calendar', 'clock', 'pin', 'price-tag', 'eyeball'] },

  // ---- Tier 2 ----
  { id: 'TX-04', file: 'textures/fx-lens-flare', section: 'wall', purpose: 'lens flare FX (screen blend)', alpha: false, max: 1280 },
  { id: 'BD-03', file: 'borders/frame-marquee', section: 'hero', purpose: 'marquee frame around the CTA', alpha: true, max: 1200 },
  { id: 'BD-04', file: 'borders/sign-warning', section: 'rant', purpose: 'hazard sign behind the symptoms list', alpha: true, max: 1200 },
  { id: 'HR-07', file: 'illustrations/printer-fire', section: 'hero', purpose: 'printer flank', alpha: true, max: 768 },
  { id: 'HR-08', file: 'illustrations/eye-drops', section: 'hero', purpose: 'eye drops on the price fact', alpha: true, max: 512 },
  { id: 'MS-01', file: 'backgrounds/rant-desktop', section: 'rant', purpose: 'rant background ≥900px', alpha: false, max: 1536 },
  { id: 'MS-02', file: 'backgrounds/rant-mobile', section: 'rant', purpose: 'rant background <900px', alpha: false, max: 1536 },
  { id: 'MS-03', file: 'borders/parchment', section: 'rant', purpose: 'parchment behind the rant paragraphs', alpha: true, max: 1000 },
  { id: 'MS-04', file: 'illustrations/wordmark-my-eyes-hurt', section: 'rant', purpose: 'rant title wordmark', alpha: true, max: 1500 },
  { id: 'MS-05', file: 'illustrations/guitar-fire', section: 'rant', purpose: 'guitar flank', alpha: true, max: 768 },
  { id: 'MS-06', file: 'stickers/burst-quote', section: 'rant', purpose: 'pull-quote burst', alpha: true, max: 900 },
  { id: 'MS-07', file: 'borders/letter-card', section: 'rant', purpose: 'testimonial letter card', alpha: true, max: 800 },
  { id: 'WL-01', file: 'backgrounds/corkboard', section: 'wall', purpose: 'corkboard tile', alpha: false, max: 1024 },
  { id: 'WL-02', file: 'illustrations/wordmark-wall-of-shame', section: 'wall', purpose: 'wall title wordmark', alpha: true, max: 1500 },
  { id: 'WL-03', file: 'stickers/tape', section: 'wall', purpose: 'tape/pin piece', alpha: true, max: 320, kind: 'pieces' },
  { id: 'AN-01', file: 'backgrounds/anatomy-desktop', section: 'anatomy', purpose: 'anatomy background ≥900px', alpha: false, max: 1536 },
  { id: 'AN-02', file: 'backgrounds/anatomy-mobile', section: 'anatomy', purpose: 'anatomy background <900px', alpha: false, max: 1536 },
  { id: 'AN-03', file: 'illustrations/specimen-kava', section: 'anatomy', purpose: 'dissection specimen flyer', alpha: false, max: 1000 },
  { id: 'AN-04', file: 'illustrations/wordmark-anatomy', section: 'anatomy', purpose: 'anatomy title wordmark', alpha: true, max: 1500 },
  { id: 'AN-05', file: 'borders/hologram-panel', section: 'anatomy', purpose: 'hologram panel behind the callouts', alpha: true, max: 1000 },
  { id: 'AN-06', file: 'stickers/marker-badge', section: 'anatomy', purpose: 'numbered marker badge', alpha: true, max: 256 },
  { id: 'AN-07', file: 'illustrations/astronaut', section: 'anatomy', purpose: 'astronaut flank', alpha: true, max: 768 },
  { id: 'PT-01', file: 'backgrounds/petition-desktop', section: 'petition', purpose: 'petition background ≥900px', alpha: false, max: 1536 },
  { id: 'PT-02', file: 'backgrounds/petition-mobile', section: 'petition', purpose: 'petition background <900px', alpha: false, max: 1536 },
  { id: 'PT-03', file: 'illustrations/wordmark-sign-petition', section: 'petition', purpose: 'petition title wordmark', alpha: true, max: 1500 },
  { id: 'PT-04', file: 'borders/pledge-scroll', section: 'petition', purpose: 'pledge scroll', alpha: true, max: 1500 },
  { id: 'PT-05', file: 'borders/counter-display', section: 'petition', purpose: 'LED counter display', alpha: true, max: 1200 },
  { id: 'BT-05', file: 'buttons/sign', section: 'petition', purpose: 'sign button', alpha: true, max: 1400 },
  { id: 'BT-06', file: 'buttons/sign-active', section: 'petition', purpose: 'sign button hover/active', alpha: true, max: 1400 },
  { id: 'PT-06', file: 'illustrations/mascot-signing', section: 'petition', purpose: 'signing mascot flank', alpha: true, max: 768 },
  { id: 'FT-01', file: 'backgrounds/footer', section: 'footer', purpose: 'footer background', alpha: false, max: 1536 },
  { id: 'FT-02', file: 'borders/ticker', section: 'footer', purpose: 'footer ticker strip', alpha: true, max: 1600 },
  // ---- Tier 3: the 16 Wall of Shame flyers ----
  ...Array.from({ length: 16 }, (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    return { id: `WL-F${n}`, file: `illustrations/flyers/flyer-${n}`, section: 'wall', purpose: `shame flyer ${n}`, alpha: false, max: 800 };
  }),
];

const manifest = [];

async function save(img, file, job, extra = {}) {
  const path = join(OUT, file + '.webp');
  mkdirSync(dirname(path), { recursive: true });
  const buf = await img.webp({ quality: job.alpha ? 82 : 78, alphaQuality: 90, effort: 5 }).toBuffer();
  writeFileSync(path, buf);
  const meta = await sharp(buf).metadata();
  manifest.push({
    id: extra.id ?? job.id, file: '/assets/' + file + '.webp', section: job.section,
    purpose: extra.purpose ?? job.purpose, width: meta.width, height: meta.height,
    alpha: job.alpha, bytes: statSync(path).size, source: `design/incoming/${job.id}.png`,
  });
}

const fit = (img, max) => img.resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true });

// Prompts ask for real alpha but fall back to a flat #00FF00 backdrop. If the image's
// border is mostly opaque green, treat it as green-screen: alpha ramps out with "greenness"
// (g minus the larger of r and b), and green spill on the edges is pulled back.
// Key colour per image: generate.mjs writes <ID>.key (green | magenta | blue) for Gemini output.
// kd(r,g,b) = how far the pixel leans to the key colour; ch = the key's own channel(s).
const KEYERS = {
  green: { kd: (r, g, b) => g - Math.max(r, b), ch: (r, g) => g, despill: (px, m) => { px[1] = Math.min(px[1], m + 12); } },
  magenta: { kd: (r, g, b) => Math.min(r, b) - g, ch: (r, g, b) => Math.min(r, b), despill: (px, m) => { px[0] = Math.min(px[0], m + 12); px[2] = Math.min(px[2], m + 12); } },
  blue: { kd: (r, g, b) => b - Math.max(r, g), ch: (r, g, b) => b, despill: (px, m) => { px[2] = Math.min(px[2], m + 12); } },
};
const keyOf = (src) => {
  const f = src.replace(/\.png$/i, '.key');
  return existsSync(f) ? readFileSync(f, 'utf8').trim() : 'green';
};

async function keyed(src) {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const K = KEYERS[keyOf(src)] ?? KEYERS.green;
  let edge = 0, green = 0;
  const isGreen = (i) => data[i + 3] > 128 && K.ch(data[i], data[i + 1], data[i + 2]) > 150 && K.kd(data[i], data[i + 1], data[i + 2]) > 90;
  for (let x = 0; x < W; x += 4) for (const y of [0, H - 1]) { edge++; if (isGreen((y * W + x) * 4)) green++; }
  for (let y = 0; y < H; y += 4) for (const x of [0, W - 1]) { edge++; if (isGreen((y * W + x) * 4)) green++; }
  if (green / edge < 0.5) return { buf: await sharp(src).ensureAlpha().png().toBuffer(), keyed: false };
  const LO = 40, HI = 110;
  for (let i = 0; i < W * H * 4; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const d = K.kd(r, g, b);
    if (d <= 0 || K.ch(r, g, b) < 80) continue;
    const a = d >= HI ? 0 : d <= LO ? 1 : 1 - (d - LO) / (HI - LO);
    data[i + 3] = Math.round(data[i + 3] * a);
    const px = [r, g, b];
    K.despill(px, K.ch(r, g, b) - d); // pull the key colour back to the other channels
    data[i] = px[0]; data[i + 1] = px[1]; data[i + 2] = px[2];
  }
  return { buf: await sharp(data, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer(), keyed: true };
}

async function trimmed(src) {
  // key out a green backdrop if there is one, then trim fully transparent margins
  const { buf, keyed: k } = await keyed(src);
  if (k) console.log(`keyed ${src}`);
  return sharp(buf).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).toBuffer();
}

// Connected components over alpha > 16 (4-neighbour). Returns per-pixel labels and boxes.
function components(data, W, H) {
  const label = new Int32Array(W * H).fill(-1);
  const comps = [];
  for (let p0 = 0; p0 < W * H; p0++) {
    if (label[p0] >= 0 || data[p0 * 4 + 3] <= 16) continue;
    const c = { id: comps.length, n: 0, x0: W, y0: H, x1: 0, y1: 0 }; comps.push(c);
    const stack = [p0]; label[p0] = c.id;
    while (stack.length) {
      const q = stack.pop(), x = q % W, y = (q - x) / W;
      c.n++; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
      for (const r of [q - 1, q + 1, q - W, q + W]) {
        if (r < 0 || r >= W * H || label[r] >= 0 || data[r * 4 + 3] <= 16) continue;
        if ((r === q - 1 && x === 0) || (r === q + 1 && x === W - 1)) continue;
        label[r] = c.id; stack.push(r);
      }
    }
  }
  return { label, comps };
}

async function cutOut(data, W, label, ids, box) {
  const w = box.x1 - box.x0 + 1, h = box.y1 - box.y0 + 1;
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = (box.y0 + y) * W + (box.x0 + x);
    if (!ids.has(label[s])) continue;
    data.copy(out, (y * w + x) * 4, s * 4, s * 4 + 4);
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}

for (const job of JOBS) {
  const src = join(IN, job.id + '.png');
  if (!existsSync(src)) { console.warn('missing', src); continue; }

  if (job.kind === 'band') {
    // keep only rows that are not near-black (the strip in the middle of a black canvas)
    const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let top = -1, bottom = -1;
    for (let y = 0; y < info.height; y++) {
      let sum = 0;
      for (let x = 0; x < info.width; x++) { const i = (y * info.width + x) * 3; sum += data[i] + data[i + 1] + data[i + 2]; }
      if (sum / info.width > 30) { if (top < 0) top = y; bottom = y; }
    }
    // central 80% horizontally to avoid edge vignettes; tiles via repeat-x
    const left = Math.round(info.width * 0.1), width = Math.round(info.width * 0.8);
    const img = sharp(src).extract({ left, top, width, height: bottom - top + 1 });
    await save(fit(img, job.max), job.file, job);
    continue;
  }

  if (job.kind === 'flatten') {
    // The panel interior has a faint ghost of text; paint it a flat colour.
    // Walk out from the centre until the red inner bevel, then fill 2px inside it.
    const { data, info } = await sharp(await trimmed(src)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const W = info.width, H = info.height, cx = W >> 1, cy = H >> 1;
    const edge = (x, y) => data[(y * W + x) * 4] > 40;
    let l = cx, r = cx, t = cy, b = cy;
    while (l > 0 && !edge(l - 1, cy)) l--; while (r < W - 1 && !edge(r + 1, cy)) r++;
    while (t > 0 && !edge(cx, t - 1)) t--; while (b < H - 1 && !edge(cx, b + 1)) b++;
    l += 2; r -= 2; t += 2; b -= 2;
    const c = [(cy * W + l) * 4, ((cy * W + l) * 4) + 1, ((cy * W + l) * 4) + 2].map((i) => data[i]);
    for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
      const i = (y * W + x) * 4; data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255;
    }
    console.log(`flatten ${job.id}: interior ${l},${t} → ${r},${b}`);
    const img = sharp(data, { raw: { width: W, height: H, channels: 4 } });
    await save(fit(img, job.max), job.file, job);
    continue;
  }

  if (job.kind === 'pieces') {
    // A sheet of separate stickers (tape strips, pins): every blob of at least 0.4 % of
    // the sheet is a piece; smaller blobs join the nearest piece.
    const { data, info } = await sharp(await trimmed(src)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const W = info.width, H = info.height;
    const { label, comps } = components(data, W, H);
    const big = comps.filter((c) => c.n >= W * H * 0.004);
    const dist = (c, b) => Math.max(0, b.x0 - c.x1, c.x0 - b.x1) + Math.max(0, b.y0 - c.y1, c.y0 - b.y1);
    const members = new Map(big.map((b) => [b.id, new Set([b.id])]));
    for (const c of comps) {
      if (big.includes(c) || c.n < 40) continue;
      const b = big.reduce((m, b) => (dist(c, b) < dist(c, m) ? b : m));
      if (dist(c, b) > 24) continue;
      members.get(b.id).add(c.id);
      b.x0 = Math.min(b.x0, c.x0); b.x1 = Math.max(b.x1, c.x1); b.y0 = Math.min(b.y0, c.y0); b.y1 = Math.max(b.y1, c.y1);
    }
    big.sort((p, q) => Math.round(p.y0 / (H / 4)) - Math.round(q.y0 / (H / 4)) || p.x0 - q.x0);
    for (let i = 0; i < big.length; i++) {
      const t = await cutOut(data, W, label, members.get(big[i].id), big[i]);
      await save(fit(sharp(t), job.max), `${job.file}-${i + 1}`, job, { id: `${job.id}-${i + 1}`, purpose: `${job.purpose} ${i + 1}` });
    }
    console.log(`pieces ${job.id}: ${big.length}`);
    continue;
  }

  if (job.kind === 'icons') {
    // Icons straddle grid lines, so split by connected alpha components:
    // the 8 largest blobs are icons; smaller blobs (question mark, drips) join the nearest icon.
    const base = await trimmed(src);
    const { data, info } = await sharp(base).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const W = info.width, H = info.height;
    const label = new Int32Array(W * H).fill(-1);
    const comps = [];
    for (let p0 = 0; p0 < W * H; p0++) {
      if (label[p0] >= 0 || data[p0 * 4 + 3] <= 16) continue;
      const c = { id: comps.length, n: 0, x0: W, y0: H, x1: 0, y1: 0 }; comps.push(c);
      const stack = [p0]; label[p0] = c.id;
      while (stack.length) {
        const q = stack.pop(), x = q % W, y = (q - x) / W;
        c.n++; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
        for (const r of [q - 1, q + 1, q - W, q + W]) {
          if (r < 0 || r >= W * H || label[r] >= 0 || data[r * 4 + 3] <= 16) continue;
          if ((r === q - 1 && x === 0) || (r === q + 1 && x === W - 1)) continue;
          label[r] = c.id; stack.push(r);
        }
      }
    }
    const big = [...comps].sort((p, q) => q.n - p.n).slice(0, 8);
    const owner = new Map();
    const dist = (c, b) => Math.max(0, b.x0 - c.x1, c.x0 - b.x1) + Math.max(0, b.y0 - c.y1, c.y0 - b.y1);
    for (const c of comps) {
      if (c.n < 40) continue; // specks
      const b = big.includes(c) ? c : big.reduce((m, b) => (dist(c, b) < dist(c, m) ? b : m));
      owner.set(c.id, b.id);
      b.gx0 = Math.min(b.gx0 ?? b.x0, c.x0); b.gx1 = Math.max(b.gx1 ?? b.x1, c.x1);
      b.gy0 = Math.min(b.gy0 ?? b.y0, c.y0); b.gy1 = Math.max(b.gy1 ?? b.y1, c.y1);
    }
    const midY = H / 2;
    big.sort((p, q) => ((p.y0 + p.y1) / 2 > midY) - ((q.y0 + q.y1) / 2 > midY) || p.x0 - q.x0);
    for (let i = 0; i < 8; i++) {
      const b = big[i], w = b.gx1 - b.gx0 + 1, h = b.gy1 - b.gy0 + 1;
      const out = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const s = (b.gy0 + y) * W + (b.gx0 + x);
        if (owner.get(label[s]) !== b.id) continue;
        data.copy(out, (y * w + x) * 4, s * 4, s * 4 + 4);
      }
      const t = await sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
      await save(fit(sharp(t), job.max), `${job.file}-${job.names[i]}`, job,
        { id: `${job.id}-${i + 1}`, purpose: `icon: ${job.names[i]}` });
    }
    continue;
  }

  const img = job.alpha ? sharp(await trimmed(src)) : sharp(src).removeAlpha();
  await save(fit(img, job.max), job.file, job);
}

writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
const total = manifest.reduce((a, m) => a + m.bytes, 0);
for (const m of manifest) console.log(`${m.id.padEnd(8)} ${m.file.padEnd(48)} ${m.width}x${m.height} ${(m.bytes / 1024).toFixed(0)}KB`);
console.log(`total ${(total / 1024).toFixed(0)}KB, ${manifest.length} files`);
