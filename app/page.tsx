import { PlainLink } from "@/components/PlainLink";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { ModeSwitch } from "@/components/ModeSwitch";
import { SceneLoader } from "@/components/SceneLoader";
import { certificates, jobNotes, languages, skills, smallProjects } from "@/data/home";
import { experience, metrics, site } from "@/data/site";
import { openingStart } from "@/lib/opening-start";
import { personSchema, profilePageSchema, websiteSchema } from "@/lib/schema";
import "./home.css";
import "./still.css";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const flat = `.home main{padding-top:0!important}.home section{display:block!important;height:auto!important;min-height:0!important;padding:0!important}#fade{display:none!important}.home section>div{display:block!important;position:static!important;min-height:0!important;width:auto!important;max-width:720px;margin:0 auto;padding:48px 20px}.home .menu{position:static!important}.home #view,.home #note,.home button[data-open]{display:none!important}`;

const history = experience.map(({ company, role, period }, i) => ({
  company,
  ...jobNotes[i],
  role: role.replace("—", "–"),
  // "MAR 2025 — AUG 2026" in the data
  period: period.replace(/[A-Z]{3}/g, (m) => m[0] + m.slice(1).toLowerCase()).replace("—", "to"),
}));
const results = metrics.map((m) => ({
  value: m.value.toLocaleString("en-US") + m.suffix,
  label: m.label,
}));

/**
 * The words are ordinary HTML and come first. The 3D scene in /scene loads after them
 * and finds its places by the ids and data attributes below.
 */
