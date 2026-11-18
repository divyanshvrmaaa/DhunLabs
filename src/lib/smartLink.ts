// Smart Link: one page with every streaming link for a song, made from one Spotify link.
// The page lives at /l/<spotify track id> (or /l/album/<id>). Platform links are looked
// up fresh by /api/links; anything the artist changed or hid is kept in the URL.
import type { FoundLink, LinkLookup, Platform } from "../../api/links";

export type { FoundLink, LinkLookup, Platform };

export const PLATFORMS: Record<Platform, { name: string; key: string; color: string; action: string }> = {
  spotify: { name: "Spotify", key: "sp", color: "#1db954", action: "Play" },
  apple: { name: "Apple Music", key: "am", color: "#fa2d48", action: "Play" },
  youtube: { name: "YouTube", key: "yt", color: "#ff0033", action: "Watch" },
  ytmusic: { name: "YouTube Music", key: "ym", color: "#ff4e45", action: "Play" },
  jiosaavn: { name: "JioSaavn", key: "js", color: "#2bc5b4", action: "Play" },
  amazon: { name: "Amazon Music", key: "az", color: "#25d1da", action: "Play" },
  deezer: { name: "Deezer", key: "dz", color: "#a238ff", action: "Play" },
};
export const ORDER: Platform[] = ["spotify", "apple", "youtube", "ytmusic", "jiosaavn", "amazon", "deezer"];

/** Only links on the platform's own site are allowed in a smart link (no redirects to strangers). */
const HOSTS: Record<Platform, RegExp> = {
  spotify: /^https:\/\/(open\.spotify\.com|spotify\.link)\//,
  apple: /^https:\/\/(music\.apple\.com|itunes\.apple\.com)\//,
  youtube: /^https:\/\/(www\.youtube\.com|youtube\.com|youtu\.be|m\.youtube\.com)\//,
  ytmusic: /^https:\/\/music\.youtube\.com\//,
  jiosaavn: /^https:\/\/(www\.)?jiosaavn\.com\//,
  amazon: /^https:\/\/(music\.amazon\.[a-z.]+|www\.amazon\.[a-z.]+|amazon\.[a-z.]+)\//,
  deezer: /^https:\/\/(www\.deezer\.com|deezer\.page\.link|link\.deezer\.com)\//,
};
export const validFor = (p: Platform, url: string) => HOSTS[p].test(url.trim());

export interface Edits {
  /** Links the artist pasted to replace or add a platform. */
  set: Partial<Record<Platform, string>>;
  /** Platforms the artist hid. */
  hide: Platform[];
}

export function smartPath(type: "track" | "album", id: string): string {
  return type === "album" ? `/l/album/${id}` : `/l/${id}`;
}

/** Query string that carries the artist's edits. */
export function editsQuery(e: Edits): string {
  const q = new URLSearchParams();
  for (const p of ORDER) {
    const v = e.set[p];
    if (v && validFor(p, v)) q.set(PLATFORMS[p].key, v.trim());
  }
  if (e.hide.length) q.set("x", e.hide.map((p) => PLATFORMS[p].key).join(","));
  const s = q.toString();
  return s ? `?${s}` : "";
}

export function readEdits(q: URLSearchParams): Edits {
  const set: Edits["set"] = {};
  for (const p of ORDER) {
    const v = q.get(PLATFORMS[p].key);
    if (v && validFor(p, v)) set[p] = v;
  }
  const keys = (q.get("x") ?? "").split(",");
  return { set, hide: ORDER.filter((p) => keys.includes(PLATFORMS[p].key)) };
}

/** Final list of buttons: looked-up links, with the artist's edits applied, in a fixed order. */
export function applyEdits(found: FoundLink[], e: Edits): FoundLink[] {
  return ORDER.flatMap((p) => {
    if (e.hide.includes(p)) return [];
    if (e.set[p]) return [{ platform: p, url: e.set[p]!, kind: "found" as const }];
    const f = found.find((l) => l.platform === p);
    return f ? [f] : [];
  });
}

export async function fetchLookup(spotifyUrl: string, signal?: AbortSignal): Promise<LinkLookup> {
  const r = await fetch(`/api/links?url=${encodeURIComponent(spotifyUrl)}`, { signal });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "We couldn't read that link.");
  return d as LinkLookup;
}
