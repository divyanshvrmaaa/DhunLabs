import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/Button";
import { Reveal } from "../components/ui/Reveal";
import { Bullets, CtaPanel, RelatedLinks, Section } from "../components/content/Blocks";
import { supportPage as s } from "../content/support";
import { site } from "../content/site";

export default function Support() {
  return (
    <>
      <PageHeader badge={s.badge} title={s.title} kicker={s.kicker} sub={s.sub} compact>
        <div className="mt-8 md:mt-10">
          <Button href={s.tipLink} size="lg" arrow className="w-full sm:w-auto" location="support-page">
            {s.tipButton}
          </Button>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{s.tipNote}</p>
        </div>
      </PageHeader>

      <Section id="what-it-helps" eyebrow={s.helps.eyebrow} title={s.helps.title}>
        <Bullets items={s.helps.items} />
      </Section>

      <Section id="good-to-know" eyebrow={s.goodToKnow.eyebrow} title={s.goodToKnow.title}>
        <ul className="grid gap-4 sm:grid-cols-2">
          {s.goodToKnow.items.map((it, i) => (
            <Reveal as="li" key={it.title} delay={i * 0.05} className="card p-6">
              <h3 className="font-heading text-lg font-semibold tracking-tight">{it.title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{it.body}</p>
            </Reveal>
          ))}
        </ul>
      </Section>

      <CtaPanel title={s.cta.title} body={s.cta.body}>
        <Button href={s.tipLink} size="lg" arrow location="support-page-bottom">
          {s.tipButton}
        </Button>
        <Button href={site.youtube} variant="secondary" size="lg">
          {s.cta.youtubeButton}
        </Button>
      </CtaPanel>

      <RelatedLinks links={s.related} />
    </>
  );
}
