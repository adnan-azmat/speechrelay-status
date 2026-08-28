import { describe, expect, it } from "vitest";
import { COMPONENTS, INCIDENTS, STATUS_LABELS } from "@/lib/status";

const VALID_STATUSES = ["operational", "degraded", "outage", "maintenance"];

describe("status data source", () => {
  it("gives every component a status from the supported domain", () => {
    for (const component of COMPONENTS) {
      expect(VALID_STATUSES).toContain(component.status);
    }
  });

  it("has a human-readable label for every status in the domain", () => {
    for (const status of VALID_STATUSES) {
      expect(Object.keys(STATUS_LABELS)).toContain(status);
      expect(STATUS_LABELS[status as keyof typeof STATUS_LABELS]).toMatch(/\S/);
    }
  });

  it("names every component exactly once", () => {
    const names = COMPONENTS.map((component) => component.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("starts with an empty incident list, honestly reflecting no live monitoring", () => {
    expect(INCIDENTS).toEqual([]);
  });
});