export default function Home() {
  return (
    <div className="home" id="home">
      <JsonLd schema={[personSchema(), websiteSchema(), profilePageSchema()]} />
      <noscript>
        <style>{flat}</style>
      </noscript>
      <div id="still" aria-hidden="true">
        <i />
      </div>
      <canvas
        id="view"
        role="img"
        aria-label="Moving 3D sculpture that changes shape as you scroll"
      />
      <script dangerouslySetInnerHTML={{ __html: openingStart }} />
      <nav className="menu" aria-label="Main">
        <a href="#work">Work</a>
        <a href="#experience">Experience</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
        <a href={site.resume}>Résumé</a>
        <ModeSwitch />
      </nav>
      <main id="main">
        <section id="top">
          <div>
            <p className="who">Sawab P Siddiq</p>
            <h1>
              <span>Work gets stuck.</span> <span>I get it moving again.</span>
            </h1>
            <p>
              I’m an Applied AI Engineer in Dubai. I sit down with the people doing the work, find
              what slows them down, and redesign it with AI agents and workflow automation.
            </p>
            <p className="cta">
              <a className="go" href="#work">
                View case studies
              </a>{" "}
              <a href="#contact">Get in touch</a>
            </p>
          </div>
        </section>
        {/* on phones the opening ends just below these words: now their height is known */}
        <script dangerouslySetInnerHTML={{ __html: 'dispatchEvent(new Event("words"))' }} />
        <section id="work">
          <div>
            <p className="who">Selected work</p>
            <h2 data-open="0">AIVA</h2>
            <p>
              Insurance support teams were answering the same questions by hand, all day. Now a
              chatbot answers them, takes in claims and hands over to a person when needed. Routine
              manual work went down by 60%. I built it for WhatsApp and email.
            </p>
            <p className="cta">
              <button className="go" data-open="0">
                Open project
              </button>{" "}
              <PlainLink href="/work/insurance-ai-support-agent" aria-label="AIVA case study">
                Case study
              </PlainLink>
            </p>
          </div>
        </section>
        <section>
          <div>
            <p className="who">Selected work</p>
            <h2 data-open="1">WizHire AI</h2>
            <p>
              Reading every CV by hand takes too long, and two reviewers can score the same one
              differently. Now every candidate meets the same criteria, and people only review the
              shortlist. I built the platform, voice interviews included.
            </p>
            <p className="cta">
              <button className="go" data-open="1">
                Open project
              </button>{" "}
              <PlainLink href="/work/wizhire-ai" aria-label="WizHire AI case study">
                Case study
              </PlainLink>
            </p>
          </div>
        </section>
        <section>
          <div>
            <p className="who">Selected work</p>
            <h2 data-open="2">Healthcare Network Finder AI</h2>
            <p>
              Finding a clinic in your insurance network meant asking support to look it up. In this
              proof of concept, members ask in Arabic or English and find it themselves. I built it
              on more than 4,400 provider records.
            </p>
            <p className="cta">
              <button className="go" data-open="2">
                Open project
              </button>{" "}
              <PlainLink
                href="/work/healthcare-network-finder-ai"
                aria-label="Healthcare Network Finder AI case study"
              >
                Case study
              </PlainLink>
            </p>
          </div>
        </section>
        <section>
          <div>
            <p className="who">Selected work</p>
            <h2 data-open="3">ClaimCPU</h2>
            <p>
              Insurance teams need to check claims against their own rules, and to see why each one
              scored as it did. In this proof of concept, every score can be traced back. I built
              the rule engine and the web app around it.
            </p>
            <p className="cta">
              <button className="go" data-open="3">
                Open project
              </button>{" "}
              <PlainLink href="/work/claimcpu-claims-rule-engine" aria-label="ClaimCPU case study">
                Case study
              </PlainLink>
            </p>
          </div>
        </section>
        <section>
          <div>
            <p className="who">Selected work</p>
            <h2 data-open="4">An assistant that takes on the busywork</h2>
            <p>
              I built it on Nod, n8n’s open-source agent. It looks after email, calendar and files,
              and asks before it sends, pays or deletes anything.
            </p>
            <p className="doing" id="doing" aria-hidden="true"></p>
            <ul className="alljobs sr" id="alljobs" aria-label="Three jobs it can do"></ul>
            <p className="cta">
              <button className="go" data-open="4">
                Open project
              </button>{" "}
              <PlainLink href="/ai-assistant">About these assistants</PlainLink>
            </p>
          </div>
        </section>
        <section id="small" className="long">
          <div>
            <h2>Smaller things I’ve built</h2>
            <ul className="cards">
              {smallProjects.map((q) => (
                <li key={q.name}>
                  <b>{q.name}</b> <small>{q.status}</small>
                  <p>{q.line}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="zoom">
          <div>
            <h2>Your tools should work as one</h2>
            <p>
              Work often slows down between systems: copying, checking, chasing. We find where
              information gets stuck, then connect what you already use so it moves by itself.
            </p>
            <p>
              <PlainLink href="/workflow-automation">How I automate workflows</PlainLink>
            </p>
            <p className="fine">A selection. Logos belong to their owners.</p>
            <ul className="sr" id="tools" aria-label="Tools shown"></ul>
          </div>
        </section>
        <section>
          <div>
            <h2>Old systems don’t have to hold you back</h2>
            <p>
              Some important work still lives in platforms that are hard to replace. That’s where
              intelligent browser automation helps: I build browser plugins that work inside them
              and can connect to AI, so people don’t have to click through the same screens all day.
            </p>
            <p>
              <PlainLink href="/browser-automation">
                More on intelligent browser automation
              </PlainLink>
            </p>
          </div>
        </section>
        <section className="talk">
          <div>
            <h2>We work it out together</h2>
            <ol id="steps">
              <li>You show me how the work really happens.</li>
              <li>We find where it gets stuck.</li>
              <li>We redesign the workflow together.</li>
              <li>I bring in the technology that fits, and we keep improving it.</li>
            </ol>
          </div>
        </section>
        <section id="experience" className="long">
          <div>
            <h2>Where I’ve worked</h2>
            <ul className="jobs">
              {history.map((job) => (
                <li key={job.company} data-read>
                  <b>{job.company}</b>
                  <span>
                    {job.role}, {job.period}
                  </span>
                  <p>{job.line}</p>
                  <ul>
                    {job.points.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <h3>Results so far</h3>
            <ul className="facts">
              {results.map((r) => (
                <li key={r.label} data-read>
                  <b>{r.value}</b> {r.label}
                </li>
              ))}
            </ul>
            <p>
              <a href={site.resume}>Read my résumé</a>
            </p>
          </div>
        </section>
        <section id="skills" className="long">
          <div>
            <h2>What I work with</h2>
            <dl className="skills">
              {skills.map((q) => (
                <div key={q.group} data-read={q.items.length}>
                  <dt>{q.group}</dt>
                  <dd>{q.items.join(", ")}</dd>
                </div>
              ))}
              <div data-read={0}>
                <dt>Languages</dt>
                <dd>{languages.map(([n, level]) => `${n} (${level})`).join(", ")}</dd>
              </div>
              <div data-read={0}>
                <dt>Certificates</dt>
                {certificates.map((q) => (
                  <dd key={q}>{q}</dd>
                ))}
              </div>
            </dl>
          </div>
        </section>
        <section id="about">
          <div>
            <h2>I’m Sawab, and this is a team effort</h2>
            <p>
              I’m an Applied AI Engineer in Dubai, with five years across software engineering and
              business process automation. I’ve worked in insurance, automotive, real estate and HR.
            </p>
            <p>
              I have a very skilled team with me. On bigger projects, my team and I work together
              from the first conversation to launch and beyond, with support once it’s running.
            </p>
          </div>
        </section>
        <section id="contact">
          <div>
            <h2>What’s slowing you down?</h2>
            <p>
              Tell me about it, even if you don’t know the solution yet. And if you’re hiring, I’d
              like to hear from you too. For bigger projects, my team and I work on it together.
            </p>
            <a className="go" href={`mailto:${site.email}`}>
              Email me
            </a>
            <p className="more">
              <a href={site.linkedin}>LinkedIn</a> <a href={site.github}>GitHub</a>{" "}
              <a href={site.resume}>Résumé</a>{" "}
              <a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a>
            </p>
          </div>
        </section>
      </main>
      <div id="fade" />
      <div id="case" role="dialog" aria-modal="true" aria-labelledby="case-title" inert>
        <button id="shut" aria-label="Close project">
          Close
        </button>
        <ModeSwitch />
        <div id="story" tabIndex={-1} />
      </div>
      <div id="tag" aria-hidden="true" />
      <div id="note" role="status">
        Loading the 3D view…
      </div>
      <SceneLoader />
    </div>
  );
}
