import { PageHeader } from "../../components/PageHeader";
import { Button } from "../../components/ui/Button";
import { Reveal } from "../../components/ui/Reveal";
import { SmartLink } from "../../components/ui/SmartLink";
import { Bullets, CtaPanel, Prose, RelatedLinks, Section, Steps } from "../../components/content/Blocks";
import { AiDemo } from "../../components/ai/AiDemo";
import { ShotIcon } from "../../components/ai/ShotIcon";
import { ReelPlayer } from "../../components/ai/ReelPlayer";
import { YouTubeLite } from "../../components/content/YouTubeLite";
import { aiCreativesPage as p } from "../../content/aiCreatives";

const cs = p.caseStudy;

/** A value that may still be a made-up draft number (blocks the production build). */
function V({ value, placeholder }: { value: string; placeholder?: boolean }) {
  return placeholder ? (
    <span data-placeholder="true" title="Draft number: replace with real data">
      {value}
    </span>
  ) : (
    <>{value}</>
  );
}

const draftCount =
  p.stats.filter((s) => s.placeholder).length + p.compare.rows.reduce((n, r) => n + (r.ai.placeholder ? 1 : 0) + (r.video.placeholder ? 1 : 0), 0);

export default function AiVisualCreatives() {
  return (
    <div className={import.meta.env.DEV ? "is-dev" : undefined}>
      <PageHeader badge={p.badge} lines={p.h1Lines} kicker={p.kicker} sub={p.sub}>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button form="onboarding" formQuery="ai=1" location="ai-creatives-hero" size="lg" arrow>
            Book a Strategy Audit
          </Button>
          <Button href="/services/ai-visual-creatives#numbers" variant="secondary" size="lg">
            See a Real Campaign
          </Button>
        </div>
      </PageHeader>

      <div className="container-x pb-16 md:pb-24">
        <Reveal>
          <AiDemo />
        </Reveal>
      </div>

      <Section id="numbers" eyebrow={`Real campaign · ${cs.artist}, \u201c${cs.song}\u201d`} title={p.numbersTitle}>
        <Prose>
          <p>{p.numbersIntro}</p>
        </Prose>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {p.stats.map((s, i) => (
            <Reveal as="li" key={s.label} delay={i * 0.06} className="card relative overflow-hidden p-6 md:p-7">
              <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ai/70 to-transparent" />
              <p className="num text-[clamp(2.6rem,5vw,3.5rem)] font-semibold leading-none text-ink">
                <V value={s.value} placeholder={s.placeholder} />
              </p>
              <p className="mt-3 text-sm leading-snug text-muted">{s.label}</p>
            </Reveal>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">{p.spotifyNote}</p>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,26rem)_1fr] lg:items-start lg:gap-12">
          <Reveal>
            <h3 className="font-heading text-lg font-semibold tracking-tight md:text-xl">The AI ads we ran</h3>
            <p className="mt-1 text-sm text-muted">Two of the four reels from {cs.artist}&rsquo;s campaign, made from his photos.</p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
              {cs.reels.map((r) => (
                <ReelPlayer key={r.src} {...r} artist={cs.artist} />
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <h3 className="font-heading text-lg font-semibold tracking-tight md:text-xl">Watch the full breakdown</h3>
            <p className="mt-1 text-sm text-muted">The real Spotify and Meta Ads dashboards from the campaign, and all four reels. In Hindi.</p>
            <YouTubeLite id={cs.youtubeId} title={cs.youtubeTitle} className="mt-5" />
          </Reveal>
        </div>

        <Reveal className="mt-12">
          <div className="card overflow-hidden">
            <h3 className="border-b border-line px-6 py-5 font-heading text-lg font-semibold tracking-tight md:px-8 md:text-xl">{p.compare.title}</h3>
            <div role="table" aria-label={p.compare.title} className="text-[0.95rem]">
              <div role="row" className="grid grid-cols-2 gap-x-4 border-b border-line px-5 py-3 text-xs uppercase tracking-wider text-muted md:grid-cols-[1.2fr_1fr_1fr] md:px-8">
                <span role="columnheader" className="sr-only md:not-sr-only">
                  <span className="sr-only">Compared on</span>
                </span>
                <span role="columnheader" className="font-semibold text-ai">
                  {p.compare.columns[0]}
                </span>
                <span role="columnheader" className="font-medium">
                  {p.compare.columns[1]}
                </span>
              </div>
              {p.compare.rows.map((r) => (
                <div role="row" key={r.label} className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-b border-line px-5 py-4 last:border-0 md:grid-cols-[1.2fr_1fr_1fr] md:items-center md:px-8">
                  <span role="rowheader" className="col-span-2 text-sm font-medium text-muted md:col-span-1">
                    {r.label}
                  </span>
                  <span role="cell" className="font-semibold text-ink">
                    <V {...r.ai} />
                  </span>
                  <span role="cell" className="text-ink/75">
                    <V {...r.video} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
        <p className="mt-6 text-sm text-muted">
          {p.numbersAsOf}. Results vary by song, genre and audience; we never guarantee streams.{" "}
          <SmartLink href="/work" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
            See our other campaign results
          </SmartLink>
          .
        </p>
      </Section>

      <Section id="how-it-works" eyebrow="How it works" title="From a few photos to an ad that sounds like your song looks">
        <Steps steps={p.flow} tone="ai" />
      </Section>

      <Section id="photos" eyebrow="What to send" title={p.photos.title}>
        <Prose>
          <p>{p.photos.intro}</p>
        </Prose>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {p.photos.shots.map((s, i) => (
            <Reveal as="li" key={s.shot} delay={i * 0.04} className="card flex flex-col p-5">
              <span className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-md)] bg-ai/10 text-ai">
                <ShotIcon shot={s.shot} className="h-10 w-10" />
              </span>
              <span className="num mt-4 text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-1 font-heading text-base font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-1 text-sm leading-snug text-muted">{s.body}</p>
            </Reveal>
          ))}
        </ul>
        <div className="mt-8">
          <Bullets items={p.photos.tips} tone="ai" />
        </div>
      </Section>

      <Section id="who-its-for" eyebrow="Who it's for" title="Made for artists with a great song and no video">
        <Bullets items={p.fit} tone="ai" />
        <p className="mt-6 max-w-3xl text-[1.0625rem] leading-relaxed text-ink/85">
          {p.addOnNote}{" "}
          <SmartLink href="/services/meta-ads" className="underline decoration-line-strong underline-offset-4 hover:text-ink hover:decoration-accent">
            See how our Meta ad campaigns work
          </SmartLink>
          .
        </p>
      </Section>

      <Section id="likeness" eyebrow="Your likeness" title={p.likeness.title}>
        <Bullets items={p.likeness.points} tone="ai" />
      </Section>

      <Section id="questions" eyebrow="FAQ" title="Questions about AI visual creatives">
        <div className="max-w-3xl divide-y divide-line border-y border-line">
          {p.faqs.map((f) => (
            <div key={f.q} className="py-6">
              <h3 className="font-heading text-lg font-semibold tracking-tight md:text-xl">{f.q}</h3>
              <p className="mt-2 leading-relaxed text-ink/80">{f.a}</p>
            </div>
          ))}
        </div>
      </Section>

      <CtaPanel title="No music video? Let's make your ad." body="Book a short strategy audit. Tell us about your song, and we'll plan the visuals and the Meta campaign together.">
        <Button form="onboarding" formQuery="ai=1" location="ai-creatives-bottom" size="lg" arrow>
          Book a Strategy Audit
        </Button>
        <Button href="/tools/hook-finder" variant="secondary" size="lg">
          Find Your Hook
        </Button>
      </CtaPanel>

      <RelatedLinks
        links={[
          { href: "/services/meta-ads", label: "Meta ads for music promotion", note: "The campaign your AI creatives run in." },
          { href: "/tools/hook-finder", label: "Hook Finder", note: "Find the 15 or 30 seconds your creative should open on." },
          { href: "/planner", label: "Music Promotion Budget Planner", note: "See what your budget could do." },
        ]}
      />

      {import.meta.env.DEV && draftCount > 0 && (
        <p className="fixed bottom-4 left-4 z-50 rounded-full bg-[#ff9f43] px-4 py-2 text-xs font-semibold text-black shadow-lg">
          Draft: {draftCount} made-up numbers (dashed outline). Production build is blocked until they're replaced.
        </p>
      )}
    </div>
  );
}
