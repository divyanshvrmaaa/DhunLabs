// Promo Studio: what each output looks like, drawn frame by frame onto a canvas.
// The same drawing code runs for the live preview and for the exported file,
// so what the artist sees is what they download.
import type { Bars, BeatGrid } from "./audio";
import { beatsBetween } from "./audio";

export type Format = "reel" | "lyric" | "canvas" | "youtube" | "post";
export type Look = "clean" | "bold" | "minimal";
export type CanvasMotion = "zoom" | "float" | "pulse";
export type CutSpeed = "fast" | "beat" | "slow";
export type PostSize = "story" | "portrait" | "square";
export type PostTemplate = "out-now" | "out-on" | "countdown";

export const SIZES: Record<Format, { w: number; h: number }> = {
  reel: { w: 1080, h: 1920 },
  lyric: { w: 1080, h: 1920 },
  canvas: { w: 720, h: 1280 },
  youtube: { w: 1920, h: 1080 },
  post: { w: 1080, h: 1920 },
};
export const POST_SIZES: Record<PostSize, { w: number; h: number; label: string }> = {
  story: { w: 1080, h: 1920, label: "Story 9:16" },
  portrait: { w: 1080, h: 1350, label: "Post 4:5" },
  square: { w: 1080, h: 1080, label: "Square 1:1" },
};

export const FPS = 30;
export const WATERMARK = "Made with dhunlabs.studio";
const HEAD = `"Clash Display", "Syne", system-ui, sans-serif`;
const BODY = `"DM Sans", system-ui, sans-serif`;

export interface Clip {
  id: string;
  label: string;
  url: string;
  blob: Blob;
  width: number;
  height: number;
  duration: number;
  credit?: { user: string; page: string };
}

export interface Shot {
  clip: number;
  /** Start in the output (seconds). */
  at: number;
  dur: number;
  /** Where to start reading the clip (seconds). */
  srcStart: number;
}

export interface LyricLine {
  text: string;
  /** Seconds from the start of the video. */
  at: number;
}

export interface Scene {
  format: Format;
  width: number;
  height: number;
  /** Length of the output (seconds). */
  duration: number;
  /** Where the output starts in the song (seconds). */
  songStart: number;
  /** Song length, for the YouTube progress bar. */
  songDuration: number;
  title: string;
  artist: string;
  tagline: string;
  look: Look;
  showCover: boolean;
  showBars: boolean;
  cover: CanvasImageSource | null;
  coverBlur: HTMLCanvasElement | null;
  accent: string;
  shots: Shot[];
  lyrics: LyricLine[];
  motion: CanvasMotion;
  bars: Bars | null;
  beats: BeatGrid | null;
  post: { size: PostSize; template: PostTemplate; headline: string; date: string; days: number };
  watermark: boolean;
}

/** Gets the frame of a clip to draw for a shot (video element in the preview, decoded frame in the export). */
export type FrameSource = (shotIndex: number, srcTime: number) => CanvasImageSource | null;

// ─── helpers ────────────────────────────────────────────────────────────────
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

function srcSize(img: CanvasImageSource): { w: number; h: number } {
  const v = img as HTMLVideoElement;
  if (v.videoWidth) return { w: v.videoWidth, h: v.videoHeight };
  const i = img as HTMLImageElement;
  if (i.naturalWidth) return { w: i.naturalWidth, h: i.naturalHeight };
  const c = img as HTMLCanvasElement;
  return { w: c.width, h: c.height };
}

