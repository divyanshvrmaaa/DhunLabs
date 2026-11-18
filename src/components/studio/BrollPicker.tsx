// B-roll picker: search Pixabay's free stock videos (through /api/broll) or add
// your own clips. Picked clips are downloaded into the browser for the export.
import { useEffect, useRef, useState } from "react";
import type { BrollClip } from "../../lib/studio/brollTypes";
import { probeClip } from "../../lib/studio/export";
import type { Clip } from "../../lib/studio/scene";
import { Alert, DropZone, inputCls, pillBtn } from "./ui";

export const MAX_CLIPS = 6;
const MOODS = ["Night city", "Rain", "Sunset", "Road trip", "Ocean", "Neon", "Clouds", "Crowd", "Mountains", "Smoke", "Love", "Fire"];
const mb = (n: number) => `${(n / 1024 / 1024).toFixed(0)} MB`;

async function download(url: string, onProgress: (p: number) => void, signal: AbortSignal): Promise<Blob> {
  const r = await fetch(url, { signal });
  if (!r.ok || !r.body) throw new Error("download");
  const total = Number(r.headers.get("content-length")) || 0;
  const reader = r.body.getReader();
  const parts: BlobPart[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value as BlobPart);
    got += value.length;
    if (total) onProgress(got / total);
  }
  return new Blob(parts, { type: "video/mp4" });
}

