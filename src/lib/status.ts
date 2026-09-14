// All status-page data lives here, in one place, so the content rule
// (AGENTS.md: no unmeasured numbers, no availability claims) can be reviewed
// and tested against a single source. Next.js page modules may only export
// well-known members (default, metadata, ...), so this data cannot live in
// the page file itself.
//
// THIS IS ALL PLACEHOLDER DATA. There is no monitoring backend behind this
// page yet — nothing here is fetched, polled, or connected to anything that
// actually observes the SpeechRelay service. Every status below is a
// hand-set example value, not a live reading. Do not wire this file to a
// live source without also removing the placeholder labelling in
// `src/app/page.tsx`, and do not add an uptime percentage, an SLA figure, or
// any other historical-availability number when that happens either —
// AGENTS.md forbids that regardless of whether the data is live.

export type ComponentStatus =
  | "operational"
  | "degraded"
  | "outage"
  | "maintenance";

export type Component = {
  name: string;
  status: ComponentStatus;
  description: string;
};

export type Incident = {
  title: string;
  status: "investigating" | "identified" | "monitoring" | "resolved";
  body: string;
};

export const STATUS_LABELS: Readonly<Record<ComponentStatus, string>> = {
  operational: "Operational",
  degraded: "Degraded performance",
  outage: "Outage",
  maintenance: "Maintenance",
};

// Placeholder components, all shown operational: there is nothing behind
// this page yet to report otherwise. The four ComponentStatus values above
// are the full domain the renderer supports; this list does not need to
// exercise all of them to be a valid placeholder.
export const COMPONENTS: readonly Component[] = [
  {
    name: "API",
    status: "operational",
    description: "The request and response path for transcription sessions.",
  },
  {
    name: "Streaming",
    status: "operational",
    description:
      "The WebSocket path that carries audio in and transcript events out.",
  },
  {
    name: "Dashboard",
    status: "operational",
    description: "The account and usage dashboard.",
  },
];

// No incidents have been recorded because nothing records them yet. An empty
// list is the honest placeholder state, not a claim that nothing has ever
// gone wrong.
export const INCIDENTS: readonly Incident[] = [];
