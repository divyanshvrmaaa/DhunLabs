// Smart Link maker (/tools/smart-link): paste one Spotify link, get one page with
// Spotify, Apple Music, YouTube, YouTube Music, JioSaavn, Amazon Music and Deezer.
import { useMemo, useState } from "react";
import { ToolShell } from "../../components/tools/ToolShell";
import { CopyButton } from "../../components/tools/CopyButton";
import { Button } from "../../components/ui/Button";
import { ToolGuide, GuideJumpLinks } from "../../components/guide/ToolGuide";
import { smartLinkGuide } from "../../content/guides/smartLink";
import { LinkCard } from "../../components/smartlink/LinkCard";
import { Alert, Panel, Progress, inputCls, solidBtn } from "../../components/studio/ui";
import { ORDER, PLATFORMS, applyEdits, editsQuery, fetchLookup, smartPath, validFor, type Edits, type LinkLookup, type Platform } from "../../lib/smartLink";
import { site } from "../../content/site";
import { useUrlInputs } from "../../lib/shareUrl";

export default function SmartLinkTool() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [data, setData] = useState<LinkLookup | null>(null);
  const [edits, setEdits] = useState<Edits>({ set: {}, hide: [] });
  const [drafts, setDrafts] = useState<Partial<Record<Platform, string>>>({});

  const go = async (u = url) => {
    if (!u.trim()) return;
    setStatus("loading");
    setError("");
    setEdits({ set: {}, hide: [] });
    setDrafts({});
    try {
      const d = await fetchLookup(u.trim());
      setData(d);
      setStatus("done");
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "We couldn't read that link.");
    }
  };

  useUrlInputs((q) => {
    const u = q.get("url");
    if (u) {
      setUrl(u);
      go(u);
    }
  });

  const links = useMemo(() => (data ? applyEdits(data.links, edits) : []), [data, edits]);
  const pageUrl = data ? `${site.siteUrl}${smartPath(data.type, data.id)}${editsQuery(edits)}` : "";

  const setLink = (p: Platform, v: string) => {
    setDrafts((d) => ({ ...d, [p]: v }));
    setEdits((e) => {
      const set = { ...e.set };
      const found = data?.links.find((l) => l.platform === p)?.url;
      if (v.trim() && validFor(p, v) && v.trim() !== found) set[p] = v.trim();
      else delete set[p];
      return { ...e, set };
    });
  };
  const toggleHide = (p: Platform) => setEdits((e) => ({ ...e, hide: e.hide.includes(p) ? e.hide.filter((x) => x !== p) : [...e.hide, p] }));

  return (
    <ToolShell
      badge="FREE TOOL · SMART LINK"
      title={
        <>
          Smart Link: <span className="text-accent">One Link for Every Streaming App</span>
        </>
      }
      kicker="Paste Spotify. Get every platform."
      sub="Paste your Spotify song or album link. We find it on Apple Music, YouTube, YouTube Music, JioSaavn, Amazon Music and Deezer, and give you one page for your bio."
      guide={<ToolGuide g={smartLinkGuide} />}
      cta={
        <div className="md:flex md:items-center md:justify-between md:gap-10">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">Got the link? Now get the listeners.</h2>
            <p className="mt-2 max-w-xl text-muted">We run Meta ads and pitch to real Spotify playlists so people actually tap it.</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 md:mt-0">
            <Button href="/services/spotify-playlisting" size="lg" arrow>
              Spotify Playlisting
            </Button>
            <Button href="/tools/promo-studio" variant="secondary" size="lg">
              Make a Reel
            </Button>
          </div>
        </div>
      }
    >
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="grid gap-5">
          <Panel step={1} title="Paste your Spotify link">
            <form
              className="flex flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                go();
              }}
            >
              <label htmlFor="sl-url" className="sr-only">
                Spotify song or album link
              </label>
              <input id="sl-url" className={inputCls} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://open.spotify.com/track/…" inputMode="url" autoComplete="off" />
              <button type="submit" className={`${solidBtn} sm:w-auto`} disabled={status === "loading" || !url.trim()}>
                {status === "loading" ? "Finding…" : "Find my links"}
              </button>
            </form>
            <p className="text-xs text-muted">In Spotify: tap ⋯ on your song → Share → Copy link. Songs and albums both work.</p>
            {status === "loading" && <Progress label="Looking on every platform…" pulse />}
            {status === "error" && <Alert>{error}</Alert>}
          </Panel>

          {data && (
            <Panel step={2} title="Check your links" aside={<span className="text-xs text-muted">{links.length} on your page</span>}>
              <p className="text-sm text-muted">We matched by song title and artist. If one is wrong or missing, paste the right link. Untick any you don't want.</p>
              <ul className="grid gap-3">
                {ORDER.map((p) => {
                  const found = data.links.find((l) => l.platform === p);
                  const value = drafts[p] ?? found?.url ?? "";
                  const hidden = edits.hide.includes(p);
                  const bad = !!drafts[p]?.trim() && !validFor(p, drafts[p]!);
                  const status = edits.set[p] ? "Your link" : found?.kind === "found" ? "Found ✓" : found ? "Search page" : "Not found";
                  return (
                    <li key={p} className={`rounded-xl border border-line bg-surface-2 p-3 ${hidden ? "opacity-50" : ""}`}>
                      <div className="flex items-center justify-between gap-3">
                        <label className="flex min-h-9 cursor-pointer items-center gap-2 text-sm font-semibold">
                          <input type="checkbox" checked={!hidden} onChange={() => toggleHide(p)} className="h-4 w-4 accent-[var(--color-accent)]" />
                          <span style={{ color: PLATFORMS[p].color }}>●</span> {PLATFORMS[p].name}
                        </label>
                        <span className={`text-xs ${status === "Found ✓" || status === "Your link" ? "text-accent" : "text-gold"}`}>{status}</span>
                      </div>
                      <div className="mt-2">
                        <input
                          aria-label={`${PLATFORMS[p].name} link`}
                          id={`sl-${p}`}
                          className={`${inputCls} min-h-10 text-sm ${bad ? "border-[#ff7a59]" : ""}`}
                          value={value}
                          onChange={(e) => setLink(p, e.target.value)}
                          placeholder={`Paste your ${PLATFORMS[p].name} link`}
                          disabled={p === "spotify" || hidden}
                          inputMode="url"
                        />
                      </div>
                      {bad && <p className="mt-1 text-xs text-[#ff7a59]">That isn't a {PLATFORMS[p].name} link.</p>}
                    </li>
                  );
                })}
              </ul>
            </Panel>
          )}
        </div>

        <div className="lg:sticky lg:top-24">
          <section aria-labelledby="sl-preview" className="card overflow-hidden">
            <h2 id="sl-preview" className="px-5 pt-5 font-heading text-xl font-semibold tracking-tight md:px-6">
              {data ? "Your smart link" : "Preview"}
            </h2>
            {data ? (
              <>
                <div className="mt-4 grid gap-3 px-5 md:px-6">
                  <p className="break-all rounded-xl border border-accent/40 bg-accent/[0.06] px-4 py-3 font-mono text-sm">{pageUrl}</p>
                  <div className="flex flex-wrap gap-2">
                    <CopyButton text={pageUrl} label="Copy link" source="smart-link" />
                    <a href={pageUrl.replace(site.siteUrl, "")} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-4 text-sm font-medium hover:bg-white/5">
                      Open page ↗
                    </a>
                  </div>
                  <p className="text-xs text-muted">Put it in your Instagram bio, YouTube description and stories. Free, no sign-up, works forever.</p>
                </div>
                <div className="mt-5 border-t border-line">
                  <LinkCard compact title={data.title} artist={data.artist} cover={data.cover} links={links} />
                </div>
              </>
            ) : (
              <p className="px-5 pb-6 pt-3 text-sm text-muted md:px-6">Your page will show your cover art, song name and a button for every app.</p>
            )}
          </section>
        </div>
      </div>
      <GuideJumpLinks />
    </ToolShell>
  );
}