export function BrollPicker({ clips, setClips, max = MAX_CLIPS }: { clips: Clip[]; setClips: (f: (c: Clip[]) => Clip[]) => void; max?: number }) {
  const [q, setQ] = useState("Night city");
  const [results, setResults] = useState<BrollClip[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<Record<number, number>>({});
  const [hover, setHover] = useState<number | null>(null);
  const aborts = useRef(new Map<number, AbortController>());

  const search = async (term: string) => {
    setQ(term);
    setLoading(true);
    setError("");
    try {
      const r = await fetch(`/api/broll?q=${encodeURIComponent(term)}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setResults(d.clips);
      if (!d.clips.length) setError("No videos found for that. Try a simpler word, like “rain” or “city”.");
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "B-roll search isn't working right now. You can still add your own clips.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search(q);
    const a = aborts.current;
    return () => a.forEach((c) => c.abort());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const picked = (id: number) => clips.some((c) => c.id === `px-${id}`);
  const full = clips.length + Object.keys(pending).length >= max;

  const toggle = async (r: BrollClip) => {
    const id = `px-${r.id}`;
    if (picked(r.id)) {
      setClips((cs) => cs.filter((c) => c.id !== id));
      return;
    }
    if (pending[r.id] !== undefined) {
      aborts.current.get(r.id)?.abort();
      return;
    }
    if (full) return;
    const ctrl = new AbortController();
    aborts.current.set(r.id, ctrl);
    setPending((p) => ({ ...p, [r.id]: 0 }));
    try {
      const blob = await download(r.file, (p) => setPending((s) => (s[r.id] === undefined ? s : { ...s, [r.id]: p })), ctrl.signal);
      const clip: Clip = {
        id,
        label: `Pixabay #${r.id}`,
        url: URL.createObjectURL(blob),
        blob,
        width: r.width,
        height: r.height,
        duration: r.duration,
        credit: { user: r.user, page: r.page },
      };
      setClips((cs) => (cs.length >= max ? cs : [...cs, clip]));
    } catch {
      if (!ctrl.signal.aborted) setError("That clip didn't download. Check your connection and try again.");
    } finally {
      aborts.current.delete(r.id);
      setPending((p) => {
        const n = { ...p };
        delete n[r.id];
        return n;
      });
    }
  };

  const addOwn = async (files: File[]) => {
    setError("");
    for (const f of files.slice(0, max - clips.length)) {
      if (!f.type.startsWith("video/") && !/\.(mp4|mov|webm|m4v)$/i.test(f.name)) continue;
      if (f.size > 300 * 1024 * 1024) {
        setError(`${f.name} is over 300 MB. Trim it first or export a shorter clip.`);
        continue;
      }
      try {
        const meta = await probeClip(f);
        setClips((cs) => (cs.length >= max ? cs : [...cs, { id: `own-${f.name}-${f.size}-${Date.now()}`, label: f.name, url: URL.createObjectURL(f), blob: f, ...meta }]));
      } catch (e) {
        setError(e instanceof Error && e.message ? `${f.name}: ${e.message}` : `${f.name} couldn't be read.`);
      }
    }
  };

  const move = (i: number, d: -1 | 1) =>
    setClips((cs) => {
      const n = [...cs];
      const j = i + d;
      if (j < 0 || j >= n.length) return cs;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  return (
    <div className="grid gap-4">
      {clips.length > 0 && (
        <div>
          <p className="text-sm font-medium text-muted">
            Your clips ({clips.length}/{max}) · they play in this order
          </p>
          <ol className="mt-2 grid gap-2">
            {clips.map((c, i) => (
              <li key={c.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2 p-2 pr-3">
                <video src={c.url} muted playsInline preload="metadata" className="h-14 w-10 shrink-0 rounded-md bg-black object-cover" aria-hidden />
                <span className="min-w-0 flex-1 truncate text-sm">
                  <span className="num mr-1.5 text-muted">{i + 1}.</span>
                  {c.credit ? `Pixabay · ${c.credit.user}` : c.label}
                  <span className="ml-2 text-xs text-muted">{Math.round(c.duration)}s</span>
                </span>
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="h-9 w-9 rounded-full text-muted hover:bg-white/5 hover:text-ink disabled:opacity-30" aria-label={`Move clip ${i + 1} earlier`}>
                  ↑
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === clips.length - 1} className="h-9 w-9 rounded-full text-muted hover:bg-white/5 hover:text-ink disabled:opacity-30" aria-label={`Move clip ${i + 1} later`}>
                  ↓
                </button>
                <button type="button" onClick={() => setClips((cs) => cs.filter((x) => x.id !== c.id))} className="h-9 w-9 rounded-full text-muted hover:bg-white/5 hover:text-[#ff7a59]" aria-label={`Remove clip ${i + 1}`}>
                  ✕
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) search(q.trim());
        }}
      >
        <label htmlFor="broll-q" className="sr-only">
          Search free B-roll
        </label>
        <input id="broll-q" className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search free videos: rain, city, sunset…" />
        <button type="submit" className={pillBtn}>
          Search
        </button>
      </form>
      <div className="flex flex-wrap gap-2">
        {MOODS.map((m) => (
          <button key={m} type="button" onClick={() => search(m)} className={`min-h-9 rounded-full border px-3 text-xs font-medium transition-colors ${q === m ? "border-accent text-accent" : "border-line-strong text-muted hover:text-ink"}`}>
            {m}
          </button>
        ))}
      </div>
      {error && <Alert>{error}</Alert>}
      <div className={`grid grid-cols-3 gap-2 sm:grid-cols-4 ${loading ? "opacity-50" : ""}`} aria-busy={loading}>
        {results.map((r) => {
          const on = picked(r.id);
          const p = pending[r.id];
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => toggle(r)}
              onMouseEnter={() => setHover(r.id)}
              onMouseLeave={() => setHover(null)}
              disabled={!on && p === undefined && full}
              aria-pressed={on}
              aria-label={`${on ? "Remove" : "Add"} clip by ${r.user}, ${r.duration} seconds`}
              className={`group relative aspect-[3/4] overflow-hidden rounded-lg border-2 bg-surface-3 text-left transition-colors disabled:opacity-40 ${on ? "border-accent" : "border-transparent hover:border-white/30"}`}
            >
              {hover === r.id ? (
                <video src={r.preview} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <img src={r.thumb} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              )}
              <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 text-[10px] font-semibold text-white">{r.duration}s</span>
              <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1.5 text-[10px] text-white/80">{mb(r.fileSize)}</span>
              {on && <span className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-[#04110a]">✓</span>}
              {p !== undefined && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm font-semibold text-white">
                  {Math.round(p * 100)}%
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p className="text-xs leading-relaxed text-muted">
        Free videos from{" "}
        <a href="https://pixabay.com/videos/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
          Pixabay
        </a>{" "}
        (free to use, no credit required). Tap to add, tap again to remove. Clips download to your device only, so keep an eye on mobile data.
      </p>
      <DropZone id="own-clips" accept="video/*,.mp4,.mov,.m4v,.webm" multiple compact label="Or add your own clips" sub="MP4 or MOV from your phone · up to 300 MB each" onFiles={addOwn} />
    </div>
  );
}
