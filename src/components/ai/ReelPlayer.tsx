// A vertical (9:16) reel from a real campaign. Shows the poster first and only
// downloads the video when someone presses play, so the page stays light.
import { useRef, useState } from "react";

export function ReelPlayer({ src, poster, label, artist }: { src: string; poster: string; label: string; artist: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const start = () => {
    setStarted(true);
    // Wait a tick so the controls are on before playing.
    requestAnimationFrame(() => ref.current?.play().catch(() => {}));
  };

  return (
    <figure className="w-full">
      <div className="relative aspect-[9/16] overflow-hidden rounded-[22px] border border-white/15 bg-black shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]">
        <video
          ref={ref}
          className="absolute inset-0 h-full w-full object-cover"
          src={src}
          poster={poster}
          preload="none"
          playsInline
          controls={started}
          aria-label={`AI visual creative for ${artist}: ${label}`}
        />
        {!started && (
          <button type="button" onClick={start} className="group absolute inset-0 flex flex-col justify-between text-left" aria-label={`Play: ${label}`}>
            <span className="m-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-white backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-ai" /> Made with AI
            </span>
            <span className="flex flex-1 items-center justify-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-black shadow-2xl transition-transform duration-500 group-hover:scale-110">
                <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6" aria-hidden>
                  <path d="M8 5v14l11-7z" fill="currentColor" />
                </svg>
              </span>
            </span>
            <span className="bg-gradient-to-t from-black/80 to-transparent p-3 pt-10 text-xs text-white/85">Sound on</span>
          </button>
        )}
      </div>
      <figcaption className="mt-2.5 text-sm text-muted">{label}</figcaption>
    </figure>
  );
}