/** Draws `img` to fill the box (cropping the edges), scaled by `zoom` around the centre. */
export function drawCover(ctx: CanvasRenderingContext2D, img: CanvasImageSource, x: number, y: number, w: number, h: number, zoom = 1, panX = 0, panY = 0) {
  const s = srcSize(img);
  if (!s.w || !s.h) return;
  const scale = Math.max(w / s.w, h / s.h) * zoom;
  const dw = s.w * scale;
  const dh = s.h * scale;
  ctx.drawImage(img, x + (w - dw) / 2 + panX, y + (h - dh) / 2 + panY, dw, dh);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function coverCard(ctx: CanvasRenderingContext2D, img: CanvasImageSource, x: number, y: number, size: number, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = size * 0.12;
  ctx.shadowOffsetY = size * 0.04;
  roundRect(ctx, x, y, size, size, size * 0.035);
  ctx.fillStyle = "#111";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.clip();
  drawCover(ctx, img, x, y, size, size);
  ctx.restore();
}

/** Splits text into lines that fit `maxW`, shrinking the font until it fits `maxLines`. Returns the size used. */
function fitText(ctx: CanvasRenderingContext2D, text: string, family: string, weight: number, start: number, min: number, maxW: number, maxLines: number): { lines: string[]; size: number } {
  for (let size = start; size >= min; size -= 2) {
    ctx.font = `${weight} ${size}px ${family}`;
    const lines = wrap(ctx, text, maxW);
    if (lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= maxW)) return { lines, size };
  }
  ctx.font = `${weight} ${min}px ${family}`;
  return { lines: wrap(ctx, text, maxW).slice(0, maxLines), size: min };
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** Small blurry copy of the cover, used as a soft background. */
export function blurredCover(img: CanvasImageSource): HTMLCanvasElement {
  const a = document.createElement("canvas");
  a.width = a.height = 24;
  const ca = a.getContext("2d")!;
  ca.imageSmoothingQuality = "high";
  drawCover(ca, img, 0, 0, 24, 24);
  const b = document.createElement("canvas");
  b.width = b.height = 96;
  const cb = b.getContext("2d")!;
  cb.imageSmoothingQuality = "high";
  cb.drawImage(a, 0, 0, 96, 96);
  return b;
}

/** A bright, saturated colour from the cover for the bars and labels. */
export function accentFrom(img: CanvasImageSource): string {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  drawCover(x, img, 0, 0, 32, 32);
  const d = x.getImageData(0, 0, 32, 32).data;
  let best = { s: -1, r: 29, g: 185, b: 84 };
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const s = (mx - mn) * (mx > 60 ? 1 : 0.2);
    if (s > best.s) best = { s, r, g, b };
  }
  if (best.s < 40) return "#1db954";
  // lift dark colours so they read on black
  const lift = Math.max(1, 170 / Math.max(best.r, best.g, best.b));
  const f = (v: number) => Math.min(255, Math.round(v * lift));
  return `rgb(${f(best.r)},${f(best.g)},${f(best.b)})`;
}

let grain: HTMLCanvasElement | null = null;
function grainTile(): HTMLCanvasElement {
  if (grain) return grain;
  grain = document.createElement("canvas");
  grain.width = grain.height = 256;
  const g = grain.getContext("2d")!;
  const img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 22;
  }
  g.putImageData(img, 0, 0);
  return grain;
}

function drawGrain(ctx: CanvasRenderingContext2D, w: number, h: number, frame: number) {
  const tile = grainTile();
  const ox = (frame * 73) % 256;
  const oy = (frame * 151) % 256;
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  for (let y = -oy; y < h; y += 256) for (let x = -ox; x < w; x += 256) ctx.drawImage(tile, x, y);
  ctx.restore();
}

// ─── shots (B-roll cut on the beat) ─────────────────────────────────────────
/**
 * Splits the output into shots that change on the beat and cycles through the clips.
 * `fast` ≈ every 2 beats, `beat` ≈ every bar, `slow` ≈ every 2 bars (kept between ~0.8 s and ~5 s).
 */
export function buildShots(clips: Clip[], duration: number, songStart: number, grid: BeatGrid | null, speed: CutSpeed): Shot[] {
  if (!clips.length) return [];
  const target = { fast: 1.1, beat: 2.2, slow: 4.2 }[speed];
  let cuts: number[] = [];
  if (grid && grid.period > 0.2) {
    const beatsPer = Math.max(1, Math.round(target / grid.period / (speed === "fast" ? 1 : 2)) * (speed === "fast" ? 1 : 2));
    const beats = beatsBetween(grid, songStart, songStart + duration).map((t) => t - songStart);
    cuts = beats.filter((_, i) => i % beatsPer === 0);
    if (cuts.length && cuts[0] < 0.25) cuts.shift();
  } else {
    for (let t = target; t < duration; t += target) cuts.push(t);
  }
  const edges = [0, ...cuts.filter((t) => t > 0.4 && t < duration - 0.4), duration];
  const shots: Shot[] = [];
  const used = new Map<number, number>();
  for (let i = 0; i < edges.length - 1; i++) {
    const clip = clips.length === 1 ? 0 : i % clips.length;
    const dur = edges[i + 1] - edges[i];
    const c = clips[clip];
    const room = Math.max(0, c.duration - dur - 0.1);
    // Each time a clip comes back, use a later part of it
    const n = used.get(clip) ?? 0;
    used.set(clip, n + 1);
    const srcStart = room > 0 ? (Math.min(1, c.duration * 0.15) + n * (dur + 0.7)) % room : 0;
    shots.push({ clip, at: edges[i], dur, srcStart });
  }
  return shots;
}

