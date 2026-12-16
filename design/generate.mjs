#!/usr/bin/env node
/**
 * Generates the design assets from the prompts in image-generation-prompts.md, using either
 * the Gemini API (default; reads GEMINI_API_KEY from .env.local) or `codex exec` (ChatGPT login).
 *
 * Usage (from the project root):
 *   node design/generate.mjs --tier 1            # the 20 Tier 1 assets
 *   node design/generate.mjs --ids HR-03,HR-04   # specific assets
 *   node design/generate.mjs --all               # everything
 * Options:
 *   --force          regenerate even if design/incoming/<ID>.png exists
 *   --real           use the [REAL] crowd line for HR-05 (default: [KNOCKOFF])
 *   --engine E       codex (default) or gemini
 *   --model M        Gemini model (default gemini-3-pro-image)
 *   --concurrency N  parallel runs (default 2)
 *   --dry-run        print the final prompts, generate nothing
 *   --note "text"    extra instruction appended to every prompt in this run (for fixes)
 *
 * Output: design/incoming/<ID>.png, plus a log per asset in design/incoming/_logs/.
 */
import { spawn } from 'node:child_process';
import sharp from 'sharp';
import { existsSync, mkdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, 'incoming');
const LOGS = join(OUT, '_logs');
const PACK = join(HERE, 'image-generation-prompts.md');

const TIERS = {
  1: 'TX-01 TX-02 TX-03 TX-05 ST-01 BD-01 BD-02 IC-01 NV-01 BT-01 BT-02 HR-01 HR-02 HR-03 HR-04 HR-05 HR-06 HR-09 BT-03 BT-04',
  2: 'TX-04 BD-03 BD-04 HR-07 HR-08 MS-01 MS-02 MS-03 MS-04 MS-05 MS-06 MS-07 WL-01 WL-02 WL-03 AN-01 AN-02 AN-03 AN-04 AN-05 AN-06 AN-07 PT-01 PT-02 PT-03 PT-04 PT-05 BT-05 BT-06 PT-06 FT-01 FT-02',
  3: Array.from({ length: 16 }, (_, i) => `WL-F${String(i + 1).padStart(2, '0')}`).join(' '),
};

/** Second image of a pair → the image it edits or must match. */
const BASE_OF = { 'BT-02': 'BT-01', 'BT-04': 'BT-03', 'BT-06': 'BT-05', 'PT-06': 'HR-06', 'HR-02': 'HR-01' };
const BASE_HINT = {
  'HR-02': 'The attached image is HR-01. Create the same scene, same style and palette, recomposed as a tall portrait image as described below.',
};

/** Chroma key colours for Gemini (no alpha output), tried in order; skipped if the prompt uses them. */
const KEYS = [
  { id: 'green', name: 'chroma green', hex: '#00FF00', avoid: /\b(green|lime|emerald|mint)\b/i },
  { id: 'magenta', name: 'chroma magenta', hex: '#FF00FF', avoid: /\b(magenta|pink|fuchsia|purple|violet)\b/i },
  { id: 'blue', name: 'chroma blue', hex: '#0000FF', avoid: /\b(blue|navy|cyan)\b/i },
];
const ASPECT = { square: '1:1', landscape: '3:2', portrait: '2:3' };

const SIZES = {
  square: '1024x1024 square',
  landscape: '1536x1024 landscape',
  portrait: '1024x1536 portrait',
};

// ---------- args ----------
const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const opt = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
const force = flag('force');
const dryRun = flag('dry-run');
const useReal = flag('real');
const concurrency = Math.max(1, Number(opt('concurrency', '2')) || 2);
const note = opt('note', '');
const engine = opt('engine', 'codex');
const model = opt('model', 'gemini-3-pro-image');
if (!['gemini', 'codex'].includes(engine)) {
  console.error('--engine must be gemini or codex');
  process.exit(1);
}
if (engine === 'gemini' && !dryRun) {
  for (const f of ['.env.local', '.env']) {
    const envFile = resolve(HERE, '..', f);
    if (!process.env.GEMINI_API_KEY && existsSync(envFile)) process.loadEnvFile(envFile);
  }
  if (!process.env.GEMINI_API_KEY) {
    console.error('GEMINI_API_KEY is not set (put it in .env.local).');
    process.exit(1);
  }
}

