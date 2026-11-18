// Promo Studio (/tools/promo-studio): one tool for all release content made from a song
// and its cover art. Reels with B-roll cut on the beat, lyric reels, Spotify Canvas
// loops, YouTube visualizers and release posts. Everything renders in the browser.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ToolShell } from "../../components/tools/ToolShell";
import { Button } from "../../components/ui/Button";
import { ToolGuide, GuideJumpLinks } from "../../components/guide/ToolGuide";
import { promoStudioGuide } from "../../content/guides/promoStudio";
import { Preview, type PreviewHandle } from "../../components/studio/Preview";
import { BrollPicker } from "../../components/studio/BrollPicker";
import { Alert, DropZone, Field, Panel, PrivacyNote, Progress, Segmented, Toggle, fileBase, inputCls, pillBtn, solidBtn } from "../../components/studio/ui";
import { decodeSong, findBeats, makeBars, sliceBuffer, ANALYSIS_RATE, type BeatGrid, type Song } from "../../lib/studio/audio";
import {
  POST_SIZES,
  SIZES,
  accentFrom,
  blurredCover,
  buildShots,
  spreadLyrics,
  type CanvasMotion,
  type Clip,
  type CutSpeed,
  type Format,
  type LyricLine,
  type Look,
  type PostSize,
  type PostTemplate,
  type Scene,
} from "../../lib/studio/scene";
import { ExportError, exportImage, exportVideo } from "../../lib/studio/export";
import { formatTime, type AnalysisResult, type HookCandidate } from "../../lib/hook/analysis";
import { downloadBlob } from "../../lib/shareCard";
import { useUrlInputs } from "../../lib/shareUrl";

const FORMATS: { id: Format; label: string; sub: string; icon: string }[] = [
  { id: "reel", label: "Reel", sub: "9:16 · B-roll on the beat", icon: "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 6v6l5-3z" },
  { id: "lyric", label: "Lyric reel", sub: "9:16 · tap to sync", icon: "M4 6h16M4 10h10M4 14h16M4 18h8" },
  { id: "canvas", label: "Spotify Canvas", sub: "3–8 s loop, no sound", icon: "M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5m-5-1a1 1 0 1 0 0 2" },
  { id: "youtube", label: "YouTube visualizer", sub: "16:9 · full song", icon: "M3 7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Zm7 2v6l5-3z" },
  { id: "post", label: "Release posts", sub: "Out now, countdown, date", icon: "M4 4h16v16H4zM4 15l5-5 4 4 3-3 4 4" },
];
const TAGLINES: Record<Format, string> = { reel: "Out now", lyric: "", canvas: "", youtube: "Official audio", post: "Link in bio" };
const NEEDS_SONG: Format[] = ["reel", "lyric", "youtube"];
const MAX_SONG_MB = 80;
const MAX_YT_SECONDS = 12 * 60;
const BITRATE: Record<Format, number> = { reel: 10_000_000, lyric: 10_000_000, canvas: 6_000_000, youtube: 8_000_000, post: 0 };

type CoverArt = { img: HTMLImageElement; blur: HTMLCanvasElement; accent: string; name: string };

