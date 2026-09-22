// All status-page data lives here, in one place, so the content rule
// (AGENTS.md: no unmeasured numbers, no availability claims) can be reviewed
// and tested against a single source. Next.js page modules may only export
// well-known members (default, metadata, ...), so this data cannot live in
// the page file itself.
//
// THIS IS ALL PLACEHOLDER DATA. There is no monitoring backend behind this
// page yet — nothing here is fetched, polled, or connected to anything that
// actually observes the SpeechRelay service. The page renders a component's
// state only from an explicit `StatusSource`; the scaffold's source is
// `none`, so no component can appear operational by default (#182). Do not
// wire this file to a live source without also removing the placeholder
// labelling in `src/app/status-view.tsx`, and do not add an uptime percentage, an
// SLA figure, or any other historical-availability number when that happens
// either — AGENTS.md forbids that regardless of whether the data is live.

export type ComponentStatus =
  | "operational"
  | "degraded"
  | "outage"
  | "maintenance";

export type ComponentGroup = "Transcription service" | "Account";

export type Component = {
  name: string;
  group: ComponentGroup;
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

// A shape as well as the label, so state is never carried by colour alone.
export const STATUS_MARKS: Readonly<Record<ComponentStatus, string>> = {
  operational: "●",
  degraded: "▲",
  outage: "■",
  maintenance: "◆",
};

export const NOT_MONITORED_LABEL = "Not monitored yet";
export const NOT_MONITORED_MARK = "○";

export const COMPONENTS: readonly Component[] = [
  {
    name: "API",
    group: "Transcription service",
    description: "The request and response path for transcription sessions.",
  },
  {
    name: "Streaming",
    group: "Transcription service",
    description:
      "The WebSocket path that carries audio in and transcript events out.",
  },
  {
    name: "Dashboard",
    group: "Account",
    description: "The account and usage dashboard.",
  },
];

/**
 * Where the page's states come from. `none` is the scaffold's honest state:
 * nothing observes the service, so the page shows no component state. A
 * `live` source must name each component's state explicitly; a component it
 * omits stays "not monitored" rather than being assumed operational.
 */
export type StatusSource =
  | {
      kind: "live";
      componentStatuses: Readonly<Record<string, ComponentStatus>>;
      incidents: readonly Incident[];
    }
  | { kind: "none" };

export const STATUS_SOURCE: StatusSource = { kind: "none" };

export type ComponentReading = Component & {
  /** null means nothing observes this component, not that it is well. */
  status: ComponentStatus | null;
};

export function componentReadings(source: StatusSource): ComponentReading[] {
  return COMPONENTS.map((component) => ({
    ...component,
    status:
      source.kind === "live"
        ? (source.componentStatuses[component.name] ?? null)
        : null,
  }));
}

const SEVERITY: Readonly<Record<ComponentStatus, number>> = {
  operational: 0,
  maintenance: 1,
  degraded: 2,
  outage: 3,
};

/**
 * The overall state, or null when any component is unobserved. A partial
 * reading cannot support an overall claim, so it makes none.
 */
export function overallStatus(
  readings: readonly ComponentReading[],
): ComponentStatus | null {
  if (readings.length === 0) return null;
  if (readings.some((reading) => reading.status === null)) return null;
  return readings.reduce<ComponentStatus>(
    (worst, reading) =>
      SEVERITY[reading.status!] > SEVERITY[worst] ? reading.status! : worst,
    "operational",
  );
}