export function shotAt(shots: Shot[], t: number): number {
  for (let i = shots.length - 1; i >= 0; i--) if (t >= shots[i].at) return i;
  return 0;
}

// ─── drawing ────────────────────────────────────────────────────────────────
function background(ctx: CanvasRenderingContext2D, s: Scene, t: number, frameOf: FrameSource) {
  const { width: w, height: h } = s;
  ctx.fillStyle = "#080808";
  ctx.fillRect(0, 0, w, h);
  if (s.shots.length) {
    const i = shotAt(s.shots, t);
    const sh = s.shots[i];
    const local = t - sh.at;
    const img = frameOf(i, sh.srcStart + local);
    if (img) {
      const punch = 1 + 0.045 * Math.exp(-local / 0.12);
      const drift = 1.04 + 0.04 * (local / Math.max(0.5, sh.dur));
      drawCover(ctx, img, 0, 0, w, h, drift * punch);
    }
    return true;
  }
  if (s.coverBlur) {
    const z = 1.15 + 0.05 * Math.sin((t / Math.max(4, s.duration)) * Math.PI * 2);
    drawCover(ctx, s.coverBlur, 0, 0, w, h, z);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(0, 0, w, h);
  }
  return false;
}

function shade(ctx: CanvasRenderingContext2D, w: number, h: number, top: number, bottom: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, `rgba(0,0,0,${top})`);
  g.addColorStop(0.35, "rgba(0,0,0,0)");
  g.addColorStop(0.55, "rgba(0,0,0,0)");
  g.addColorStop(1, `rgba(0,0,0,${bottom})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function barsRow(ctx: CanvasRenderingContext2D, s: Scene, t: number, x: number, y: number, w: number, h: number, count: number, mirror: boolean) {
  if (!s.bars) return;
  const v = s.bars.at(s.songStart + t);
  const n = Math.min(count, v.length);
  const gap = w / n;
  const bw = Math.max(2, gap * 0.55);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const val = v[i];
    const bh = Math.max(bw, val * h);
    ctx.fillStyle = i % 5 === 0 ? s.accent : "rgba(255,255,255,0.92)";
    ctx.globalAlpha = 0.55 + 0.45 * val;
    const bx = x + i * gap + (gap - bw) / 2;
    if (mirror) roundRect(ctx, bx, y + (h - bh) / 2, bw, bh, bw / 2);
    else roundRect(ctx, bx, y + h - bh, bw, bh, bw / 2);
    ctx.fill();
  }
  ctx.restore();
}

function watermark(ctx: CanvasRenderingContext2D, s: Scene, x: number, y: number, align: CanvasTextAlign = "center") {
  if (!s.watermark) return;
  ctx.save();
  ctx.font = `600 ${Math.round(s.width * 0.022)}px ${BODY}`;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "rgba(255,255,255,0.62)";
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 8;
  ctx.fillText(WATERMARK, x, y);
  ctx.restore();
}

function pill(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, size: number, color: string, alpha = 1) {
  if (!text) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `700 ${size}px ${BODY}`;
  const tw = ctx.measureText(text.toUpperCase()).width;
  const pw = tw + size * 1.6;
  const ph = size * 2;
  roundRect(ctx, cx - pw / 2, y, pw, ph, ph / 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = "#080808";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text.toUpperCase(), cx, y + ph / 2 + 1);
  ctx.restore();
}

function titleBlock(ctx: CanvasRenderingContext2D, s: Scene, t: number, cx: number, top: number, maxW: number, align: CanvasTextAlign = "center") {
  const a = ease((t - 0.15) / 0.6);
  const rise = (1 - a) * 40;
  const big = s.look === "bold" ? 132 : s.look === "minimal" ? 74 : 104;
  const { lines, size } = fitText(ctx, s.look === "bold" ? s.title.toUpperCase() : s.title, HEAD, 700, big, 48, maxW, 2);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.fillStyle = "#fff";
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 24;
  let y = top + rise;
  for (const l of lines) {
    ctx.font = `700 ${size}px ${HEAD}`;
    ctx.fillText(l, cx, y);
    y += size * 1.02;
  }
  if (s.artist) {
    ctx.font = `500 ${Math.round(size * 0.42)}px ${BODY}`;
    ctx.fillStyle = "rgba(255,255,255,0.86)";
    ctx.fillText(s.artist, cx, y + size * 0.12);
    y += size * 0.62;
  }
  ctx.restore();
  return y;
}

function drawReel(ctx: CanvasRenderingContext2D, s: Scene, t: number, frameOf: FrameSource) {
  const { width: w, height: h } = s;
  const hasVideo = background(ctx, s, t, frameOf);
  shade(ctx, w, h, 0.35, s.look === "minimal" ? 0.55 : 0.75);
  const level = s.bars?.level(s.songStart + t) ?? 0;
  if (s.cover && (s.showCover || !hasVideo)) {
    const size = hasVideo ? w * 0.42 : w * 0.7;
    const a = ease(t / 0.5);
    const pulse = 1 + 0.015 * level;
    const sz = size * pulse * (0.94 + 0.06 * a);
    coverCard(ctx, s.cover, (w - sz) / 2, (hasVideo ? h * 0.2 : h * 0.17) + (size - sz) / 2, sz, a);
  }
  const top = h * (s.look === "bold" ? 0.6 : 0.64);
  const end = titleBlock(ctx, s, t, w / 2, top, w * 0.84);
  pill(ctx, s.tagline, w / 2, end + 34, 30, s.accent, ease((t - 0.45) / 0.5));
  if (s.showBars) barsRow(ctx, s, t, w * 0.1, h * 0.86, w * 0.8, h * 0.06, 40, true);
  watermark(ctx, s, w / 2, h - 46);
}

function drawLyric(ctx: CanvasRenderingContext2D, s: Scene, t: number, frameOf: FrameSource) {
  const { width: w, height: h } = s;
  background(ctx, s, t, frameOf);
  ctx.fillStyle = "rgba(0,0,0,0.38)";
  ctx.fillRect(0, 0, w, h);
  shade(ctx, w, h, 0.5, 0.6);
  // song name at the top
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = `700 46px ${HEAD}`;
  ctx.fillText(s.title, w / 2, h * 0.09, w * 0.86);
  ctx.font = `500 32px ${BODY}`;
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.fillText(s.artist, w / 2, h * 0.09 + 60, w * 0.86);
  ctx.restore();

  const lines = s.lyrics.filter((l) => l.text.trim());
  let idx = -1;
  for (let i = 0; i < lines.length; i++) if (t >= lines[i].at) idx = i;
  if (idx >= 0) {
    const line = lines[idx];
    const next = lines[idx + 1]?.at ?? s.duration;
    const dur = Math.max(0.3, next - line.at);
    const local = t - line.at;
    const words = line.text.trim().split(/\s+/);
    const reveal = Math.min(dur * 0.6, 0.22 * words.length);
    const big = s.look === "bold" ? 104 : s.look === "minimal" ? 70 : 88;
    const text = s.look === "bold" ? line.text.toUpperCase() : line.text;
    const { lines: rows, size } = fitText(ctx, text, HEAD, 700, big, 44, w * 0.84, 4);
    const lh = size * 1.12;
    const y0 = h * 0.5 - (rows.length * lh) / 2;
    const fadeOut = clamp((next - t) / 0.18);
    ctx.save();
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.font = `700 ${size}px ${HEAD}`;
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 26;
    let wi = 0;
    rows.forEach((row, r) => {
      const rowWords = row.split(" ");
      let x = (w - ctx.measureText(row).width) / 2;
      const space = ctx.measureText(" ").width;
      for (const word of rowWords) {
        const at = (wi / Math.max(1, words.length)) * reveal;
        const a = ease((local - at) / 0.18);
        ctx.globalAlpha = a * fadeOut;
        ctx.fillStyle = a >= 1 && local - at < 0.35 ? s.accent : "#fff";
        ctx.fillText(word, x, y0 + r * lh + (1 - a) * 18);
        x += ctx.measureText(word).width + space;
        wi++;
      }
    });
    ctx.restore();
  }
  if (s.showBars) barsRow(ctx, s, t, w * 0.2, h * 0.82, w * 0.6, h * 0.04, 28, true);
  watermark(ctx, s, w / 2, h - 46);
}

function drawCanvas(ctx: CanvasRenderingContext2D, s: Scene, t: number, frameOf: FrameSource, frame: number) {
  const { width: w, height: h } = s;
  const T = s.duration;
  const ph = (t / T) * Math.PI * 2;
  if (s.shots.length) {
    background(ctx, s, t, frameOf);
  } else if (s.cover) {
    if (s.motion === "zoom") {
      drawCover(ctx, s.cover, 0, 0, w, h, 1.1 + 0.06 * Math.sin(ph), 18 * Math.sin(ph + Math.PI / 2), 0);
    } else {
      ctx.fillStyle = "#080808";
      ctx.fillRect(0, 0, w, h);
      if (s.coverBlur) drawCover(ctx, s.coverBlur, 0, 0, w, h, 1.2 + 0.04 * Math.sin(ph));
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(0, 0, w, h);
      const size = w * 0.78;
      ctx.save();
      if (s.motion === "float") {
        ctx.translate(w / 2, h / 2 + 16 * Math.sin(ph));
        ctx.rotate(0.022 * Math.sin(ph + 1));
      } else {
        const beat = 0.5 + 0.5 * Math.cos(ph * 4);
        const sc = 1 + 0.03 * beat * beat;
        ctx.translate(w / 2, h / 2);
        ctx.scale(sc, sc);
      }
      coverCard(ctx, s.cover, -size / 2, -size / 2, size);
      ctx.restore();
      // soft light sweep
      const lx = w * (0.5 + 0.7 * Math.sin(ph));
      const g = ctx.createRadialGradient(lx, h * 0.3, 0, lx, h * 0.3, w * 0.9);
      g.addColorStop(0, "rgba(255,190,120,0.16)");
      g.addColorStop(1, "rgba(255,190,120,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  }
  drawGrain(ctx, w, h, frame);
}

function drawYouTube(ctx: CanvasRenderingContext2D, s: Scene, t: number) {
  const { width: w, height: h } = s;
  ctx.fillStyle = "#080808";
  ctx.fillRect(0, 0, w, h);
  if (s.coverBlur) drawCover(ctx, s.coverBlur, 0, 0, w, h, 1.2 + 0.03 * Math.sin(t / 6));
  ctx.fillStyle = "rgba(0,0,0,0.52)";
  ctx.fillRect(0, 0, w, h);
  const level = s.bars?.level(s.songStart + t) ?? 0;
  const size = 600;
  const cx = 170;
  const cy = (h - size) / 2 - 20;
  if (s.cover) {
    const sz = size * (1 + 0.012 * level);
    coverCard(ctx, s.cover, cx + (size - sz) / 2, cy + (size - sz) / 2, sz);
  }
  const x = cx + size + 110;
  const maxW = w - x - 150;
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  if (s.tagline) {
    ctx.font = `700 30px ${BODY}`;
    ctx.fillStyle = s.accent;
    ctx.fillText(s.tagline.toUpperCase(), x, cy + 20);
  }
  const { lines, size: fs } = fitText(ctx, s.title, HEAD, 700, 104, 56, maxW, 2);
  let y = cy + 74;
  ctx.fillStyle = "#fff";
  for (const l of lines) {
    ctx.font = `700 ${fs}px ${HEAD}`;
    ctx.fillText(l, x, y);
    y += fs * 1.02;
  }
  ctx.font = `500 46px ${BODY}`;
  ctx.fillStyle = "rgba(255,255,255,0.78)";
  ctx.fillText(s.artist, x, y + 14, maxW);
  ctx.restore();
  if (s.showBars) barsRow(ctx, s, t, x - 6, cy + 360, maxW + 12, 170, 48, true);
  // progress bar
  const pos = s.songStart + t;
  const py = cy + size - 30;
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  roundRect(ctx, x, py, maxW, 8, 4);
  ctx.fill();
  ctx.fillStyle = "#fff";
  roundRect(ctx, x, py, Math.max(8, maxW * clamp(pos / Math.max(1, s.songDuration))), 8, 4);
  ctx.fill();
  ctx.font = `500 26px ${BODY}`;
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.textBaseline = "top";
  const fmt = (v: number) => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, "0")}`;
  ctx.textAlign = "left";
  ctx.fillText(fmt(pos), x, py + 22);
  ctx.textAlign = "right";
  ctx.fillText(fmt(s.songDuration), x + maxW, py + 22);
  watermark(ctx, s, w - 40, h - 36, "right");
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function postHeadline(p: Scene["post"]): string {
  if (p.headline.trim()) return p.headline.trim();
  if (p.template === "out-now") return "Out now";
  if (p.template === "countdown") return p.days === 0 ? "Out tonight" : `${p.days} ${p.days === 1 ? "day" : "days"} to go`;
  const d = p.date ? new Date(`${p.date}T12:00:00`) : null;
  return d && !Number.isNaN(d.getTime()) ? `Out ${d.getDate()} ${MONTHS[d.getMonth()]}` : "Out soon";
}

function drawPost(ctx: CanvasRenderingContext2D, s: Scene) {
  const { width: w, height: h } = s;
  ctx.fillStyle = "#080808";
  ctx.fillRect(0, 0, w, h);
  const head = postHeadline(s.post);
  if (s.look === "bold" && s.cover) {
    drawCover(ctx, s.cover, 0, 0, w, h, 1);
    const g = ctx.createLinearGradient(0, h * 0.35, 0, h);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.85)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    const { lines, size } = fitText(ctx, head.toUpperCase(), HEAD, 700, 190, 80, w * 0.88, 2);
    let y = h - 90 - (s.artist ? 60 : 0) - (s.title ? 70 : 0) - (lines.length - 1) * size * 0.95;
    ctx.fillStyle = s.accent;
    for (const l of lines) {
      ctx.font = `700 ${size}px ${HEAD}`;
      ctx.fillText(l, w * 0.06, y);
      y += size * 0.95;
    }
    ctx.fillStyle = "#fff";
    ctx.font = `700 60px ${HEAD}`;
    if (s.title) ctx.fillText(s.title, w * 0.06, y + 10, w * 0.88);
    ctx.font = `500 40px ${BODY}`;
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    if (s.artist) ctx.fillText(s.artist, w * 0.06, y + 70, w * 0.88);
    ctx.restore();
  } else {
    if (s.coverBlur) drawCover(ctx, s.coverBlur, 0, 0, w, h, 1.2);
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.fillRect(0, 0, w, h);
    const size = Math.min(w * 0.72, h * 0.5);
    const top = h * 0.5 - size * 0.62 - (h > w * 1.5 ? 60 : 0);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const hs = Math.round(Math.min(130, w * 0.12));
    ctx.font = `700 ${hs}px ${HEAD}`;
    ctx.fillStyle = s.accent;
    ctx.fillText(s.look === "minimal" ? head : head.toUpperCase(), w / 2, top - hs * 0.35, w * 0.9);
    ctx.restore();
    if (s.cover) coverCard(ctx, s.cover, (w - size) / 2, top, size);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#fff";
    ctx.font = `700 ${Math.round(hs * 0.62)}px ${HEAD}`;
    ctx.fillText(s.title, w / 2, top + size + 46, w * 0.88);
    ctx.font = `500 ${Math.round(hs * 0.36)}px ${BODY}`;
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fillText(s.artist, w / 2, top + size + 46 + hs * 0.78, w * 0.88);
    if (s.tagline) pill(ctx, s.tagline, w / 2, top + size + 46 + hs * 1.35, 28, "#fff");
    ctx.restore();
  }
  watermark(ctx, s, w / 2, h - 34);
}

/** Draws one frame of the scene at time t (seconds from the start of the output). */
export function drawFrame(ctx: CanvasRenderingContext2D, s: Scene, t: number, frameOf: FrameSource) {
  const frame = Math.round(t * FPS);
  ctx.save();
  if (s.format === "reel") drawReel(ctx, s, t, frameOf);
  else if (s.format === "lyric") drawLyric(ctx, s, t, frameOf);
  else if (s.format === "canvas") drawCanvas(ctx, s, t, frameOf, frame);
  else if (s.format === "youtube") drawYouTube(ctx, s, t);
  else drawPost(ctx, s);
  ctx.restore();
}

/** Lyrics spread evenly over the video (used until the artist taps along). */
export function spreadLyrics(text: string, duration: number): LyricLine[] {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const step = duration / Math.max(1, lines.length);
  return lines.map((l, i) => ({ text: l, at: Math.round(i * step * 100) / 100 }));
}