async function loadImage(src: string, name: string): Promise<CoverArt> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = src;
  await img.decode();
  return { img, blur: blurredCover(img), accent: accentFrom(img), name };
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export default function PromoStudio() {
  const [format, setFormat] = useState<Format>("reel");
  const [song, setSong] = useState<Song | null>(null);
  const [songStatus, setSongStatus] = useState<"idle" | "loading" | "analysing" | "ready" | "error">("idle");
  const [songError, setSongError] = useState("");
  const [hooks, setHooks] = useState<HookCandidate[]>([]);
  const [cover, setCover] = useState<CoverArt | null>(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [tagline, setTagline] = useState(TAGLINES.reel);
  const taglineTouched = useRef(false);
  const [look, setLook] = useState<Look>("clean");
  const [showCover, setShowCover] = useState(true);
  const [showBars, setShowBars] = useState(true);
  const [start, setStart] = useState(0);
  const [len, setLen] = useState(15);
  const [bg, setBg] = useState<"broll" | "cover">("broll");
  const [clips, setClips] = useState<Clip[]>([]);
  const [speed, setSpeed] = useState<CutSpeed>("beat");
  const [lyricsText, setLyricsText] = useState("");
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [synced, setSynced] = useState(false);
  const [syncIdx, setSyncIdx] = useState<number | null>(null);
  const [motion, setMotion] = useState<CanvasMotion>("float");
  const [loopLen, setLoopLen] = useState(8);
  const [postSize, setPostSize] = useState<PostSize>("story");
  const [template, setTemplate] = useState<PostTemplate>("out-now");
  const [headline, setHeadline] = useState("");
  const [date, setDate] = useState("");
  const [days, setDays] = useState(7);
  const [spotifyUrl, setSpotifyUrl] = useState("");
  const [autofill, setAutofill] = useState<"idle" | "loading" | "error">("idle");
  const [autofillError, setAutofillError] = useState("");
  const [exporting, setExporting] = useState<number | null>(null);
  const [exportError, setExportError] = useState("");
  const [result, setResult] = useState<{ url: string; name: string; kind: "video" | "image"; size: number; blob: Blob } | null>(null);
  const [fontsReady, setFontsReady] = useState(0);
  const preview = useRef<PreviewHandle>(null);
  const workerRef = useRef<Worker | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useUrlInputs((q) => {
    const f = q.get("format");
    if (f && FORMATS.some((x) => x.id === f)) changeFormat(f as Format);
  });

  // Make sure the brand fonts are ready before drawing text on the canvas
  useEffect(() => {
    Promise.all(['700 64px "Clash Display"', '500 32px "DM Sans"', '700 32px "DM Sans"'].map((f) => document.fonts?.load(f)))
      .catch(() => undefined)
      .finally(() => setFontsReady((n) => n + 1));
  }, []);

  useEffect(
    () => () => {
      workerRef.current?.terminate();
      abortRef.current?.abort();
    },
    [],
  );

  const changeFormat = (f: Format) => {
    setFormat(f);
    if (!taglineTouched.current) setTagline(TAGLINES[f]);
    setResult(null);
    setExportError("");
    setSyncIdx(null);
    if (f === "lyric" && len === 15) setLen(30);
  };

  // ── song ──
  const bars = useMemo(() => (song ? makeBars(song.mono, 48) : null), [song]);

  const runHooks = useCallback((s: Song, clip: number) => {
    workerRef.current?.terminate();
    const worker = new Worker(new URL("../../lib/hook/hook.worker.ts", import.meta.url), { type: "module" });
    workerRef.current = worker;
    setSongStatus("analysing");
    worker.onmessage = (e: MessageEvent) => {
      const m = e.data as { type: "progress" } | { type: "done"; result: AnalysisResult } | { type: "error"; message: string };
      if (m.type === "done") {
        setHooks(m.result.candidates);
        if (m.result.candidates[0]) setStart(m.result.candidates[0].start);
        setSongStatus("ready");
        worker.terminate();
      } else if (m.type === "error") {
        setHooks([]);
        setSongStatus("ready");
        worker.terminate();
      }
    };
    worker.onerror = () => setSongStatus("ready");
    const copy = s.mono.slice();
    worker.postMessage({ samples: copy, sampleRate: ANALYSIS_RATE, clipSeconds: clip }, [copy.buffer]);
  }, []);

  const onSong = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setSongError("");
    setResult(null);
    if (!/\.(mp3|wav|m4a|aac|flac|ogg)$/i.test(file.name) && !file.type.startsWith("audio/")) {
      setSongStatus("error");
      setSongError("Please choose an MP3, WAV or M4A file.");
      return;
    }
    if (file.size > MAX_SONG_MB * 1024 * 1024) {
      setSongStatus("error");
      setSongError(`That file is ${(file.size / 1024 / 1024).toFixed(0)} MB. Please use a file under ${MAX_SONG_MB} MB (an MP3 export works well).`);
      return;
    }
    setSongStatus("loading");
    try {
      const s = await decodeSong(file);
      setSong(s);
      setStart(0);
      if (!title) setTitle(fileBase(file.name, ""));
      runHooks(s, Math.min(30, len));
    } catch {
      setSongStatus("error");
      setSongError("Your browser couldn't read this file. Try exporting it as an MP3 or WAV.");
    }
  };

  const onCover = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) return;
    try {
      setCover(await loadImage(URL.createObjectURL(f), f.name));
    } catch {
      setAutofillError("That image couldn't be read. Try a JPG or PNG.");
    }
  };

  const fillFromSpotify = async () => {
    setAutofill("loading");
    setAutofillError("");
    try {
      const r = await fetch(`/api/links?url=${encodeURIComponent(spotifyUrl.trim())}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setTitle(d.title);
      setArtist(d.artist);
      if (d.cover) setCover(await loadImage(d.cover.replace(/ab67616d0000(1e02|4851)/, "ab67616d0000b273"), "Spotify cover"));
      setAutofill("idle");
    } catch (e) {
      setAutofill("error");
      setAutofillError(e instanceof Error && e.message ? e.message : "We couldn't read that link.");
    }
  };

  // ── timing ──
  const songDur = song?.duration ?? 0;
  const sectionLen = Math.max(1, Math.min(len, songDur ? songDur - Math.min(start, Math.max(0, songDur - 1)) : len));
  const sectionStart = song ? Math.min(start, Math.max(0, songDur - sectionLen)) : 0;
  const duration =
    format === "canvas" ? loopLen : format === "youtube" ? Math.min(songDur || 30, MAX_YT_SECONDS) : format === "post" ? 4 : sectionLen;
  const songStart = format === "youtube" ? 0 : format === "canvas" || format === "post" ? 0 : sectionStart;

  const grid: BeatGrid | null = useMemo(() => {
    if (!song || (format !== "reel" && format !== "lyric")) return null;
    return findBeats(song.mono, sectionStart, sectionStart + sectionLen);
  }, [song, format, sectionStart, sectionLen]);

  const useBroll = (format === "reel" || format === "lyric" || format === "canvas") && bg === "broll" && clips.length > 0;
  const shots = useMemo(() => {
    if (!useBroll) return [];
    if (format === "canvas") return [{ clip: 0, at: 0, dur: duration, srcStart: Math.min(1, Math.max(0, clips[0].duration - duration - 0.2)) }];
    return buildShots(clips, duration, songStart, grid, speed);
  }, [useBroll, format, clips, duration, songStart, grid, speed]);

  // ── lyrics ──
  useEffect(() => {
    const lines = lyricsText.split("\n").map((l) => l.trim()).filter(Boolean);
    setLyrics((prev) => {
      if (synced && prev.length === lines.length) return prev.map((p, i) => ({ ...p, text: lines[i] }));
      if (synced) setSynced(false);
      return spreadLyrics(lyricsText, duration);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lyricsText, duration]);

  const startSync = () => {
    if (!lyrics.length) return;
    setSyncIdx(0);
    setSynced(true);
    setLyrics((ls) => ls.map((l, i) => ({ ...l, at: i === 0 ? 0 : duration + 1 })));
    preview.current?.play(0);
  };
  const tap = useCallback(() => {
    if (syncIdx === null) return;
    const t = preview.current?.time() ?? 0;
    setLyrics((ls) => ls.map((l, i) => (i === syncIdx ? { ...l, at: Math.round(t * 100) / 100 } : l)));
    const next = syncIdx + 1;
    setSyncIdx(next >= lyrics.length ? null : next);
  }, [syncIdx, lyrics.length]);
  useEffect(() => {
    if (syncIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        tap();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [syncIdx, tap]);

  // ── scene ──
  const size = format === "post" ? POST_SIZES[postSize] : SIZES[format];
  const scene: Scene = useMemo(
    () => ({
      format,
      width: size.w,
      height: size.h,
      duration,
      songStart,
      songDuration: songDur,
      title: title.trim() || "Your song title",
      artist: artist.trim() || "Artist name",
      tagline: tagline.trim(),
      look,
      showCover,
      showBars: showBars && !!bars,
      cover: cover?.img ?? null,
      coverBlur: cover?.blur ?? null,
      accent: cover?.accent ?? "#1db954",
      shots,
      lyrics,
      motion,
      bars,
      beats: grid,
      post: { size: postSize, template, headline, date, days },
      watermark: format !== "canvas",
    }),
    // fontsReady forces a redraw once fonts load
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [format, size.w, size.h, duration, songStart, songDur, title, artist, tagline, look, showCover, showBars, bars, cover, shots, lyrics, motion, grid, postSize, template, headline, date, days, fontsReady],
  );

  const missing: string[] = [];
  if (NEEDS_SONG.includes(format) && !song) missing.push("add your song");
  if ((format === "youtube" || format === "post") && !cover) missing.push("add your cover art");
  if (format === "canvas" && !cover && !useBroll) missing.push("add your cover art or a B-roll clip");
  if (format === "lyric" && !lyrics.length) missing.push("paste your lyrics");

  const doExport = async () => {
    setExportError("");
    setResult((r) => {
      if (r) URL.revokeObjectURL(r.url);
      return null;
    });
    preview.current?.pause();
    const base = fileBase(title || song?.name || "song");
    try {
      if (format === "post") {
        const blob = await exportImage(scene);
        setResult({ url: URL.createObjectURL(blob), name: `${base} - ${template}.png`, kind: "image", size: blob.size, blob });
        return;
      }
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setExporting(0);
      const audio = song && format !== "canvas" ? sliceBuffer(song.full, songStart, songStart + duration, 0.02, format === "youtube" ? 0.05 : 0.4) : null;
      const blob = await exportVideo({ scene, clips, audio, bitrate: BITRATE[format], onProgress: setExporting, signal: ctrl.signal });
      const names: Record<Format, string> = { reel: "reel", lyric: "lyric reel", canvas: "spotify canvas", youtube: "visualizer", post: "post" };
      setResult({ url: URL.createObjectURL(blob), name: `${base} - ${names[format]}.mp4`, kind: "video", size: blob.size, blob });
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setExportError(e instanceof ExportError ? e.message : "Something went wrong while making the video. Try fewer or shorter clips, or an up-to-date Chrome.");
      console.error(e);
    } finally {
      setExporting(null);
      abortRef.current = null;
    }
  };

  const exportLabel = format === "post" ? "Download image" : "Make my video";
  const songNeeded = NEEDS_SONG.includes(format);
  const showSection = format === "reel" || format === "lyric";

  return (
    <ToolShell
      badge="FREE TOOL · PROMO STUDIO"
      title={
        <>
          Promo Studio: <span className="text-accent">Reels, Lyric Videos, Spotify Canvas &amp; More</span>
        </>
      }
      kicker="One song. Every promo you need."
      sub="Turn your song and cover art into a beat-synced reel with free B-roll, a lyric reel, a Spotify Canvas loop, a YouTube visualizer or release posts. Free, in your browser."
      guide={<ToolGuide g={promoStudioGuide} />}
      cta={
        <div className="md:flex md:items-center md:justify-between md:gap-10">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">Made your promo? Put it in front of new listeners.</h2>
            <p className="mt-2 max-w-xl text-muted">We run Meta ad campaigns around your best hook and pitch your song to real playlists.</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 md:mt-0">
            <Button href="/services/meta-ads" size="lg" arrow>
              Meta Ads Service
            </Button>
            <Button href="/planner" variant="secondary" size="lg">
              Plan Your Campaign
            </Button>
          </div>
        </div>
      }
    >
      {/* Format picker */}
      <div role="tablist" aria-label="What do you want to make?" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {FORMATS.map((f) => (
          <button
            key={f.id}
            role="tab"
            type="button"
            aria-selected={format === f.id}
            onClick={() => changeFormat(f.id)}
            className={`flex min-h-20 flex-col items-start justify-center gap-1 rounded-[var(--radius-md)] border px-4 py-3 text-left transition-colors ${
              format === f.id ? "border-accent bg-accent/[0.08]" : "border-line bg-surface hover:border-white/20"
            }`}
          >
            <span className={`flex items-center gap-2 font-heading text-base font-semibold ${format === f.id ? "text-accent" : ""}`}>
              <Icon d={f.icon} />
              {f.label}
            </span>
            <span className="text-xs text-muted">{f.sub}</span>
          </button>
        ))}
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="grid gap-5">
          <PrivacyNote>
            <strong className="font-semibold">Your song never leaves your device.</strong> Everything is made inside your browser, so it's safe for unreleased tracks.
          </PrivacyNote>

          {/* 1. Song + details */}
          <Panel step={1} title={songNeeded ? "Your song and cover" : "Your cover and details"}>
            <Field label="Fill in from Spotify (optional)" htmlFor="ps-spotify" hint="Already out? Paste the Spotify link and we'll fill in the title, artist and cover art.">
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (spotifyUrl.trim()) fillFromSpotify();
                }}
              >
                <input id="ps-spotify" className={inputCls} value={spotifyUrl} onChange={(e) => setSpotifyUrl(e.target.value)} placeholder="https://open.spotify.com/track/…" inputMode="url" />
                <button type="submit" className={pillBtn} disabled={autofill === "loading" || !spotifyUrl.trim()}>
                  {autofill === "loading" ? "Filling…" : "Fill in"}
                </button>
              </form>
            </Field>
            {autofillError && <Alert>{autofillError}</Alert>}

            <div className={`grid gap-3 ${songNeeded ? "sm:grid-cols-2" : ""}`}>
              {songNeeded && (
                <DropZone
                  id="ps-song"
                  accept=".mp3,.wav,.m4a,audio/*"
                  label={song ? song.name : "Add your song"}
                  sub={song ? `${formatTime(song.duration)} · tap to change` : `MP3, WAV or M4A · up to ${MAX_SONG_MB} MB`}
                  onFiles={onSong}
                  icon={<Icon d="M9 18V6l10-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm10-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />}
                />
              )}
              <DropZone
                id="ps-cover"
                accept="image/*"
                label={cover ? "Cover added" : "Add your cover art"}
                sub={cover ? "Tap to change" : "JPG or PNG, square works best"}
                onFiles={onCover}
                icon={cover ? <img src={cover.img.src} alt="" className="h-12 w-12 rounded-md object-cover" /> : <Icon d="M4 4h16v16H4zM4 15l5-5 4 4 3-3 4 4" />}
              />
            </div>
            {songStatus === "loading" && <Progress label="Reading your song…" pulse />}
            {songStatus === "analysing" && <Progress label="Finding the hook…" pulse />}
            {songStatus === "error" && <Alert>{songError}</Alert>}

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Song title" htmlFor="ps-title">
                <input id="ps-title" className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Song title" maxLength={60} />
              </Field>
              <Field label="Artist name" htmlFor="ps-artist">
                <input id="ps-artist" className={inputCls} value={artist} onChange={(e) => setArtist(e.target.value)} placeholder="Artist name" maxLength={60} />
              </Field>
            </div>
          </Panel>

          {/* 2. Section of the song */}
          {showSection && (
            <Panel step={2} title="Pick the part of the song" aside={grid && <span className="num text-xs text-muted">≈ {Math.round(grid.bpm)} BPM</span>}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Segmented
                  label="Length"
                  value={len}
                  onChange={(v) => {
                    setLen(v);
                    if (song) runHooks(song, Math.min(30, v));
                  }}
                  options={(format === "lyric" ? [15, 30, 60] : [15, 30]).map((v) => ({ value: v, label: `${v} sec` }))}
                />
              </div>
              {hooks.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {hooks.map((h) => (
                    <button
                      key={h.rank}
                      type="button"
                      onClick={() => setStart(h.start)}
                      className={`min-h-10 rounded-full border px-4 text-sm font-medium transition-colors ${Math.abs(sectionStart - h.start) < 0.05 ? "border-accent bg-accent/10 text-accent" : "border-line-strong text-muted hover:text-ink"}`}
                    >
                      Hook {h.rank} · {formatTime(h.start)}
                    </button>
                  ))}
                </div>
              )}
              {song ? (
                <Field label={`Starts at ${formatTime(sectionStart)} · ends at ${formatTime(sectionStart + sectionLen)}`} htmlFor="ps-start" hint="The hook buttons come from our Hook Finder. Drag to fine-tune.">
                  <input
                    id="ps-start"
                    type="range"
                    className="range"
                    min={0}
                    max={Math.max(0, songDur - sectionLen)}
                    step={0.1}
                    value={sectionStart}
                    onChange={(e) => setStart(Number(e.target.value))}
                    style={{ ["--fill" as string]: `${(sectionStart / Math.max(1, songDur - sectionLen)) * 100}%` }}
                  />
                </Field>
              ) : (
                <p className="text-sm text-muted">Add your song and we'll suggest the strongest section.</p>
              )}
            </Panel>
          )}

          {/* Lyrics */}
          {format === "lyric" && (
            <Panel step={3} title="Your lyrics">
              <Field label="One line per row, only the lines in this part of the song" htmlFor="ps-lyrics">
                <textarea
                  id="ps-lyrics"
                  rows={6}
                  className={`${inputCls} min-h-36 py-3 leading-relaxed`}
                  value={lyricsText}
                  onChange={(e) => setLyricsText(e.target.value)}
                  placeholder={"Paste the lyrics for this section\nOne line per row\nHindi, Punjabi and English all work"}
                />
              </Field>
              {lyrics.length > 0 && (
                <div className="grid gap-3">
                  {syncIdx === null ? (
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className={solidBtn} onClick={startSync} disabled={!song}>
                        Tap to sync lyrics
                      </button>
                      {synced && (
                        <button
                          type="button"
                          className={pillBtn}
                          onClick={() => {
                            setSynced(false);
                            setLyrics(spreadLyrics(lyricsText, duration));
                          }}
                        >
                          Reset timing
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-[var(--radius-md)] border border-accent/40 bg-accent/[0.06] p-4">
                      <p className="text-sm text-muted">
                        Tap when this line starts (or press Space) · line {syncIdx + 1} of {lyrics.length}
                      </p>
                      <p className="mt-2 font-heading text-xl font-semibold">{lyrics[syncIdx]?.text}</p>
                      <button type="button" onClick={tap} className="mt-4 min-h-14 w-full rounded-2xl bg-accent text-base font-bold text-[#04110a] active:scale-[0.99]">
                        Tap
                      </button>
                    </div>
                  )}
                  <p className="text-xs text-muted">
                    {synced && syncIdx === null
                      ? "Synced. Play the preview to check it. Tap to sync again to redo."
                      : "Until you sync, lines are spread evenly. Syncing takes one play-through: tap as each line starts."}
                  </p>
                </div>
              )}
            </Panel>
          )}

          {/* Background / B-roll */}
          {(format === "reel" || format === "lyric" || format === "canvas") && (
            <Panel
              step={format === "lyric" ? 4 : format === "reel" ? 3 : 2}
              title="Background"
              aside={<Segmented label="Background" value={bg} onChange={setBg} options={[{ value: "broll", label: "B-roll" }, { value: "cover", label: "Cover art" }]} />}
            >
              {bg === "broll" ? (
                <>
                  {format === "canvas" && <p className="text-sm text-muted">A Canvas loops one clip, so we use your first clip.</p>}
                  {format !== "canvas" && clips.length > 1 && (
                    <Field label="How often it cuts">
                      <Segmented
                        label="Cut speed"
                        value={speed}
                        onChange={setSpeed}
                        options={[
                          { value: "fast", label: "Fast" },
                          { value: "beat", label: "Every bar" },
                          { value: "slow", label: "Slow" },
                        ]}
                      />
                    </Field>
                  )}
                  <BrollPicker clips={clips} setClips={setClips} max={format === "canvas" ? 1 : undefined} />
                </>
              ) : (
                <p className="text-sm text-muted">
                  {format === "canvas" ? "Your cover art moves gently on a loop." : "A soft, blurred version of your cover fills the background."}
                </p>
              )}
              {format === "canvas" && bg === "cover" && (
                <Field label="Motion">
                  <Segmented
                    label="Motion"
                    value={motion}
                    onChange={setMotion}
                    options={[
                      { value: "float", label: "Float" },
                      { value: "zoom", label: "Slow zoom" },
                      { value: "pulse", label: "Pulse" },
                    ]}
                  />
                </Field>
              )}
            </Panel>
          )}

          {/* Look and text */}
          <Panel step={format === "lyric" ? 5 : format === "reel" ? 4 : format === "canvas" ? 3 : 2} title={format === "canvas" ? "Loop" : "Look and text"}>
            {format === "canvas" ? (
              <Field label={`Loop length: ${loopLen} seconds`} htmlFor="ps-loop" hint="Spotify plays Canvas loops of 3 to 8 seconds, with no sound. Spotify asks for no text or logos, so we don't add any.">
                <input
                  id="ps-loop"
                  type="range"
                  className="range"
                  min={3}
                  max={8}
                  step={1}
                  value={loopLen}
                  onChange={(e) => setLoopLen(Number(e.target.value))}
                  style={{ ["--fill" as string]: `${((loopLen - 3) / 5) * 100}%` }}
                />
              </Field>
            ) : (
              <>
                {format === "post" && (
                  <>
                    <Field label="Size">
                      <Segmented label="Size" value={postSize} onChange={setPostSize} options={(Object.keys(POST_SIZES) as PostSize[]).map((k) => ({ value: k, label: POST_SIZES[k].label }))} />
                    </Field>
                    <Field label="Post type">
                      <Segmented
                        label="Post type"
                        value={template}
                        onChange={(v) => {
                          setTemplate(v);
                          setHeadline("");
                        }}
                        options={[
                          { value: "out-now", label: "Out now" },
                          { value: "out-on", label: "Release date" },
                          { value: "countdown", label: "Countdown" },
                        ]}
                      />
                    </Field>
                    {template === "out-on" && (
                      <Field label="Release date" htmlFor="ps-date">
                        <input id="ps-date" type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
                      </Field>
                    )}
                    {template === "countdown" && (
                      <Field label="Days to go" htmlFor="ps-days" hint="Make one for each day: change the number and download again.">
                        <input id="ps-days" type="number" min={0} max={60} className={inputCls} value={days} onChange={(e) => setDays(Math.max(0, Math.min(60, Number(e.target.value) || 0)))} />
                      </Field>
                    )}
                    <Field label="Headline (optional)" htmlFor="ps-head" hint="Leave empty to use the post type's headline.">
                      <input id="ps-head" className={inputCls} value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g. New single" maxLength={28} />
                    </Field>
                  </>
                )}
                <Field label="Style">
                  <Segmented
                    label="Style"
                    value={look}
                    onChange={setLook}
                    options={
                      format === "post"
                        ? [
                            { value: "clean", label: "Cover card" },
                            { value: "bold", label: "Full bleed" },
                            { value: "minimal", label: "Soft" },
                          ]
                        : [
                            { value: "clean", label: "Clean" },
                            { value: "bold", label: "Bold" },
                            { value: "minimal", label: "Minimal" },
                          ]
                    }
                  />
                </Field>
                {format !== "lyric" && (
                  <Field label={format === "post" ? "Small label" : "Label"} htmlFor="ps-tag">
                    <input
                      id="ps-tag"
                      className={inputCls}
                      value={tagline}
                      onChange={(e) => {
                        taglineTouched.current = true;
                        setTagline(e.target.value);
                      }}
                      placeholder="e.g. Out now on Spotify"
                      maxLength={32}
                    />
                  </Field>
                )}
                {format !== "post" && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {format === "reel" && useBroll && <Toggle label="Show cover art" checked={showCover} onChange={setShowCover} />}
                    <Toggle label="Moving sound bars" checked={showBars} onChange={setShowBars} />
                  </div>
                )}
              </>
            )}
          </Panel>
        </div>

        {/* Preview + export */}
        <div className="lg:sticky lg:top-24">
          <section aria-labelledby="ps-preview" className="card p-5 md:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="ps-preview" className="font-heading text-xl font-semibold tracking-tight">
                Preview
              </h2>
              <span className="num text-xs text-muted">
                {scene.width}×{scene.height}
                {format !== "post" && ` · ${Math.round(duration)}s`}
              </span>
            </div>
            <div className="mt-4">
              <Preview ref={preview} scene={scene} clips={clips} audio={song?.full ?? null} />
            </div>
            <div className="mt-5 grid gap-3">
              {missing.length > 0 ? (
                <p className="rounded-xl border border-line bg-surface-2 px-4 py-3 text-sm text-muted">To make it, {missing.join(", ")}.</p>
              ) : exporting !== null ? (
                <>
                  <Progress label={format === "youtube" ? "Making your video (a full song takes a minute or two)…" : "Making your video…"} value={exporting} />
                  <button type="button" className={pillBtn} onClick={() => abortRef.current?.abort()}>
                    Cancel
                  </button>
                </>
              ) : (
                <button type="button" onClick={doExport} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 text-base font-semibold text-[#04110a] transition-colors hover:bg-[#21cc5d]">
                  {exportLabel}
                </button>
              )}
              {exportError && <Alert>{exportError}</Alert>}
              {result && (
                <div className="rounded-[var(--radius-md)] border border-accent/40 bg-accent/[0.05] p-4">
                  <p className="font-heading font-semibold">Ready ✓</p>
                  {result.kind === "video" ? (
                    <video src={result.url} controls playsInline className="mx-auto mt-3 max-h-80 rounded-lg bg-black" />
                  ) : (
                    <img src={result.url} alt="Your release post" className="mx-auto mt-3 max-h-80 rounded-lg" />
                  )}
                  <button type="button" onClick={() => downloadBlob(result.blob, result.name)} className={`${solidBtn} mt-3 w-full`}>
                    Download {result.kind === "video" ? "MP4" : "PNG"} · {(result.size / 1024 / 1024).toFixed(1)} MB
                  </button>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {format === "canvas"
                      ? "Upload it in Spotify for Artists → your song → Canvas."
                      : format === "youtube"
                        ? "Upload it to YouTube as your official audio or visualizer."
                        : "Post it, tag us @dhunlabs and we might share it."}
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
      <GuideJumpLinks />
    </ToolShell>
  );
}
