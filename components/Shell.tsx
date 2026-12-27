import { ModeSwitch } from "@/components/ModeSwitch";
import { PlainLink } from "@/components/PlainLink";
import { site } from "@/data/site";
import { topics } from "@/data/topics";

/** Header and footer for the reading pages. The home page brings its own layout. */
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="wash">
      <header className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-8 px-5 pt-4 lg:px-12">
        <PlainLink href="/" className="type-h3 inline-flex min-h-11 items-center">
          {site.displayName}
        </PlainLink>
        <nav
          aria-label="Main"
          className="flex flex-wrap gap-x-6 max-[539px]:order-last max-[539px]:basis-full min-[540px]:ml-auto"
        >
          <PlainLink href="/#work" className="link">
            Work
          </PlainLink>
          <PlainLink href="/#about" className="link">
            About
          </PlainLink>
          <PlainLink href="/#contact" className="link">
            Contact
          </PlainLink>
          <a href={site.resume} className="link">
            Résumé
          </a>
        </nav>
        <ModeSwitch className="-mr-3 min-[540px]:mr-0 min-[540px]:-ml-5" />
      </header>
      <main id="main">{children}</main>
      <footer className="type-small mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-8 border-t border-hair px-5 py-6 text-fg2 lg:px-12">
        <span>© 2026 {site.displayName}</span>
        {topics.map((t) => (
          <PlainLink key={t.slug} href={`/${t.slug}`} className="link">
            {t.name}
          </PlainLink>
        ))}
        <a href={`mailto:${site.email}`} className="link">
          Email me
        </a>
        <a href={site.linkedin} className="link">
          LinkedIn
        </a>
        <a href={site.repo} className="link">
          This site’s code
        </a>
        <p className="basis-full pt-3">Product names and logos are trademarks of their owners.</p>
      </footer>
    </div>
  );
}
