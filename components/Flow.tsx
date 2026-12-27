import type { DiagramSpec } from "@/data/site";

const KEEP = /^(AI|RAG|CV|Q&A)$/;
const words = (s: string) => {
  const t = s
    .split(" ")
    .map((w) => (KEEP.test(w) ? w : w.toLowerCase()))
    .join(" ")
    .replace("whatsapp", "WhatsApp")
    .replace("postgres", "Postgres");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** How the work flows, as one connected chain of pearl tiles. */
export function Flow({ spec }: { spec: DiagramSpec }) {
  const tile = "rounded-[20px] bg-white px-5 py-4 type-small shadow-[var(--shadow)]";
  return (
    <figure className="mt-16 rounded-[20px] bg-raised p-6 sm:p-8">
      <figcaption className="type-h3">How it flows</figcaption>
      <ol className="mt-6 flex flex-col sm:flex-row sm:flex-wrap sm:items-center">
        {spec.stages.map((s) => (
          <li key={s} className="flex flex-col sm:flex-row sm:items-center">
            <span className={tile}>{words(s)}</span>
            <span
              aria-hidden
              className="ml-8 h-6 w-[3px] bg-[var(--sage)] sm:ml-0 sm:h-[3px] sm:w-6"
            />
          </li>
        ))}
        {spec.branches && (
          <li>
            <ul className="flex flex-wrap gap-3" aria-label="Then either">
              {spec.branches.map((b) => (
                <li key={b} className={tile}>
                  {words(b)}
                </li>
              ))}
            </ul>
          </li>
        )}
      </ol>
    </figure>
  );
}
