// The animated "your photos → your AI likeness → your ad" demo on /services/ai-visual-creatives.
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { aiCreativesPage } from "../../content/aiCreatives";
import { ShotIcon } from "./ShotIcon";

const { demo, genres, photos } = aiCreativesPage;

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

const BARS = [0.35, 0.6, 0.9, 0.5, 0.75, 1, 0.65, 0.4, 0.8, 0.55, 0.95, 0.45, 0.7, 0.3, 0.85, 0.6];

export function AiDemo() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const g = genres[i];

  useEffect(() => {
    if (reduce || paused) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % genres.length), 2800);
    return () => window.clearInterval(t);
  }, [reduce, paused]);

  return (
    <div className="relative overflow-hidden rounded-[var(--radius-xl)] border border-line bg-surface p-5 sm:p-7 md:p-10">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-96 w-[36rem] rounded-full bg-[radial-gradient(closest-side,var(--color-ai-glow),transparent)] blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-48 -left-32 h-96 w-[32rem] rounded-full bg-[radial-gradient(closest-side,var(--color-meta-glow),transparent)] blur-3xl" />

      <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto_auto] lg:gap-10">
        {/* 1 · Photos */}
        <div>
          <p className="eyebrow flex items-center gap-2 text-ai">
            <span className="num">01</span> {demo.photosLabel}
          </p>
          <ul className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
            {photos.shots.map((s, k) => (
              <li
                key={s.shot}
                className="ai-slot relative flex aspect-[4/5] flex-col items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-dashed border-line-strong bg-white/[0.02] text-muted"
                style={{ animationDelay: `${k * 0.35}s` }}
              >
                <ShotIcon shot={s.shot} className="h-9 w-9 sm:h-11 sm:w-11" />
                <span className="px-1 text-center text-[0.68rem] leading-tight sm:text-xs">{s.title}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 2 · Beam */}
        <div className="flex items-center justify-center lg:flex-col" aria-hidden>
          <span className="ai-beam h-10 w-px lg:h-px lg:w-16" />
          <span className="mx-3 my-0 inline-flex items-center gap-2 rounded-full border border-ai/40 bg-ai/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-ai lg:mx-0 lg:my-3">
            <Sparkle className="h-3.5 w-3.5" /> {demo.aiLabel}
          </span>
          <span className="ai-beam h-10 w-px lg:h-px lg:w-16" />
        </div>

        {/* 3 · The ad */}
        <div className="mx-auto w-full max-w-[17rem]">
          <p className="eyebrow mb-4 flex items-center gap-2 text-ai lg:justify-center">
            <span className="num">03</span> {demo.adLabel}
          </p>
          <div
            className="relative aspect-[9/16] overflow-hidden rounded-[28px] border border-white/15 bg-black shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {demo.sampleVideo ? (
              <video className="absolute inset-0 h-full w-full object-cover" src={demo.sampleVideo} autoPlay muted loop playsInline aria-label="Sample AI visual creative" />
            ) : (
              <>
                <AnimatePresence initial={false}>
                  <motion.div
                    key={g.name}
                    className="absolute inset-0"
                    initial={{ opacity: 0, scale: 1.08 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      background: `radial-gradient(120% 70% at 50% 18%, ${g.from} 0%, ${g.via} 42%, ${g.to} 100%)`,
                    }}
                  />
                </AnimatePresence>
                <Silhouette color={g.from} />
                <div aria-hidden className="absolute inset-0 opacity-[0.22] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
                <div aria-hidden className="ai-scan absolute inset-x-0 h-24" />
              </>
            )}

            {/* Ad chrome */}
            <div aria-hidden className="absolute inset-x-0 top-0 flex items-center gap-2 bg-gradient-to-b from-black/55 to-transparent p-3.5 pb-8">
              <span className="h-7 w-7 rounded-full border border-white/40 bg-white/20" />
              <span className="leading-tight">
                <span className="block text-[0.72rem] font-semibold text-white">{demo.sampleArtist}</span>
                <span className="block text-[0.62rem] text-white/70">Sponsored</span>
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 pt-16">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={g.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.4 }}>
                  <p className="font-heading text-2xl font-semibold tracking-tight text-white">{demo.sampleVideo ? demo.sampleSong : g.name}</p>
                  {!demo.sampleVideo && <p className="mt-0.5 text-[0.72rem] text-white/75">{g.words.join(" · ")}</p>}
                </motion.div>
              </AnimatePresence>
              <div aria-hidden className="mt-3 flex h-6 items-end gap-[3px]">
                {BARS.map((h, k) => (
                  <span key={k} className="ai-bar w-full rounded-full bg-white/80" style={{ height: `${h * 100}%`, animationDelay: `${k * 0.07}s` }} />
                ))}
              </div>
              <span aria-hidden className="mt-3 flex items-center justify-center rounded-full bg-white py-2 text-[0.72rem] font-semibold text-black">
                Listen on Spotify
              </span>
            </div>
          </div>

          {!demo.sampleVideo && (
            <div className="mt-4 flex flex-wrap justify-center gap-1.5" role="group" aria-label="Preview a genre">
              {genres.map((x, k) => (
                <button
                  key={x.name}
                  type="button"
                  onClick={() => {
                    setI(k);
                    setPaused(true);
                  }}
                  aria-pressed={k === i}
                  className={`min-h-9 rounded-full border px-3 text-xs font-medium transition-colors ${
                    k === i ? "border-ai/60 bg-ai/15 text-ink" : "border-line-strong text-muted hover:text-ink"
                  }`}
                >
                  {x.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2zm7 12l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9L19 14z" />
    </svg>
  );
}

/** A stylised artist: head and shoulders, rim-lit in the genre's colour. */
function Silhouette({ color }: { color: string }) {
  return (
    <svg aria-hidden viewBox="0 0 270 480" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="ai-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b0b10" stopOpacity="0.85" />
          <stop offset="1" stopColor="#000" stopOpacity="1" />
        </linearGradient>
      </defs>
      <motion.g animate={{ y: [0, -4, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
        <path
          d="M135 150c-30 0-50 24-50 56 0 20 8 38 20 48l-4 22c-40 10-76 30-92 62-10 20-14 60-14 142h280c0-82-4-122-14-142-16-32-52-52-92-62l-4-22c12-10 20-28 20-48 0-32-20-56-50-56z"
          fill="url(#ai-body)"
          stroke={color}
          strokeOpacity="0.75"
          strokeWidth="1.5"
          style={{ transition: "stroke 0.9s" }}
        />
      </motion.g>
    </svg>
  );
}
