import { PlainLink } from "@/components/PlainLink";
import { Shell } from "@/components/Shell";

export default function NotFound() {
  return (
    <Shell>
      <section className="mx-auto min-h-[60vh] max-w-[1200px] px-5 pt-24 pb-24 lg:px-12">
        <h1 className="type-h1">This page isn’t here</h1>
        <p className="type-lead mt-4 text-fg2">
          The link may be old. The work and my contact details are on the home page.
        </p>
        <PlainLink href="/" className="link mt-6">
          Back to the home page
        </PlainLink>
      </section>
    </Shell>
  );
}
