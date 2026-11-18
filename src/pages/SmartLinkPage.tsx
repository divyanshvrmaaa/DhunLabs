// /l/<track id> and /l/album/<id>: the public smart link page an artist puts in their bio.
// Full screen, no site menu. Links are looked up by /api/links (cached for a day).
import { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { LinkCard } from "../components/smartlink/LinkCard";
import { SmartLink as A } from "../components/ui/SmartLink";
import { applyEdits, fetchLookup, readEdits, type LinkLookup } from "../lib/smartLink";

export default function SmartLinkPage({ album }: { album?: boolean }) {
  const { id = "" } = useParams();
  const { search } = useLocation();
  const [data, setData] = useState<LinkLookup | null>(null);
  const [error, setError] = useState("");
  const valid = /^[A-Za-z0-9]{22}$/.test(id);

  useEffect(() => {
    if (!valid) return;
    const ctrl = new AbortController();
    fetchLookup(`https://open.spotify.com/${album ? "album" : "track"}/${id}`, ctrl.signal)
      .then(setData)
      .catch((e) => !ctrl.signal.aborted && setError(e instanceof Error ? e.message : "This link couldn't be loaded."));
    return () => ctrl.abort();
  }, [id, album, valid]);

  const links = useMemo(() => (data ? applyEdits(data.links, readEdits(new URLSearchParams(search))) : []), [data, search]);

  useEffect(() => {
    if (!data) return;
    document.title = `${data.title} by ${data.artist} | Listen everywhere`;
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }
    robots.content = "noindex";
  }, [data]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-bg">
      <div className="flex-1">
        {data ? (
          <LinkCard title={data.title} artist={data.artist} cover={data.cover} links={links} />
        ) : (
          <div className="flex min-h-[70dvh] items-center justify-center px-6 text-center text-muted">
            {!valid || error ? (
              <p>
                {error || "This link doesn't look right."}{" "}
                <A href="/tools/smart-link" className="underline underline-offset-2">
                  Make a smart link
                </A>
              </p>
            ) : (
              <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-accent" aria-label="Loading" />
            )}
          </div>
        )}
      </div>
      <footer className="py-6 text-center text-xs text-white/50">
        <A href="/tools/smart-link?utm_source=smartlink&utm_medium=footer&utm_campaign=smart-link" className="inline-flex min-h-11 items-center hover:text-white">
          Make your own free smart link · DhunLabs
        </A>
      </footer>
    </div>
  );
}
