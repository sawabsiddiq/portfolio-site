import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { PlainLink } from "@/components/PlainLink";
import { Shell } from "@/components/Shell";
import { getTopic, topics } from "@/data/topics";
import { site } from "@/data/site";
import { breadcrumbSchema } from "@/lib/schema";
import { getWork } from "@/lib/work";

export const dynamicParams = false;

export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.slug }));
}

type Props = { params: Promise<{ topic: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic: slug } = await params;
  const topic = getTopic(slug);
  if (!topic) return {};
  const { seoTitle: title, seoDescription: description } = topic;
  const image = `/og/${slug}.png`;
  return {
    title,
    description,
    alternates: { canonical: `/${slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/${slug}`,
      siteName: site.displayName,
      images: [{ url: image, width: 1200, height: 630, alt: topic.title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function TopicPage({ params }: Props) {
  const { topic: slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  return (
    <Shell>
      <article className="mx-auto max-w-[1200px] px-5 pt-16 pb-24 lg:px-12">
        <JsonLd schema={breadcrumbSchema(topic.name, `/${slug}`)} />
        <PlainLink href="/" className="link">
          Home
        </PlainLink>
        <div className="items-center gap-12 lg:grid lg:grid-cols-[1.15fr_1fr]">
          <div>
            <h1 className="type-h1 mt-6 max-w-[24ch]">{topic.title}</h1>
            <p className="type-lead mt-4 max-w-[62ch] text-fg2">{topic.lead}</p>
          </div>
          <figure className="mt-8 lg:mt-0">
            {/* plain img tags: the site is a static export, and the files are already small */}
            <div className="day-night">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/topics/${slug}.webp`}
                alt={topic.picture}
                width={1050}
                height={1020}
                fetchPriority="high"
                className="by-day mx-auto h-auto w-full max-w-[460px] mix-blend-multiply [mask:linear-gradient(90deg,transparent,#000_7%_93%,transparent)_intersect,linear-gradient(transparent,#000_7%_93%,transparent)]"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/topics/${slug}-dark.webp`}
                alt={topic.picture}
                width={1050}
                height={1020}
                loading="lazy"
                className="by-night mx-auto h-auto w-full max-w-[460px] mix-blend-lighten [mask:linear-gradient(90deg,transparent,#000_7%_93%,transparent)_intersect,linear-gradient(transparent,#000_7%_93%,transparent)]"
              />
            </div>
            {topic.note && (
              <figcaption className="type-small mt-2 text-center text-fg2">{topic.note}</figcaption>
            )}
          </figure>
        </div>

        {topic.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="type-h2 mt-16">{s.heading}</h2>
            {s.text?.map((t) => (
              <p key={t} className="mt-4 max-w-[62ch] text-fg2">
                {t}
              </p>
            ))}
            {s.list && (
              <ul className="mt-4 max-w-[62ch]">
                {s.list.map((t) => (
                  <li key={t} className="border-t border-hair py-3 text-fg2 first:border-0">
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <h2 className="type-h2 mt-16">{topic.studiesHeading}</h2>
        <ul className="mt-6 grid max-w-4xl gap-4 sm:grid-cols-2">
          {topic.studies.map((s) => (
            <li key={s.slug} className="rounded-[20px] bg-card p-6 shadow-[var(--shadow)]">
              <PlainLink href={`/work/${s.slug}`} className="link">
                {getWork(s.slug)?.frontmatter.title.split(" — ")[0]}
              </PlainLink>
              <p className="mt-1 text-fg2">{s.line}</p>
            </li>
          ))}
        </ul>

        <section className="mt-16 max-w-4xl rounded-[20px] bg-raised p-6 sm:p-8">
          <h2 className="type-h2">What’s slowing you down?</h2>
          <p className="mt-3 max-w-[62ch] text-fg2">
            Tell me about it, even if you don’t know the solution yet.
          </p>
          <a
            href={`mailto:${site.email}`}
            className="mt-6 inline-flex min-h-[52px] items-center rounded-[12px] bg-signal px-6 font-bold text-on-signal hover:bg-[var(--action-hover)]"
          >
            Email me
          </a>
        </section>
      </article>
    </Shell>
  );
}
