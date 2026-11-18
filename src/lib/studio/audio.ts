// Audio helpers for the Promo Studio: decoding, a small FFT, the moving bars
// (spectrum) and a simple beat finder used to cut B-roll on the beat.
// Everything runs in the visitor's browser.

export const ANALYSIS_RATE = 11025;

export interface Song {
  /** Full-quality audio, used for playback and the exported video. */
  full: AudioBuffer;
  /** Light mono copy at ANALYSIS_RATE, used for the bars and beats. */
  mono: Float32Array;
  duration: number;
  name: string;
}

export function audioContext(): AudioContext {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  return new AC();
}

export async function decodeSong(file: File): Promise<Song> {
  const bytes = await file.arrayBuffer();
  const ctx = audioContext();
  try {
    const full = await ctx.decodeAudioData(bytes);
    const off = new OfflineAudioContext(1, Math.ceil(full.duration * ANALYSIS_RATE), ANALYSIS_RATE);
    const src = off.createBufferSource();
    src.buffer = full;
    src.connect(off.destination);
    src.start();
    const rendered = await off.startRendering();
    return { full, mono: rendered.getChannelData(0).slice(), duration: full.duration, name: file.name };
  } finally {
    ctx.close().catch(() => undefined);
  }
}

/** Copy [start, end) of the song into a new buffer with short fades, for the exported video. */
export function sliceBuffer(buf: AudioBuffer, start: number, end: number, fadeIn = 0.03, fadeOut = 0.4): AudioBuffer {
  const sr = buf.sampleRate;
  const a = Math.max(0, Math.floor(start * sr));
  const b = Math.min(buf.length, Math.floor(end * sr));
  const len = Math.max(1, b - a);
  const out = new AudioBuffer({ length: len, numberOfChannels: buf.numberOfChannels, sampleRate: sr });
  const fi = Math.floor(fadeIn * sr);
  const fo = Math.floor(Math.min(fadeOut, (len / sr) / 4) * sr);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const src = buf.getChannelData(c).subarray(a, b);
    const dst = out.getChannelData(c);
    dst.set(src);
    for (let i = 0; i < fi && i < len; i++) dst[i] *= i / fi;
    for (let i = 0; i < fo && i < len; i++) dst[len - 1 - i] *= i / fo;
  }
  return out;
}

// ─── FFT (radix-2, in place) ────────────────────────────────────────────────
const twiddles = new Map<number, { cos: Float32Array; sin: Float32Array; win: Float32Array }>();
function tables(n: number) {
  let t = twiddles.get(n);
  if (!t) {
    const cos = new Float32Array(n / 2);
    const sin = new Float32Array(n / 2);
    for (let i = 0; i < n / 2; i++) {
      cos[i] = Math.cos((2 * Math.PI * i) / n);
      sin[i] = -Math.sin((2 * Math.PI * i) / n);
    }
    const win = new Float32Array(n);
    for (let i = 0; i < n; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1));
    t = { cos, sin, win };
    twiddles.set(n, t);
  }
  return t;
}

/** Magnitude spectrum (n/2 bins) of n samples starting at `from` (Hann window). */
export function magnitudes(x: Float32Array, from: number, n: number, out = new Float32Array(n / 2)): Float32Array {
  const { cos, sin, win } = tables(n);
  const re = new Float32Array(n);
  const im = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const k = from + i;
    re[i] = k >= 0 && k < x.length ? x[k] * win[i] : 0;
  }
  // bit reversal
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
    }
  }
  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const step = n / size;
    for (let i = 0; i < n; i += size) {
      for (let j = 0, k = 0; j < half; j++, k += step) {
        const tr = re[i + j + half] * cos[k] - im[i + j + half] * sin[k];
        const ti = re[i + j + half] * sin[k] + im[i + j + half] * cos[k];
        re[i + j + half] = re[i + j] - tr;
        im[i + j + half] = im[i + j] - ti;
        re[i + j] += tr;
        im[i + j] += ti;
      }
    }
  }
  for (let i = 0; i < n / 2; i++) out[i] = Math.hypot(re[i], im[i]);
  return out;
}

// ─── Moving bars ────────────────────────────────────────────────────────────
const BAR_FFT = 1024;

/** Log-spaced band edges (in FFT bins) between ~60 Hz and ~5 kHz. */
function bandEdges(count: number): number[] {
  const lo = 60;
  const hi = 5000;
  const binHz = ANALYSIS_RATE / BAR_FFT;
  const edges: number[] = [];
  for (let i = 0; i <= count; i++) edges.push(Math.max(1, Math.round((lo * Math.pow(hi / lo, i / count)) / binHz)));
  for (let i = 1; i < edges.length; i++) if (edges[i] <= edges[i - 1]) edges[i] = edges[i - 1] + 1;
  return edges;
}

export interface Bars {
  /** Levels 0..1 for `count` bands at time t (seconds into the song). */
  at(t: number): Float32Array;
  /** Overall loudness 0..1 at time t. */
  level(t: number): number;
}

