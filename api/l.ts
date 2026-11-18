// /l/<id> and /l/album/<id> (rewritten here by vercel.json): serves the site's app
// page with the song's title and cover in the share tags, so smart links show a
// proper preview on WhatsApp, Instagram and X. The page itself then loads as normal.
import { lookup } from "./links.js";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function setTag(html: string, attr: "property" | "name", key: string, value: string): string {
  const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`);
  return re.test(html) ? html.replace(re, `$1${esc(value)}$2`) : html.replace("</head>", `<meta ${attr}="${key}" content="${esc(value)}"></head>`);
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.searchParams.get("path") ?? "";
  const m = path.match(/^(album\/)?([A-Za-z0-9]{22})$/);
  const shell = await fetch(`${url.origin}/shell`).then((r) => r.text());
  if (!m) return new Response(shell, { headers: { "content-type": "text/html; charset=utf-8" } });
  let html = shell;
  try {
    const d = await lookup(`https://open.spotify.com/${m[1] ? "album" : "track"}/${m[2]}`);
    const title = `${d.title} by ${d.artist}`;
    const desc = `Listen to ${d.title} on Spotify, Apple Music, YouTube, JioSaavn and more.`;
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)} | Listen everywhere</title>`);
    html = setTag(html, "name", "description", desc);
    html = setTag(html, "property", "og:title", title);
    html = setTag(html, "property", "og:description", desc);
    html = setTag(html, "property", "og:image", d.cover);
    html = setTag(html, "property", "og:url", `${url.origin}/l/${path}`);
    html = setTag(html, "name", "twitter:title", title);
    html = setTag(html, "name", "twitter:description", desc);
    html = setTag(html, "name", "twitter:image", d.cover);
    html = setTag(html, "name", "robots", "noindex");
  } catch {
    /* fall back to the plain page */
  }
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
}
