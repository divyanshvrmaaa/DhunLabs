// Live preview for the Promo Studio: plays the song section and draws the same
// frames the export will, using <video> elements for the B-roll.
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { audioContext } from "../../lib/studio/audio";
import { drawFrame, shotAt, type Clip, type Scene } from "../../lib/studio/scene";

export interface PreviewHandle {
  /** Current time in the preview (seconds from the start of the output). */
  time(): number;
  play(from?: number): void;
  pause(): void;
  playing(): boolean;
}

interface Props {
  scene: Scene;
  clips: Clip[];
  audio: AudioBuffer | null;
  /** Called on every frame while playing (used by the lyric tap-sync). */
  onTick?: (t: number) => void;
  onPlayState?: (playing: boolean) => void;
}

const fmt = (v: number) => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, "0")}`;

export const Preview = forwardRef<PreviewHandle, Props>(function Preview({ scene, clips, audio, onTick, onPlayState }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videos = useRef(new Map<string, HTMLVideoElement>());
  const state = useRef({ playing: false, t: 0, t0: 0, raf: 0, ctx: null as AudioContext | null, src: null as AudioBufferSourceNode | null, wall: 0 });
  const sceneRef = useRef(scene);
  const clipsRef = useRef(clips);
  const tickRef = useRef(onTick);
  sceneRef.current = scene;
  clipsRef.current = clips;
  tickRef.current = onTick;
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);

  const scale = Math.min(1, (scene.width > scene.height ? 960 : 540) / scene.width);

  // Keep one hidden <video> per clip
  useEffect(() => {
    const map = videos.current;
    for (const c of clips) {
      if (map.has(c.id)) continue;
      const v = document.createElement("video");
      v.muted = true;
      v.playsInline = true;
      v.preload = "auto";
      v.crossOrigin = "anonymous";
      v.src = c.url;
      const redraw = () => !state.current.playing && draw(state.current.t || Math.min(1.2, sceneRef.current.duration / 2));
      v.addEventListener("seeked", redraw);
      v.addEventListener("loadeddata", redraw);
      map.set(c.id, v);
    }
    for (const [id, v] of map) {
      if (!clips.some((c) => c.id === id)) {
        v.pause();
        v.removeAttribute("src");
        v.load();
        map.delete(id);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clips]);

  const draw = useCallback((t: number) => {
    const c = canvasRef.current;
    if (!c) return;
    const s = sceneRef.current;
    const ctx = c.getContext("2d")!;
    const k = c.width / s.width;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    const live = state.current.playing;
    drawFrame(ctx, s, t, (i, srcT) => {
      const sh = s.shots[i];
      const clip = clipsRef.current[sh.clip];
      const v = clip && videos.current.get(clip.id);
      if (!v) return null;
      const target = clip.duration > 0.5 ? srcT % Math.max(0.5, clip.duration - 0.08) : srcT;
      if (live) {
        for (const [id, other] of videos.current) if (id !== clip.id && !other.paused) other.pause();
        if (Math.abs(v.currentTime - target) > 0.3) v.currentTime = target;
        if (v.paused) v.play().catch(() => undefined);
      } else if (Math.abs(v.currentTime - target) > 0.04 && !v.seeking) {
        v.currentTime = target;
      }
      return v.readyState >= 2 ? v : null;
    });
  }, []);

  const stop = useCallback(() => {
    const st = state.current;
    cancelAnimationFrame(st.raf);
    if (st.src) {
      st.src.onended = null;
      try {
        st.src.stop();
      } catch {
        /* already stopped */
      }
      st.src = null;
    }
    for (const v of videos.current.values()) v.pause();
    st.playing = false;
    setPlaying(false);
    onPlayState?.(false);
  }, [onPlayState]);

  const play = useCallback(
    async (from?: number) => {
      stop();
      const st = state.current;
      const s = sceneRef.current;
      const start = from ?? (st.t >= s.duration - 0.05 ? 0 : st.t);
      st.t = start;
      st.playing = true;
      setPlaying(true);
      onPlayState?.(true);
      const useAudio = !!audio && s.format !== "canvas" && s.format !== "post";
      if (useAudio) {
        st.ctx ??= audioContext();
        await st.ctx.resume();
        const src = st.ctx.createBufferSource();
        src.buffer = audio;
        src.connect(st.ctx.destination);
        src.start(0, s.songStart + start, Math.max(0.05, s.duration - start));
        st.src = src;
        st.t0 = st.ctx.currentTime - start;
      } else {
        st.wall = performance.now() - start * 1000;
      }
      const loop = () => {
        const sc = sceneRef.current;
        let t = useAudio ? st.ctx!.currentTime - st.t0 : (performance.now() - st.wall) / 1000;
        if (t >= sc.duration) {
          if (!useAudio && sc.format === "canvas") {
            st.wall = performance.now();
            t = 0;
          } else {
            st.t = sc.duration;
            draw(sc.duration - 0.001);
            setTime(sc.duration);
            stop();
            return;
          }
        }
        st.t = t;
        draw(t);
        setTime(t);
        tickRef.current?.(t);
        st.raf = requestAnimationFrame(loop);
      };
      st.raf = requestAnimationFrame(loop);
    },
    [audio, draw, stop, onPlayState],
  );

  useImperativeHandle(ref, () => ({ time: () => state.current.t, play, pause: stop, playing: () => state.current.playing }), [play, stop]);

  // Redraw when anything changes while paused
  useEffect(() => {
    if (state.current.t > scene.duration) state.current.t = 0;
    // At 0:00 the titles haven't faded in yet, so show the frame at 1.2 s as a poster
    if (!state.current.playing) draw(scene.format === "post" ? 2 : state.current.t || Math.min(1.2, scene.duration / 2));
  }, [scene, draw]);

  // Stop when leaving the page
  useEffect(
    () => () => {
      stop();
      state.current.ctx?.close().catch(() => undefined);
    },
    [stop],
  );

  // Stop if the audio or format changes under us
  useEffect(() => stop(), [audio, scene.format, stop]);

  const seek = (t: number) => {
    const st = state.current;
    st.t = t;
    setTime(t);
    if (st.playing) play(t);
    else draw(t);
  };

  const portrait = scene.height > scene.width;
  const curShot = scene.shots.length ? shotAt(scene.shots, time) + 1 : 0;

  return (
    <div>
      <div className={`mx-auto overflow-hidden rounded-[var(--radius-md)] border border-line bg-black ${portrait ? "max-w-[300px] md:max-w-[340px]" : "w-full"}`}>
        <canvas
          ref={canvasRef}
          width={Math.round(scene.width * scale)}
          height={Math.round(scene.height * scale)}
          className="block h-auto w-full"
          role="img"
          aria-label={`Preview of your ${scene.format === "post" ? "post" : "video"}`}
        />
      </div>
      {scene.format !== "post" && (
        <div className="mx-auto mt-4 flex max-w-[480px] items-center gap-3">
          <button
            type="button"
            onClick={() => (playing ? stop() : play())}
            aria-label={playing ? "Pause preview" : "Play preview"}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-bg transition-colors hover:bg-accent"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
              {playing ? <path d="M7 6h4v12H7zM13 6h4v12h-4z" fill="currentColor" /> : <path d="M8 5v14l11-7z" fill="currentColor" />}
            </svg>
          </button>
          <input
            type="range"
            className="range min-w-0 flex-1"
            min={0}
            max={scene.duration}
            step={0.01}
            value={Math.min(time, scene.duration)}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Preview position"
            style={{ ["--fill" as string]: `${(Math.min(time, scene.duration) / scene.duration) * 100}%` }}
          />
          <span className="num w-20 shrink-0 text-right text-xs text-muted">
            {fmt(time)} / {fmt(scene.duration)}
          </span>
        </div>
      )}
      {scene.shots.length > 1 && (
        <p className="mt-2 text-center text-xs text-muted">
          Shot {curShot} of {scene.shots.length} · cuts land on the beat
        </p>
      )}
    </div>
  );
});