/** Spectrum bars for drawing visualizers. Values are normalised to the song's loud parts. */
export function makeBars(mono: Float32Array, count: number): Bars {
  const edges = bandEdges(count);
  const mags = new Float32Array(BAR_FFT / 2);
  // Normalise against a high percentile of the song's band energy
  const probe: number[] = [];
  for (let s = 0; s + BAR_FFT < mono.length; s += Math.floor(ANALYSIS_RATE * 0.5)) {
    magnitudes(mono, s, BAR_FFT, mags);
    for (let b = 0; b < count; b++) {
      let m = 0;
      for (let k = edges[b]; k < edges[b + 1]; k++) m = Math.max(m, mags[k]);
      probe.push(Math.log1p(m * (1 + b / 6)));
    }
  }
  probe.sort((a, b) => a - b);
  const ref = probe[Math.floor(probe.length * 0.97)] || 1;
  const rmsRef = (() => {
    const v: number[] = [];
    const w = Math.floor(ANALYSIS_RATE * 0.05);
    for (let s = 0; s + w < mono.length; s += w * 4) {
      let e = 0;
      for (let i = 0; i < w; i++) e += mono[s + i] * mono[s + i];
      v.push(Math.sqrt(e / w));
    }
    v.sort((a, b) => a - b);
    return v[Math.floor(v.length * 0.95)] || 1;
  })();

  const frame = (t: number, out: Float32Array) => {
    magnitudes(mono, Math.floor(t * ANALYSIS_RATE) - BAR_FFT / 2, BAR_FFT, mags);
    for (let b = 0; b < count; b++) {
      let m = 0;
      for (let k = edges[b]; k < edges[b + 1]; k++) m = Math.max(m, mags[k]);
      out[b] = Math.min(1, Math.max(0, Math.log1p(m * (1 + b / 6)) / ref) ** 1.6);
    }
  };
  const a = new Float32Array(count);
  const b = new Float32Array(count);
  return {
    at(t) {
      // Blend with a slightly earlier window so bars fall smoothly instead of flickering
      frame(t, a);
      frame(t - 0.06, b);
      const out = new Float32Array(count);
      for (let i = 0; i < count; i++) out[i] = Math.max(a[i], b[i] * 0.85);
      return out;
    },
    level(t) {
      const w = Math.floor(ANALYSIS_RATE * 0.05);
      const s = Math.floor(t * ANALYSIS_RATE) - w;
      let e = 0;
      for (let i = 0; i < w * 2; i++) {
        const v = mono[s + i] ?? 0;
        e += v * v;
      }
      return Math.min(1, Math.sqrt(e / (w * 2)) / rmsRef);
    },
  };
}

// ─── Beats ──────────────────────────────────────────────────────────────────
export interface BeatGrid {
  bpm: number;
  /** Seconds between beats. */
  period: number;
  /** Time of one beat (all others are offset + k * period). */
  offset: number;
}

/** Finds the tempo and beat positions with an onset envelope + autocorrelation. */
export function findBeats(mono: Float32Array, from = 0, to = mono.length / ANALYSIS_RATE): BeatGrid {
  const n = 512;
  const hop = 128;
  const hopSec = hop / ANALYSIS_RATE;
  const a = Math.max(0, Math.floor(from * ANALYSIS_RATE));
  const b = Math.min(mono.length, Math.floor(to * ANALYSIS_RATE));
  const frames = Math.max(0, Math.floor((b - a - n) / hop));
  const env = new Float32Array(frames);
  let prev = new Float32Array(n / 2);
  let cur = new Float32Array(n / 2);
  for (let f = 0; f < frames; f++) {
    magnitudes(mono, a + f * hop, n, cur);
    let flux = 0;
    for (let k = 1; k < n / 2; k++) {
      const d = Math.log1p(cur[k] * 10) - Math.log1p(prev[k] * 10);
      if (d > 0) flux += d;
    }
    env[f] = flux;
    [prev, cur] = [cur, prev];
  }
  // remove slow trend
  const w = 16;
  const onset = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    let s = 0;
    let c = 0;
    for (let k = Math.max(0, f - w); k < Math.min(frames, f + w); k++) {
      s += env[k];
      c++;
    }
    onset[f] = Math.max(0, env[f] - s / c);
  }
  // autocorrelation over 70–180 BPM, gently preferring ~110 BPM
  let best = 0;
  let bestLag = Math.round(60 / 120 / hopSec);
  for (let bpm = 70; bpm <= 180; bpm += 0.5) {
    const lag = 60 / bpm / hopSec;
    let s = 0;
    for (let f = 0; f + lag * 2 < frames; f++) {
      const i1 = Math.round(f + lag);
      const i2 = Math.round(f + lag * 2);
      s += onset[f] * (onset[i1] + 0.5 * onset[i2]);
    }
    const prior = Math.exp(-0.5 * Math.pow(Math.log2(bpm / 110) / 0.9, 2));
    s *= prior;
    if (s > best) {
      best = s;
      bestLag = lag;
    }
  }
  const period = bestLag * hopSec;
  // phase: offset that lands on the most onsets
  let bestPhase = 0;
  let bestScore = -1;
  const steps = Math.max(1, Math.round(bestLag));
  for (let p = 0; p < steps; p++) {
    let s = 0;
    for (let f = p; f < frames; f += bestLag) s += onset[Math.round(f)] ?? 0;
    if (s > bestScore) {
      bestScore = s;
      bestPhase = p;
    }
  }
  return { bpm: Math.round(600 / period) / 10, period, offset: from + bestPhase * hopSec + n / 2 / ANALYSIS_RATE };
}

/** Beat times between `start` and `end`. */
export function beatsBetween(g: BeatGrid, start: number, end: number): number[] {
  const out: number[] = [];
  let k = Math.ceil((start - g.offset) / g.period);
  for (let t = g.offset + k * g.period; t < end; t = g.offset + ++k * g.period) out.push(t);
  return out;
}
