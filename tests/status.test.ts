import { describe, expect, it } from "vitest";
import {
  COMPONENTS,
  NOT_MONITORED_MARK,
  STATUS_LABELS,
  STATUS_MARKS,
  STATUS_SOURCE,
  componentReadings,
  overallStatus,
  type ComponentStatus,
  type StatusSource,
} from "@/lib/status";

const VALID_STATUSES: ComponentStatus[] = [
  "operational",
  "degraded",
  "outage",
  "maintenance",
];

describe("status data source", () => {
  it("has a label and a distinct mark for every status in the domain", () => {
    const marks = new Set<string>([NOT_MONITORED_MARK]);
    for (const status of VALID_STATUSES) {
      expect(STATUS_LABELS[status]).toMatch(/\S/);
      expect(STATUS_MARKS[status]).toMatch(/\S/);
      marks.add(STATUS_MARKS[status]);
    }
    expect(marks.size).toBe(VALID_STATUSES.length + 1);
  });

  it("names every component exactly once, with a group", () => {
    const names = COMPONENTS.map((component) => component.name);
    expect(new Set(names).size).toBe(names.length);
    for (const component of COMPONENTS) {
      expect(component.group).toMatch(/\S/);
    }
  });

  it("starts with no source, so nothing is operational by default", () => {
    expect(STATUS_SOURCE.kind).toBe("none");
    const readings = componentReadings(STATUS_SOURCE);
    expect(readings).toHaveLength(COMPONENTS.length);
    expect(readings.every((reading) => reading.status === null)).toBe(true);
    expect(overallStatus(readings)).toBeNull();
  });

  it("takes each component's state from the source, leaving the unstated unobserved", () => {
    const source: StatusSource = {
      kind: "live",
      componentStatuses: { API: "operational", Streaming: "outage" },
      incidents: [],
    };
    const readings = componentReadings(source);
    expect(readings.find((reading) => reading.name === "API")?.status).toBe(
      "operational",
    );
    expect(
      readings.find((reading) => reading.name === "Streaming")?.status,
    ).toBe("outage");
    // Dashboard is not in the source, so it stays unobserved rather than
    // being assumed well, and a partial reading supports no overall claim.
    expect(
      readings.find((reading) => reading.name === "Dashboard")?.status,
    ).toBe(null);
    expect(overallStatus(readings)).toBeNull();
  });

  it("reports the worst state as overall only when every component is observed", () => {
    const source: StatusSource = {
      kind: "live",
      componentStatuses: {
        API: "operational",
        Streaming: "degraded",
        Dashboard: "maintenance",
      },
      incidents: [],
    };
    expect(overallStatus(componentReadings(source))).toBe("degraded");
  });
});