// ---------- parse the prompt pack ----------
const strip = (s) => s.replace(/\*\*/g, '').replace(/`/g, '').trim();

function parsePack(md) {
  const lines = md.split(/\r?\n/);
  const assets = new Map();
  const flyerStyle = (lines.find((l) => l.startsWith('> **Style:**')) ?? '').replace(/^>\s*/, '');
  const flyerMeta = lines.find((l) => l.includes('WL-F01 … WL-F16')) ? '2:3 (1024×1536) opaque' : '';

  let cur = null;
  const flush = () => {
    if (cur) assets.set(cur.id, cur);
    cur = null;
  };
  for (const line of lines) {
    const h = line.match(/^### ([A-Z]{2}-\d{2})\b/);
    const f = line.match(/^\*\*(WL-F\d{2}) · /);
    if (h || f || /^## /.test(line) || line.trim() === '---') {
      flush();
      if (h) cur = { id: h[1], meta: [], prompt: [], avoid: '', inPrompt: false };
      if (f) cur = { id: f[1], meta: [flyerMeta], prompt: [], avoid: '', inPrompt: false, flyer: true };
      continue;
    }
    if (!cur) continue;
    if (line.startsWith('**Prompt:**')) {
      cur.inPrompt = true;
      cur.prompt.push(line.replace('**Prompt:**', '').replace('[Style block]', flyerStyle.replace('**Style:**', 'Style:')));
    } else if (line.startsWith('**Avoid:**')) {
      cur.avoid = strip(line.replace('**Avoid:**', ''));
      cur.inPrompt = false;
    } else if (line.startsWith('> **Keying note')) {
      // documentation only
    } else if (cur.inPrompt) {
      cur.prompt.push(line);
    } else if (line.startsWith('- **')) {
      cur.meta.push(line);
    }
  }
  flush();
  return assets;
}

function sizeOf(asset, assets) {
  const meta = asset.meta.join(' ');
  if (/1024²/.test(meta) && !/from 15|from 10/.test(meta)) return 'square';
  const m = meta.match(/(\d{3,4})×(\d{3,4})/);
  if (m) {
    const [w, h] = [Number(m[1]), Number(m[2])];
    return w === h ? 'square' : w > h ? 'landscape' : 'portrait';
  }
  const base = BASE_OF[asset.id];
  if (base && assets.has(base)) return sizeOf(assets.get(base), assets);
  return 'square';
}

function isTransparent(asset, assets) {
  const meta = asset.meta.join(' ');
  if (/Alpha:\*\*\s*transparent/i.test(meta)) return true;
  if (/Same (size and alpha )?as /i.test(meta) || /Same as BT/.test(meta)) {
    const base = BASE_OF[asset.id];
    return base ? isTransparent(assets.get(base), assets) : false;
  }
  return false;
}

function buildPrompt(asset, assets) {
  let body = asset.prompt.join('\n');
  if (asset.id === 'HR-05') {
    const drop = useReal ? '[KNOCKOFF]' : '[REAL]';
    body = body
      .split('\n')
      .filter((l) => !l.includes(drop))
      .join('\n')
      .replace(/\[(REAL|KNOCKOFF)\]\s*/g, '');
  }
  body = strip(body.replace(/\*\*/g, ''));
  const size = sizeOf(asset, assets);
  const parts = [`Image size: ${SIZES[size]}.`];
  let key = null;
  if (isTransparent(asset, assets)) {
    if (engine === 'codex') parts.push('Transparent background: the output PNG must have a real alpha channel.');
    else {
      const own = KEYS.find((k) => new RegExp(k.name, 'i').test(body));
      const plain = body.replace(/chroma \w+/gi, '');
      const baseKey = BASE_OF[asset.id] ? buildPrompt(assets.get(BASE_OF[asset.id]), assets).key : null;
      key = own ?? baseKey ?? KEYS.find((k) => !k.avoid.test(plain)) ?? KEYS[0];
      if (!own) parts.push(
        `Background: one flat, uniform, pure ${key.name} (${key.hex}) filling everything behind the subject, edge to edge. No gradient, shadow, glow, floor or texture on it. Do not use ${key.name} anywhere in the subject. Wherever this prompt says transparent, use that flat ${key.name}.`,
      );
    }
  }
  if (BASE_OF[asset.id]) parts.push(BASE_HINT[asset.id] ?? 'The attached image is "the previous image" mentioned below. Keep its shape, proportions and design exactly.');
  parts.push('', body, '', `Avoid: ${asset.avoid}`);
  if (note) parts.push('', `Extra instruction: ${note}`);
  return { text: parts.join('\n'), size, key };
}

// ---------- run codex ----------
function wrapper(id, imagePrompt) {
  const target = join(OUT, `${id}.png`);
  return [
    'Use your built-in image generation tool to create exactly ONE image from the image prompt below.',
    `Save the final image as this PNG file: ${target}`,
    'Do not create, edit or delete any other file. Do not change any code. Do not write the prompt to a file.',
    'Generate once; do not make variations. When the file is saved, reply only with its path.',
    '',
    '=== IMAGE PROMPT ===',
    imagePrompt,
  ].join('\n');
}

function runCodex(id, prompt, attach) {
  return new Promise((done) => {
    const args = ['exec', '--sandbox', 'workspace-write', '--skip-git-repo-check'];
    if (attach) args.push('-i', attach);
    args.push('-');
    const cmd = process.platform === 'win32' ? 'codex.cmd' : 'codex';
    const child = spawn(cmd, args, { cwd: resolve(HERE, '..'), shell: process.platform === 'win32', stdio: ['pipe', 'pipe', 'pipe'] });
    let log = '';
    child.stdout.on('data', (d) => (log += d));
    child.stderr.on('data', (d) => (log += d));
    child.on('close', (code) => {
      writeFileSync(join(LOGS, `${id}.log`), `${prompt}\n\n=== CODEX OUTPUT (exit ${code}) ===\n${log}`);
      done(code);
    });
    child.stdin.end(prompt);
  });
}

async function runGemini(id, prompt, attach, target) {
  const parts = [{ text: prompt }];
  if (attach) parts.push({ inlineData: { mimeType: 'image/png', data: readFileSync(attach).toString('base64') } });
  const size = prompt.match(/^Image size: \S+ (\w+)/)?.[1] ?? 'square';
  const body = {
    contents: [{ role: 'user', parts }],
    generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: ASPECT[size] ?? '1:1', imageSize: '2K' } },
  };
  let log = '';
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    const image = (json.candidates?.[0]?.content?.parts ?? []).find((p) => p.inlineData?.data);
    if (image) await sharp(Buffer.from(image.inlineData.data, 'base64')).png().toFile(target);
    log = `HTTP ${res.status}\n` + JSON.stringify(json, (k, v) => (k === 'data' ? `<${v.length} base64 chars>` : v), 2);
  } catch (err) {
    log = String(err?.stack ?? err);
  }
  writeFileSync(join(LOGS, `${id}.log`), `${prompt}\n\n=== GEMINI ${model} ===\n${log}`);
}

function pngSize(file) {
  const b = readFileSync(file);
  return b.length > 24 && b.toString('ascii', 12, 16) === 'IHDR' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null;
}

// ---------- main ----------
const assets = parsePack(readFileSync(PACK, 'utf8'));
let ids;
if (flag('all')) ids = [...TIERS[1].split(' '), ...TIERS[2].split(' '), ...TIERS[3].split(' ')];
else if (opt('tier')) ids = (TIERS[opt('tier')] ?? '').split(' ').filter(Boolean);
else if (opt('ids')) ids = opt('ids').split(',').map((s) => s.trim().toUpperCase());
else {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0]);
  process.exit(1);
}

const unknown = ids.filter((id) => !assets.has(id));
if (unknown.length) {
  console.error(`Not found in the prompt pack: ${unknown.join(', ')}`);
  process.exit(1);
}

mkdirSync(LOGS, { recursive: true });
const results = { ok: [], skipped: [], failed: [] };
const pending = new Map(); // id -> promise, so a pair's second image waits for its base

async function generate(id) {
  const target = join(OUT, `${id}.png`);
  if (!force && existsSync(target)) {
    results.skipped.push(id);
    return true;
  }
  const base = BASE_OF[id];
  if (base) {
    if (pending.has(base)) await pending.get(base);
    if (!dryRun && !existsSync(join(OUT, `${base}.png`))) {
      console.log(`✗ ${id}: needs ${base}.png first`);
      results.failed.push(`${id} (needs ${base})`);
      return false;
    }
  }
  const { text, size, key } = buildPrompt(assets.get(id), assets);
  const full = engine === 'codex' ? wrapper(id, text) : text;
  if (dryRun) {
    console.log(`\n──────── ${id} (${engine}, ${size}${key ? `, key ${key.id}` : ''}${base ? `, attaches ${base}.png` : ''}) ────────\n${text}`);
    return true;
  }
  for (let attempt = 1; attempt <= 2; attempt++) {
    const started = Date.now();
    console.log(`… ${id} (attempt ${attempt})`);
    const attach = base ? resolve(OUT, `${base}.png`) : null;
    if (engine === 'codex') await runCodex(id, full, attach);
    else await runGemini(id, full, attach, target);
    if (existsSync(target) && statSync(target).size > 1000) {
      const dims = pngSize(target);
      const secs = Math.round((Date.now() - started) / 1000);
      const keyFile = join(OUT, `${id}.key`);
      if (key) writeFileSync(keyFile, key.id);
      else if (existsSync(keyFile)) unlinkSync(keyFile);
      console.log(`✓ ${id} ${dims ? dims.join('×') : '?'} in ${secs}s`);
      results.ok.push(id);
      return true;
    }
  }
  console.log(`✗ ${id}: no image saved. See design/incoming/_logs/${id}.log (it may have been refused).`);
  results.failed.push(id);
  return false;
}

const queue = [...ids];
async function worker() {
  while (queue.length) {
    const id = queue.shift();
    const p = generate(id);
    pending.set(id, p);
    await p;
  }
}
await Promise.all(Array.from({ length: Math.min(concurrency, ids.length) }, worker));

if (!dryRun) {
  console.log(`\nDone. Generated: ${results.ok.length}  Skipped (already there): ${results.skipped.length}  Failed: ${results.failed.length}`);
  if (results.failed.length) console.log(`Failed: ${results.failed.join(', ')}`);
}
