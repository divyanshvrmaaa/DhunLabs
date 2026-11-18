// /l/<id> and /l/album/<id> for link-preview bots only (WhatsApp, Instagram, Facebook,
// X, Telegram, Slack, Discord, LinkedIn). vercel.json sends those bots here, so a shared
// smart link shows the song's title and cover. People get the normal page instead.
import { lookup } from "./links.js";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.searchParams.get("path") ?? "";
  const m = path.match(/^(album\/)?([A-Za-z0-9]{22})$/);
  const pageUrl = `${url.origin}/l/${path}`;
  let title = "Listen everywhere | DhunLabs Smart Link";
  let desc = "Listen on Spotify, Apple Music, YouTube, JioSaavn and more.";
  let image = `${url.origin}/og/smart-link.jpg`;
  if (m) {
    try {
      const d = await lookup(`https://open.spotify.com/${m[1] ? "album" : "track"}/${m[2]}`);
      title = `${d.title} by ${d.artist}`;
      desc = `Listen to ${d.title} on Spotify, Apple Music, YouTube, JioSaavn and more.`;
      if (d.cover) image = d.cover;
    } catch {
      /* keep the generic preview */
    }
  }
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}"><meta name="robots" content="noindex">
<meta property="og:type" content="music.song"><meta property="og:site_name" content="DhunLabs">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}"><meta property="og:url" content="${esc(pageUrl)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(image)}">
</head><body><a href="${esc(pageUrl)}">${esc(title)}</a></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
}
