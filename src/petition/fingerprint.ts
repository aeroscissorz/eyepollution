/**
 * Device fingerprint, following https://royfish.dev/fingerprints-are-the-new-cookies.
 *
 * We measure a few stable device traits (audio engine, GPU, canvas rendering,
 * Intl settings, navigator), join them, and hash them with SHA-256.
 * Only the hex hash ever leaves this module; raw values are never stored or sent.
 *
 * The hash is only used as a soft cap (a few signatures per hash), because
 * identical devices can share a fingerprint.
 */

export type Collector = () => string | Promise<string>;

export const FAILED = 'x';

export function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      () => {
        clearTimeout(timer);
        resolve(fallback);
      },
    );
  });
}

/** FNV-1a 32-bit hash, used to shrink large pixel buffers before the final SHA-256. */
export function fnv1a(bytes: ArrayLike<number>): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i] & 0xff;
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/** "ANGLE (Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)" -> "apple m4" style cleanup. */
export function gpuName(renderer: string): string {
  let name = renderer.toLowerCase();
  const angle = name.match(/angle \((.*)\)/);
  if (angle) {
    const parts = angle[1].split(',').map((p) => p.trim());
    name = parts[1] ?? parts[0];
    name = name.replace(/^.*renderer:\s*/, '');
  }
  return name
    .replace(/\b(direct3d|d3d)\d*\b.*$/, '')
    .replace(/\bvs_\d+_\d+\b|\bps_\d+_\d+\b/g, '')
    .replace(/\(0x[0-9a-f]+\)/g, '')
    .replace(/\d+\.\d+(\.\d+)*/g, '')
    .replace(/unspecified version/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function audioCollector(): Promise<string> {
  const Ctx: typeof OfflineAudioContext | undefined =
    window.OfflineAudioContext ?? (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  if (!Ctx) return FAILED;
  const off = new Ctx(1, 5000, 44100);
  const osc = off.createOscillator();
  osc.type = 'triangle';
  osc.frequency.value = 1000;
  const comp = off.createDynamicsCompressor();
  comp.threshold.value = -50;
  comp.knee.value = 40;
  comp.ratio.value = 12;
  comp.attack.value = 0;
  comp.release.value = 0.25;
  osc.connect(comp);
  comp.connect(off.destination);
  osc.start(0);
  const buffer = await withTimeout(off.startRendering(), 500, null);
  if (!buffer) return FAILED;
  const data = buffer.getChannelData(0);
  let sum = 0;
  for (let i = 4500; i < 5000; i++) sum += Math.abs(data[i]);
  return sum.toFixed(3);
}

function webglCollector(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true }) as WebGLRenderingContext | null;
  if (!gl) return FAILED;

  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = gpuName(String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''));

  const limits = [
    gl.MAX_TEXTURE_SIZE,
    gl.MAX_RENDERBUFFER_SIZE,
    gl.MAX_VERTEX_ATTRIBS,
    gl.MAX_VERTEX_UNIFORM_VECTORS,
    gl.MAX_FRAGMENT_UNIFORM_VECTORS,
    gl.MAX_VARYING_VECTORS,
    gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS,
  ].map((p) => String(gl.getParameter(p)));
  const precision = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map((shader) => {
    const p = gl.getShaderPrecisionFormat(shader, gl.HIGH_FLOAT);
    return p ? `${p.rangeMin},${p.rangeMax},${p.precision}` : '-';
  });
  const caps = fnv1a(new TextEncoder().encode([...(gl.getSupportedExtensions() ?? []).sort(), ...limits, ...precision].join('|')));

  // Render a small colored triangle and hash its pixels.
  const vs = gl.createShader(gl.VERTEX_SHADER)!;
  gl.shaderSource(vs, 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}');
  gl.compileShader(vs);
  const fs = gl.createShader(gl.FRAGMENT_SHADER)!;
  gl.shaderSource(fs, 'precision mediump float;varying vec2 v;void main(){gl_FragColor=vec4(v*.5+.5,sin(v.x*9.)*.5+.5,1.);}');
  gl.compileShader(fs);
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.9, -0.8, 0.85, -0.6, 0.1, 0.9]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const px = new Uint8Array(canvas.width * canvas.height * 4);
  gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, px);

  return [renderer, caps, fnv1a(px)].join('/');
}

function canvasCollector(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 60;
  const ctx = canvas.getContext('2d');
  if (!ctx) return FAILED;
  const grad = ctx.createLinearGradient(0, 0, 240, 0);
  grad.addColorStop(0, '#ff2bd6');
  grad.addColorStop(0.5, '#ffe600');
  grad.addColorStop(1, '#00f0ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 240, 60);
  ctx.fillStyle = '#1a0640';
  ctx.font = '15px "Times New Roman", serif';
  ctx.fillText('Sphinx of black quartz 🦊', 4, 22);
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText('EYE POLLUTION 2026 ✨', 4, 44);
  ctx.font = '11px monospace';
  ctx.fillText('judge my vow', 150, 56);
  return fnv1a(ctx.getImageData(0, 0, 240, 60).data);
}

function intlCollector(): string {
  const date = Intl.DateTimeFormat().resolvedOptions();
  const hourCycle = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle ?? '-';
  return [date.timeZone, date.locale, date.calendar, date.numberingSystem, hourCycle, (1234567.891).toLocaleString()].join('/');
}

function navigatorCollector(): string {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return [nav.hardwareConcurrency ?? '-', nav.deviceMemory ?? '-', nav.language ?? '-'].join('/');
}

export const defaultCollectors: Record<string, Collector> = {
  audio: audioCollector,
  webgl: webglCollector,
  canvas: canvasCollector,
  intl: intlCollector,
  navigator: navigatorCollector,
};

/** Runs every collector. A collector that throws or times out yields FAILED, so its slot stays stable. */
export async function collectComponents(collectors: Record<string, Collector> = defaultCollectors, timeoutMs = 800): Promise<string[]> {
  const names = Object.keys(collectors).sort();
  return Promise.all(
    names.map(async (name) => {
      try {
        const value = await withTimeout(Promise.resolve().then(collectors[name]), timeoutMs, FAILED);
        return `${name}=${value}`;
      } catch {
        return `${name}=${FAILED}`;
      }
    }),
  );
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Returns a 64-character lowercase hex SHA-256 of this device's traits. */
export async function getFingerprint(collectors: Record<string, Collector> = defaultCollectors): Promise<string> {
  const components = await collectComponents(collectors);
  return sha256Hex(components.join('|'));
}
