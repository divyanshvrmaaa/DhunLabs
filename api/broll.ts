// /api/broll?q=<search>&page=<n>
// B-roll search for the Promo Studio. Searches Pixabay's free stock videos and returns
// a short list the browser can use. The Pixabay key lives in the PIXABAY_API_KEY
// environment variable on Vercel (never sent to the browser). Results are cached at
// the edge for a day, as Pixabay asks.

import type { BrollClip } from "../src/lib/studio/brollTypes";

type Rendition = { url: string; width: number; height: number; size: number; thumbnail?: string };

/** Smallest rendition whose short side is at least `need` px, else the biggest one. */
export function pickRendition(v: Record<string, Rendition>, need: number): Rendition | undefined {
  const all = Object.values(v).filter((r) => r?.url && r.width > 0);
  const short = (r: Rendition) => Math.min(r.width, r.height);
  const ok = all.filter((r) => short(r) >= need).sort((a, b) => a.size - b.size);
  return ok[0] ?? all.sort((a, b) => b.size - a.size)[0];
}

export async function GET(request: Request): Promise<Response> {
  const sp = new URL(request.url).searchParams;
  const q = (sp.get("q") ?? "").trim().slice(0, 80);
  const page = Math.min(10, Math.max(1, Number(sp.get("page")) || 1));
  const key = process.env.PIXABAY_API_KEY;
  if (!key) return Response.json({ error: "B-roll search isn't set up yet." }, { status: 503 });
  const params = new URLSearchParams({ key, q: q || "aesthetic", per_page: "24", page: String(page), safesearch: "true", video_type: "film", order: "popular" });
  try {
    const r = await fetch(`https://pixabay.com/api/videos/?${params}`);
    if (!r.ok) throw new Error(String(r.status));
    const d = await r.json();
    const clips: BrollClip[] = (d.hits ?? [])
      .map((h: { id: number; pageURL: string; user: string; duration: number; videos: Record<string, Rendition> }) => {
        const tiny = h.videos.tiny ?? pickRendition(h.videos, 0);
        const file = pickRendition(h.videos, 1080);
        if (!tiny || !file) return null;
        return {
          id: h.id,
          page: h.pageURL,
          user: h.user,
          duration: h.duration,
          width: file.width,
          height: file.height,
          thumb: tiny.thumbnail || h.videos.small?.thumbnail || "",
          preview: tiny.url,
          file: file.url,
          fileSize: file.size,
        };
      })
      .filter(Boolean);
    return Response.json({ clips, total: d.totalHits ?? 0 }, { headers: { "cache-control": "public, s-maxage=86400, stale-while-revalidate=86400" } });
  } catch {
    return Response.json({ error: "B-roll search is busy. Try again in a minute." }, { status: 502, headers: { "cache-control": "no-store" } });
  }
}
