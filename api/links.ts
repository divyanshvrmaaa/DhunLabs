// /api/links?url=<Spotify link>
// Smart Link lookup: reads the song (or album) from one Spotify link, then finds the
// same release on Apple Music, YouTube, JioSaavn, Deezer and Amazon Music.
// Runs on Vercel. Responses are cached at the edge for a day, so each song is
// looked up at most about once a day no matter how many people open its page.
// Nothing about the visitor is stored or sent anywhere.

export type Platform = "spotify" | "apple" | "youtube" | "ytmusic" | "jiosaavn" | "amazon" | "deezer";

export interface FoundLink {
  platform: Platform;
  url: string;
  /** "found" = matched by title and artist. "search" = a search page, used when no exact match was found. */
  kind: "found" | "search";
}

export interface LinkLookup {
  type: "track" | "album";
  id: string;
  title: string;
  artist: string;
  cover: string;
  releaseDate?: string;
  links: FoundLink[];
}

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const TIMEOUT_MS = 6000;

async function get(url: string, init: RequestInit = {}): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal, headers: { "user-agent": UA, "accept-language": "en-IN,en;q=0.9", ...(init.headers ?? {}) } });
  } finally {
    clearTimeout(t);
  }
}

/** Lower case, no accents, no "(feat. …)", "- From …" or punctuation. */
export function norm(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&amp;/g, "&")
    .replace(/&quot;|&#039;|&#39;/g, "'")
    .replace(/\((feat|ft|with|from|prod)[^)]*\)|\[(feat|ft|with|from|prod)[^\]]*\]/g, " ")
    .replace(/\(?\b(\d{4} )?remaster(ed)?( \d{4})?\b\)?/g, " ")
    .replace(/\s-\s.*$/, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function titleMatches(a: string, b: string): boolean {
  const x = norm(a);
  const y = norm(b);
  if (!x || !y) return false;
  return x === y;
}

export function artistMatches(wanted: string, found: string): boolean {
  const names = wanted.split(/,|&| x | and /i).map(norm).filter(Boolean);
  const f = norm(found);
  return names.some((n) => f.includes(n));
}

/** Pulls the type and id out of any Spotify link (open.spotify.com, intl-xx, spotify: URIs). */
export function parseSpotify(input: string): { type: "track" | "album"; id: string } | null {
  const m = input.trim().match(/(?:open\.spotify\.com\/(?:intl-[a-z-]+\/)?|spotify:)(track|album)[/:]([A-Za-z0-9]{22})/);
  return m ? { type: m[1] as "track" | "album", id: m[2] } : null;
}

async function resolveShortLink(input: string): Promise<string> {
  if (!/^https?:\/\/(spotify\.link|spoti\.fi)\//.test(input.trim())) return input;
  const r = await get(input.trim(), { redirect: "follow" });
  const html = r.url.includes("open.spotify.com") ? r.url : await r.text();
  const m = html.match(/https:\/\/open\.spotify\.com\/[^"'\s<>]+/);
  return m ? m[0] : r.url;
}

async function spotify(type: "track" | "album", id: string) {
  const r = await get(`https://open.spotify.com/embed/${type}/${id}`);
  if (!r.ok) throw new Error("spotify");
  const html = await r.text();
  const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  if (!m) throw new Error("spotify");
  const e = JSON.parse(m[1])?.props?.pageProps?.state?.data?.entity;
  if (!e?.name) throw new Error("spotify");
  const images: { url: string; maxWidth: number }[] = e.visualIdentity?.image ?? e.coverArt?.sources ?? [];
  const cover = [...images].sort((a, b) => (b.maxWidth ?? 0) - (a.maxWidth ?? 0))[0]?.url ?? "";
  const artist: string = (e.artists ?? []).map((a: { name: string }) => a.name).join(", ") || e.subtitle || "";
  return { title: e.name as string, artist, cover, releaseDate: e.releaseDate?.isoString?.slice(0, 10) as string | undefined };
}

type Finder = (type: "track" | "album", title: string, artist: string) => Promise<FoundLink | null>;

const apple: Finder = async (type, title, artist) => {
  const entity = type === "track" ? "song" : "album";
  const r = await get(`https://itunes.apple.com/search?${new URLSearchParams({ term: `${artist} ${title}`, entity, country: "IN", limit: "10" })}`);
  const d = await r.json();
  const hit = (d.results ?? []).find(
    (x: { trackName?: string; collectionName?: string; artistName: string }) =>
      titleMatches(title, (type === "track" ? x.trackName : x.collectionName) ?? "") && artistMatches(artist, x.artistName),
  );
  const url: string | undefined = type === "track" ? hit?.trackViewUrl : hit?.collectionViewUrl;
  return url ? { platform: "apple", url: url.replace(/[?&]uo=\d+/, "").replace(/\?$/, ""), kind: "found" } : null;
};

const deezer: Finder = async (type, title, artist) => {
  const first = artist.split(",")[0].trim();
  const q = type === "track" ? `artist:"${first}" track:"${title}"` : `artist:"${first}" album:"${title}"`;
  const r = await get(`https://api.deezer.com/search${type === "album" ? "/album" : ""}?q=${encodeURIComponent(q)}`);
  const d = await r.json();
  const hit = (d.data ?? []).find((x: { title: string; artist?: { name: string } }) => titleMatches(title, x.title) && artistMatches(artist, x.artist?.name ?? ""));
  return hit?.link ? { platform: "deezer", url: hit.link, kind: "found" } : null;
};

const jiosaavn: Finder = async (type, title, artist) => {
  const call = type === "track" ? "search.getResults" : "search.getAlbumResults";
  const params = new URLSearchParams({ __call: call, _format: "json", _marker: "0", api_version: "4", ctx: "web6dot0", n: "10", p: "1", q: `${title} ${artist.split(",")[0]}` });
  const r = await get(`https://www.jiosaavn.com/api.php?${params}`);
  const d = await r.json();
  const hit = (d.results ?? []).find((x: { title: string; subtitle?: string; more_info?: { music?: string; artistMap?: { primary_artists?: { name: string }[] } } }) => {
    const names = [x.subtitle ?? "", x.more_info?.music ?? "", ...(x.more_info?.artistMap?.primary_artists ?? []).map((a) => a.name)].join(" ");
    return titleMatches(title, x.title) && artistMatches(artist, names);
  });
  return hit?.perma_url ? { platform: "jiosaavn", url: hit.perma_url, kind: "found" } : null;
};

/** First matching video from YouTube's public search page (no key needed). */
const youtube: Finder = async (type, title, artist) => {
  if (type === "album") return null;
  const r = await get(`https://www.youtube.com/results?${new URLSearchParams({ search_query: `${artist.split(",")[0]} ${title}`, hl: "en", gl: "IN" })}`);
  const html = await r.text();
  const m = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
  if (!m) return null;
  const videos: { id: string; title: string; channel: string }[] = [];
  const walk = (o: unknown) => {
    if (!o || typeof o !== "object" || videos.length >= 10) return;
    const v = (o as { videoRenderer?: { videoId: string; title?: { runs?: { text: string }[] }; ownerText?: { runs?: { text: string }[] } } }).videoRenderer;
    if (v?.videoId) {
      videos.push({ id: v.videoId, title: (v.title?.runs ?? []).map((x) => x.text).join(""), channel: (v.ownerText?.runs ?? []).map((x) => x.text).join("") });
      return;
    }
    for (const k of Object.keys(o)) walk((o as Record<string, unknown>)[k]);
  };
  walk(JSON.parse(m[1]));
  const t = norm(title);
  const hit = videos.find((v) => norm(v.title).includes(t) && (artistMatches(artist, v.channel) || artistMatches(artist, v.title)));
  return hit ? { platform: "youtube", url: `https://www.youtube.com/watch?v=${hit.id}`, kind: "found" } : null;
};

const safe = (f: Finder): Finder => async (...a) => {
  try {
    return await f(...a);
  } catch {
    return null;
  }
};

export async function lookup(input: string): Promise<LinkLookup> {
  const parsed = parseSpotify(await resolveShortLink(input));
  if (!parsed) throw new Error("not-spotify");
  const meta = await spotify(parsed.type, parsed.id);
  const { title, artist } = meta;
  const [a, y, j, d] = await Promise.all([safe(apple), safe(youtube), safe(jiosaavn), safe(deezer)].map((f) => f(parsed.type, title, artist)));
  const q = encodeURIComponent(`${title} ${artist.split(",")[0]}`);
  const links: FoundLink[] = [{ platform: "spotify", url: `https://open.spotify.com/${parsed.type}/${parsed.id}`, kind: "found" }];
  if (a) links.push(a);
  if (y) {
    links.push(y);
    links.push({ platform: "ytmusic", url: y.url.replace("www.youtube.com", "music.youtube.com"), kind: "found" });
  } else {
    links.push({ platform: "youtube", url: `https://www.youtube.com/results?search_query=${q}`, kind: "search" });
  }
  if (j) links.push(j);
  links.push({ platform: "amazon", url: `https://music.amazon.in/search/${q}`, kind: "search" });
  if (d) links.push(d);
  return { type: parsed.type, id: parsed.id, ...meta, links };
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url).searchParams.get("url") ?? "";
  try {
    const data = await lookup(url);
    return Response.json(data, { headers: { "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
  } catch (e) {
    const notSpotify = e instanceof Error && e.message === "not-spotify";
    return Response.json(
      { error: notSpotify ? "Paste a Spotify song or album link (open.spotify.com/track/…)." : "We couldn't read that Spotify link. Check it opens in Spotify and try again." },
      { status: notSpotify ? 400 : 502, headers: { "cache-control": "no-store" } },
    );
  }
}
