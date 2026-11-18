// The smart link page itself (used on /l/... and as the live preview in the tool).
import { PLATFORMS, type FoundLink } from "../../lib/smartLink";

function PlatformIcon({ color }: { color: string }) {
  return (
    <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={{ background: `${color}22`, color }}>
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
        <path d="M8 5v14l11-7z" />
      </svg>
    </span>
  );
}

export function LinkCard({ title, artist, cover, links, compact, onLinkClick }: { title: string; artist: string; cover: string; links: FoundLink[]; compact?: boolean; onLinkClick?: (l: FoundLink) => void }) {
  return (
    <div className="relative isolate overflow-hidden">
      {cover && <img src={cover} alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-60 blur-3xl" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/30 via-black/60 to-black/90" />
      <div className={`mx-auto flex w-full max-w-md flex-col items-center px-5 ${compact ? "py-7" : "py-10 md:py-14"}`}>
        {cover ? (
          <img src={cover} alt={`${title} cover art`} className={`${compact ? "w-44" : "w-60 md:w-72"} aspect-square rounded-2xl object-cover shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8)]`} />
        ) : (
          <div className={`${compact ? "w-44" : "w-60"} aspect-square rounded-2xl bg-surface-3`} />
        )}
        <h1 className={`mt-6 text-center font-heading font-semibold tracking-tight text-white ${compact ? "text-2xl" : "text-3xl md:text-4xl"}`}>{title}</h1>
        <p className="mt-1 text-center text-white/75">{artist}</p>
        <ul className="mt-7 grid w-full gap-2.5">
          {links.map((l) => {
            const p = PLATFORMS[l.platform];
            return (
              <li key={l.platform}>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onLinkClick?.(l)}
                  className="flex min-h-14 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-3 pr-4 text-white backdrop-blur transition-colors hover:border-white/25 hover:bg-white/[0.12]"
                >
                  <PlatformIcon color={p.color} />
                  <span className="flex-1 font-semibold">{p.name}</span>
                  <span className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold">{l.kind === "search" ? "Search" : p.action}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
