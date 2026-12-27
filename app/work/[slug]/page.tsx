import { PlainLink } from "@/components/PlainLink";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getAllWork, getWork } from "@/lib/work";
import { Flow } from "@/components/Flow";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, softwareApplicationSchema } from "@/lib/schema";
import { site } from "@/data/site";
import { topicsFor } from "@/data/topics";

export function generateStaticParams() {
  return getAllWork().map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) return {};
  const title = work.frontmatter.seoTitle ?? work.frontmatter.title;
  const description = work.frontmatter.seoDescription ?? work.frontmatter.outcome;
  return {
    title,
    description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/work/${slug}`,
      images: [
        {
          url: `/og/${slug}.png`,
          width: 1200,
          height: 630,
          alt: `${work.frontmatter.title} — case study by ${site.displayName}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/og/${slug}.png`],
    },
  };
}

/** The files keep their section markers in capitals; the page shows them in sentence case. */
const sentence = (text: string) =>
  text.charAt(0) + text.slice(1).toLowerCase().replace(/\bi\b/g, "I");

const mdxComponents = {
  h2: ({ children, ...props }: React.ComponentProps<"h2">) => (
    <h2 className="type-h2 mt-16" {...props}>
      {typeof children === "string" ? sentence(children) : children}
    </h2>
  ),
  p: (props: React.ComponentProps<"p">) => <p className="mt-4 max-w-[62ch] text-fg2" {...props} />,
  ul: (props: React.ComponentProps<"ul">) => <ul className="mt-4 max-w-[62ch]" {...props} />,
  li: (props: React.ComponentProps<"li">) => (
    <li className="border-t border-hair py-3 text-fg2 first:border-0" {...props} />
  ),
  strong: (props: React.ComponentProps<"strong">) => (
    <strong className="font-bold text-fg" {...props} />
  ),
  Privacy: ({ children }: { children: React.ReactNode }) => (
    <aside className="mt-16 max-w-[62ch] rounded-[20px] bg-raised p-6">
      <h2 className="type-h3">Privacy</h2>
      <div className="mt-2 text-fg2">{children}</div>
    </aside>
  ),
};

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) notFound();
  const fm = work.frontmatter;

  const all = getAllWork();
  const idx = all.findIndex((w) => w.slug === slug);
  const prev = all[idx - 1];
  const next = all[idx + 1];

  const facts = [
    ["Role", fm.role],
    ["Domain", fm.domain],
    ["Status during my work", fm.status === "poc" ? "Proof of concept" : sentence(fm.statusLabel)],
    ["My contribution", String(fm.timeline)],
    ["Built with", fm.stack.join(", ")],
  ];

  return (
    <article className="mx-auto max-w-[1200px] px-5 pt-16 pb-24 lg:px-12">
      <JsonLd
        schema={[
          softwareApplicationSchema(work),
          breadcrumbSchema(fm.title.split(" — ")[0], `/work/${slug}`),
        ]}
      />
      <PlainLink href="/#work" className="link">
        All work
      </PlainLink>
      <h1 className="type-h1 mt-6 max-w-[24ch]">{fm.title}</h1>
      <p className="type-lead mt-4 max-w-[62ch] text-fg2">{fm.outcome}</p>

      <ul aria-label="Impact" className="mt-12 grid max-w-4xl gap-4 sm:grid-cols-3">
        {fm.impact.map((m) => (
          <li key={m.label} className="rounded-[20px] bg-white p-6 shadow-[var(--shadow)]">
            <p className="type-h2">{m.value}</p>
            <p className="type-small mt-2 text-fg2">{m.label}</p>
          </li>
        ))}
      </ul>

      <dl className="mt-12 max-w-4xl">
        {facts.map(([k, v]) => (
          <div
            key={k}
            className="grid gap-1 border-t border-hair py-4 first:border-0 sm:grid-cols-[220px_1fr]"
          >
            <dt className="type-small">{k}</dt>
            <dd className="text-fg2">{v}</dd>
          </div>
        ))}
      </dl>
      {fm.contributionNote && (
        <p className="type-small mt-4 max-w-[62ch] text-fg2">{fm.contributionNote}</p>
      )}

      <Flow spec={fm.diagram} />
      <MDXRemote source={work.content} components={mdxComponents} />

      <nav
        aria-label="Read next"
        className="mt-24 flex flex-wrap gap-x-8 gap-y-2 border-t border-hair pt-6"
      >
        {topicsFor(slug).map((t) => (
          <PlainLink key={t.slug} href={`/${t.slug}`} className="link">
            {t.name}
          </PlainLink>
        ))}
        {prev && (
          <PlainLink href={`/work/${prev.slug}`} className="link">
            Previous: {prev.frontmatter.title.split(" — ")[0]}
          </PlainLink>
        )}
        {next && (
          <PlainLink href={`/work/${next.slug}`} className="link">
            Next: {next.frontmatter.title.split(" — ")[0]}
          </PlainLink>
        )}
      </nav>
    </article>
  );
}
