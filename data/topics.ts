// The pages about the kinds of work, one for each. Facts only: every claim here is also on the
// home page or in a case study.

export type Topic = {
  slug: string;
  /** Short name for links. */
  name: string;
  /** Title in search results. The name is added after it. */
  seoTitle: string;
  seoDescription: string;
  title: string;
  lead: string;
  /** What the picture shows. The files are in public/topics. */
  picture: string;
  note?: string;
  sections: { heading: string; text?: string[]; list?: string[] }[];
  /** Case studies to read next. */
  studies: { slug: string; line: string }[];
  studiesHeading: string;
};

export const topics: Topic[] = [
  {
    slug: "workflow-automation",
    name: "Workflow automation",
    seoTitle: "Workflow Automation with n8n and AI in Dubai",
    seoDescription:
      "I redesign slow manual workflows and automate them with n8n, Make, Zapier, Python and AI agents. 300+ automations delivered. Based in Dubai.",
    title: "Workflow automation with n8n and AI",
    lead: "Work often slows down between systems: copying, checking, chasing. I sit down with the people doing the work, find where it gets stuck, and we redesign it together.",
    picture: "Logos of everyday work tools, connected to one small blue character in the middle",
    note: "A selection. Logos belong to their owners.",
    sections: [
      {
        heading: "Where work gets stuck",
        text: [
          "It’s rarely one big problem. It’s a message somebody has to read and pass on, a record typed into two systems, or a follow-up that depends on someone remembering. Each one is small. Together they take up the day.",
        ],
      },
      {
        heading: "What I automate",
        list: [
          "Support: messages sorted by what they’re about, routine questions answered, the rest handed to a person.",
          "Documents and claims: files collected, checked and logged as they come in.",
          "Hiring: CVs read into structured records and scored against the same criteria.",
          "Sales and CRM: leads captured, enriched, cleaned of duplicates and followed up.",
          "Reporting: figures gathered into dashboards without anyone copying them over.",
        ],
      },
      {
        heading: "Results so far",
        list: [
          "More than 300 automations delivered.",
          "60% less routine manual work in insurance support.",
          "40% faster turnaround in vehicle inspection and repair.",
          "64 hours a week of internal support time saved by an inventory chatbot.",
        ],
      },
      {
        heading: "The tools I use",
        text: [
          "I work with n8n, Make, Zapier, Kissflow and Google Apps Script, and write Python or TypeScript where a ready-made step isn’t enough. I connect them to what you already have through APIs and webhooks: Odoo, HubSpot, Pipedrive, Zoho CRM, WhatsApp, Outlook, Google Sheets and databases such as PostgreSQL.",
          "AI goes in only where it helps, such as understanding a message or reading a document. Its answers are checked before they’re used, and a person takes over when judgment matters.",
        ],
      },
      {
        heading: "How we’d work on yours",
        list: [
          "You show me how the work really happens.",
          "We find where it gets stuck.",
          "We redesign the workflow together.",
          "I bring in the technology that fits, and we keep improving it.",
        ],
      },
    ],
    studiesHeading: "See it in real projects",
    studies: [
      {
        slug: "insurance-ai-support-agent",
        line: "Insurance support and claims over WhatsApp and email, built on n8n.",
      },
      { slug: "wizhire-ai", line: "Recruitment, from the job post to a ranked shortlist." },
    ],
  },
  {
    slug: "ai-assistant",
    name: "Personal AI assistants",
    seoTitle: "Custom AI Assistants Built on n8n’s Nod",
    seoDescription:
      "I build personal AI assistants on Nod, n8n’s open-source agent. They handle email, calendar and files, and ask before they send, pay or delete anything.",
    title: "A personal AI assistant that takes on the busywork",
    lead: "Sorting email, finding the right file, preparing for a meeting: small jobs that keep breaking into the day. I build an assistant that takes them on, and asks first when it matters.",
    picture:
      "A round blue assistant in glasses, with ten arms handling email, a calendar, files and a phone",
    sections: [
      {
        heading: "Three jobs it can do",
        list: [
          "Inbox: sorts messages and email, drafts replies and asks before sending.",
          "Meetings: checks tomorrow’s calendar and prepares a short brief for every meeting.",
          "Research: reads sources in its own browser and writes up what it finds.",
        ],
      },
      {
        heading: "You stay in charge",
        text: [
          "It asks before it sends, pays or deletes anything. Each install belongs to one owner, so it’s built around one person and the work they need done.",
        ],
      },
      {
        heading: "How it’s built",
        text: [
          "It runs on Nod, n8n’s open-source agent, on your own computer or server and with the AI model you choose. App connections go through a service that n8n hosts, unless they’re set up another way. Nod is still a research preview, so I’m open about what’s ready and what isn’t.",
          "It works with Gmail, Google Calendar, Google Drive, Slack, Notion and more, and you can reach it over WhatsApp or Telegram.",
        ],
      },
      {
        heading: "Made to be yours",
        text: [
          "Each assistant gets its own name, look, skills and connected apps. It can carry your own branding too.",
        ],
      },
    ],
    studiesHeading: "Other AI agents I’ve built",
    studies: [
      {
        slug: "insurance-ai-support-agent",
        line: "A chatbot that answers insurance questions and takes in claims.",
      },
      {
        slug: "healthcare-network-finder-ai",
        line: "Two agents that answer cover questions and find nearby care, in Arabic and English.",
      },
    ],
  },
  {
    slug: "browser-automation",
    name: "Intelligent browser automation",
    seoTitle: "Intelligent Browser Automation, AI Browser Plugins",
    seoDescription:
      "Some important work still lives in platforms that are hard to replace. I build browser plugins, connected to AI where it helps, that do the repeated work inside them.",
    title: "Intelligent browser automation for systems you can’t replace",
    lead: "Some important work still lives in old platforms with no easy way to connect them. I build browser plugins that work inside them and can connect to an AI model, so people don’t have to click through the same screens all day.",
    picture: "A form in a browser window filling itself in, with a small blue character beside it",
    sections: [
      {
        heading: "When it helps",
        list: [
          "The platform is hard to replace, and everyone depends on it.",
          "It has no API, or not one that covers the job.",
          "The same details get typed into the same screens again and again.",
          "Information has to be copied out by hand before anyone can use it.",
        ],
      },
      {
        heading: "What makes it intelligent",
        text: [
          "Plain automation repeats fixed steps. A browser plugin can also be connected to an AI API, so it can work with what’s on the screen, not only click through it.",
        ],
        list: [
          "Read a long record and sum it up.",
          "Pick the right details out of an email or document and put them in the right fields.",
          "Suggest a category or a reply for a person to check.",
          "Point out what’s missing before a form is sent.",
        ],
      },
      {
        heading: "Two ways to do it",
        text: [
          "A browser plugin sits inside the page people already use. It can fill in a form, move information across or take care of a run of clicks, while the person stays in front of the screen and in control.",
          "A script does the same kind of work with nobody watching, which suits larger, regular jobs. I use Playwright and Python for these. One example is a two-stage tool I built to collect authorised auto parts data.",
        ],
      },
      {
        heading: "What to know first",
        text: [
          "When a system does have a good API, connecting to it is usually sturdier, and I’ll say so. Browser automation depends on the screens it works with, so it needs looking after when they change. With AI, we also decide together what information may be sent to the model, and a person checks what matters. It should also only do what the platform and its owner allow.",
        ],
      },
      {
        heading: "Part of a bigger workflow",
        text: [
          "Once the old system can take part, it can join everything else: a message comes in, the details are checked, the form gets filled and the team sees that it’s done.",
        ],
      },
    ],
    studiesHeading: "Related work",
    studies: [
      { slug: "wizhire-ai", line: "A recruitment platform with its workflows automated end to end." },
      {
        slug: "claimcpu-claims-rule-engine",
        line: "Claims checked against a company’s own rules, with every score explained.",
      },
    ],
  },
];

export const getTopic = (slug: string) => topics.find((t) => t.slug === slug);

/** The pages that link to a case study, for the way back. */
export const topicsFor = (study: string) =>
  topics.filter((t) => t.studies.some((s) => s.slug === study));
