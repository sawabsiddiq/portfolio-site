// The words of each opened project.
import { live } from "./live";

/* ---------- open a project: the shape comes forward and acts out its own story ---------- */
const STORIES = [
  {
    id: "aiva",
    study: "insurance-ai-support-agent",
    t: "AIVA",
    lead: "Insurance support and claims over WhatsApp and email, in several languages.",
    b: [
      [
        "The same questions, all day",
        "Insurance support teams get a steady stream of repeat questions and claims over WhatsApp and email: policy queries, renewals, documents, status checks. By hand, it takes up most of the day, and the quality depends on who picks up the message.",
      ],
      [
        "What changed",
        "Routine manual support work went down by 60%. The same question now gets the same treatment at 2pm and at 2am, and every interaction is logged.",
      ],
      [
        "What I built",
        "A chatbot that understands what each message is about, answers from an approved knowledge base, takes in claims and collects the documents. I also built the AIVA Dashboard, a separate app that shows conversations, trends, handovers and key figures.",
      ],
      [
        "How it works",
        [
          "Every message is sorted by intent: policy, claims, renewals, documents, handover or feedback.",
          "Every AI step returns checked, structured output, so nothing goes unchecked to a customer.",
          "When the AI shouldn’t answer, it hands over to a person and logs why.",
          "Follow-ups go out automatically after 48 hours.",
        ],
      ],
    ],
    tools:
      "OpenAI, n8n, WhatsApp, Gupshup, PostgreSQL, Supabase, Outlook, webhooks, Docker, REST APIs",
  },
  {
    id: "wizhire",
    study: "wizhire-ai",
    t: "WizHire AI",
    lead: "Recruitment, from the job post to a ranked shortlist.",
    b: [
      [
        "Too many CVs to read by hand",
        "Hiring teams need to get through applications faster and judge people consistently. Reading every CV by hand doesn’t scale, and two reviewers can score the same CV differently.",
      ],
      [
        "What changed",
        "The repeatable screening steps were fully automated. Manual review came down to the shortlist, and hiring decisions gained a clear record.",
      ],
      [
        "What I built",
        "A full recruitment platform: the workflows that take in applications, read CVs and process interviews, and the web app on top, with scoring views, analytics and access control.",
      ],
      [
        "How it works",
        [
          "Applications come in through forms and webhooks, and each CV becomes a structured record.",
          "Every candidate is scored against the same weighted criteria.",
          "Voice interviews are transcribed and analysed.",
          "Candidates are ranked, each with a short summary and the reasons behind the score.",
        ],
      ],
    ],
    tools: "React, Vite, Supabase, OpenAI, n8n, Recharts, Tailwind CSS, webhooks, Outlook",
  },
  {
    id: "network-finder",
    study: "healthcare-network-finder-ai",
    t: "Healthcare Network Finder AI",
    lead: "Insurance answers and nearby care, in Arabic and English. A proof of concept.",
    b: [
      [
        "Every lookup went through support",
        "Insurance members need two things quickly, in their own language: answers about their cover, and the nearest clinic, hospital or pharmacy in their network. Support teams were looking up both by hand.",
      ],
      [
        "What changed",
        "Finding a provider went from a manual support task to a conversation members can have themselves, and the support team had fewer lookups to do.",
      ],
      [
        "What I built",
        "A WhatsApp assistant made of two agents. One answers general insurance questions. The other finds providers. Keeping them apart kept each one small, testable and accurate.",
      ],
      [
        "How it works",
        [
          "It notices the language of the message and replies in the same one.",
          "Questions are answered from a knowledge base written in both languages, not machine translated.",
          "Provider searches run over more than 4,400 records, filtered by specialty, network and location.",
          "Google’s Places and Geocoding services handle “near me”.",
        ],
      ],
    ],
    tools:
      "OpenAI, Pinecone, n8n, WhatsApp, Supabase, Google Places API, Geocoding API, Google Sheets",
  },
  {
    id: "claimcpu",
    study: "claimcpu-claims-rule-engine",
    t: "ClaimCPU",
    lead: "Claims checked against a company’s own rules, with every score explained. A proof of concept.",
    b: [
      [
        "Checking claims, and explaining the score",
        "Insurance teams need a structured way to upload claims, set their own rules, check claims against them and see how each score was reached, with every company’s data kept strictly apart.",
      ],
      [
        "What changed",
        "Teams can upload claims, run them against their own rules and trace every score back to the rules behind it.",
      ],
      [
        "What I built",
        "I turned an internal tool towards a client-facing platform: the data model, the rule engine, the web app, and the roles and access design.",
      ],
      [
        "How it works",
        [
          "Rules join up into trees, and every score traces back to a path through them.",
          "Uploads are matched to the right columns, so different client files fit the engine.",
          "Each company’s data is kept apart in the database itself, not only in the app.",
          "Actions are logged so they can be audited.",
        ],
      ],
      [
        "Where it got to",
        "The work covered the move from an internal tool towards a product for many clients. A detection API and a visual view of the pipeline were on the roadmap, not finished.",
      ],
    ],
    tools: "React, Vite, TypeScript, Supabase, PostgreSQL, Edge Functions, Jotai, Recharts, SQL",
  },
  {
    id: "agent",
    t: "Personal AI agent",
    lead: "One agent, built around one person and the job they need done.",
    b: [
      ["Watch one come together", "@build"],
      [
        "Small jobs that keep interrupting",
        "Sorting email, finding the right file, preparing for a meeting: small jobs that keep breaking into the day. This assistant takes them on, and asks first when it matters.",
      ],
      [
        "How it’s built",
        "It runs on Nod, n8n’s open-source agent, which is still a research preview. Each install belongs to one owner.",
      ],
      [
        "What it can do",
        [
          "Work with email, calendar, files, chat and more.",
          "Use its own browser.",
          "Be reached over WhatsApp or Telegram.",
          "Ask before it sends, pays or deletes anything.",
        ],
      ],
      [
        "Three jobs it can do",
        live.JOBS.map((j) => j.n + ": " + j.line[0].toLowerCase() + j.line.slice(1)),
      ],
    ],
    tools: "",
  },
];

export { STORIES };
