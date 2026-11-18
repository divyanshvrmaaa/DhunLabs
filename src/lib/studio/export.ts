// Promo Studio export: draws every frame of the scene and encodes an MP4 (H.264 video,
// AAC audio) right in the browser with Mediabunny. Faster than real time on most
// laptops and phones, and nothing is uploaded.
import {
  ALL_FORMATS,
  AudioBufferSource,
  BlobSource,
  BufferTarget,
  CanvasSink,
  CanvasSource,
  Input,
  Mp4OutputFormat,
  Output,
  canEncodeAudio,
  canEncodeVideo,
  type WrappedCanvas,
} from "mediabunny";
import { FPS, drawFrame, type Clip, type Scene } from "./scene";

export class ExportError extends Error {}

let aacReady: Promise<void> | null = null;
async function ensureAac() {
  if (await canEncodeAudio("aac")) return;
  aacReady ??= import("@mediabunny/aac-encoder").then((m) => m.registerAacEncoder());
  await aacReady;
}

/** Reads a clip's size and length (for clips the artist adds from their phone). */
export async function probeClip(blob: Blob): Promise<{ width: number; height: number; duration: number }> {
  const input = new Input({ source: new BlobSource(blob), formats: ALL_FORMATS });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new ExportError("That file has no video in it.");
    if (!(await track.canDecode())) throw new ExportError("Your browser can't read this video. Try an MP4 (H.264) file.");
    const [width, height, duration] = await Promise.all([track.getDisplayWidth(), track.getDisplayHeight(), input.computeDuration()]);
    return { width, height, duration };
  } finally {
    input.dispose?.();
  }
}

export async function exportVideo(opts: {
  scene: Scene;
  clips: Clip[];
  audio: AudioBuffer | null;
  bitrate: number;
  onProgress: (p: number) => void;
  signal: AbortSignal;
}): Promise<Blob> {
  const { scene, clips, audio, bitrate, onProgress, signal } = opts;
  const { width, height, duration } = scene;
  if (typeof VideoEncoder === "undefined" || !(await canEncodeVideo("avc", { width, height, bitrate }))) {
    throw new ExportError("This browser can't make MP4 videos. Please use an up-to-date Chrome, Edge or Safari.");
  }
  if (audio) await ensureAac();

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false })!;

  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: new BufferTarget() });
  const video = new CanvasSource(canvas, { codec: "avc", bitrate, keyFrameInterval: 2 });
  output.addVideoTrack(video, { frameRate: FPS });
  let sound: AudioBufferSource | null = null;
  if (audio) {
    sound = new AudioBufferSource({ codec: "aac", bitrate: 192_000 });
    output.addAudioTrack(sound);
  }

  // One decoder per B-roll clip that is actually used
  const inputs: Input[] = [];
  const sinks = new Map<number, CanvasSink>();
  for (const shot of scene.shots) {
    if (sinks.has(shot.clip)) continue;
    const input = new Input({ source: new BlobSource(clips[shot.clip].blob), formats: ALL_FORMATS });
    inputs.push(input);
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new ExportError(`"${clips[shot.clip].label}" has no video in it.`);
    const dw = await track.getDisplayWidth();
    const dh = await track.getDisplayHeight();
    // Decode at about the size we draw at, not bigger
    const scale = Math.min(1, (Math.max(width, height) * 1.1) / Math.max(dw, dh));
    sinks.set(shot.clip, new CanvasSink(track, { width: Math.round((dw * scale) / 2) * 2, height: Math.round((dh * scale) / 2) * 2, fit: "fill", poolSize: 3 }));
  }

  try {
    await output.start();
    if (sound && audio) await sound.add(audio);

    const total = Math.round(duration * FPS);
    let shotIdx = -1;
    let iter: AsyncGenerator<WrappedCanvas | null> | null = null;
    let current: CanvasImageSource | null = null;
    for (let f = 0; f < total; f++) {
      if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
      const t = f / FPS;
      if (scene.shots.length) {
        let i = shotIdx < 0 ? 0 : shotIdx;
        while (i + 1 < scene.shots.length && t >= scene.shots[i + 1].at) i++;
        if (i !== shotIdx) {
          shotIdx = i;
          await iter?.return(undefined);
          const sh = scene.shots[i];
          const clip = clips[sh.clip];
          const frames = Math.ceil(sh.dur * FPS) + 2;
          const loopLen = Math.max(0.5, clip.duration - 0.08);
          const stamps = Array.from({ length: frames }, (_, k) => {
            const s = sh.srcStart + k / FPS;
            return s < loopLen ? s : s % loopLen;
          });
          // keep timestamps rising so the decoder never jumps back mid-shot
          const sorted = stamps.every((v, k) => k === 0 || v >= stamps[k - 1]) ? stamps : stamps.map((_, k) => Math.min(loopLen, sh.srcStart + k / FPS));
          iter = sinks.get(sh.clip)!.canvasesAtTimestamps(sorted);
        }
        const next = await iter!.next();
        if (!next.done && next.value) current = next.value.canvas as CanvasImageSource;
      }
      drawFrame(ctx, scene, t, () => current);
      await video.add(t, 1 / FPS);
      if (f % 5 === 0) onProgress(f / total);
    }
    await iter?.return(undefined);
    video.close();
    sound?.close();
    await output.finalize();
    onProgress(1);
    const buf = (output.target as BufferTarget).buffer;
    if (!buf) throw new ExportError("The video couldn't be finished.");
    return new Blob([buf], { type: "video/mp4" });
  } catch (e) {
    if (output.state !== "finalized" && output.state !== "canceled") await output.cancel().catch(() => undefined);
    throw e;
  } finally {
    for (const i of inputs) i.dispose?.();
  }
}

/** Renders a still (release posts) to a PNG. */
export function exportImage(scene: Scene): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = scene.width;
  canvas.height = scene.height;
  const ctx = canvas.getContext("2d")!;
  drawFrame(ctx, scene, 2, () => null);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new ExportError("Couldn't save the image."))), "image/png"));
}
