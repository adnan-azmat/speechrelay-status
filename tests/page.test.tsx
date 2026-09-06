import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Page from "@/app/page";
import { COMPONENTS, INCIDENTS, STATUS_LABELS } from "@/lib/status";
import { textOf } from "./helpers/html";
import RootLayout from "@/app/layout";

describe("status page", () => {
  it("uses the shared header in the application layout", () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <h1>Page</h1>
      </RootLayout>,
    );
    expect(html).toContain('aria-label="Site"');
    expect(html).toContain('href="#main"');
    expect(html).toContain('<main id="main">');
  });

  it("renders the product name, heading and section headings", () => {
    const html = renderToStaticMarkup(<Page />);
    expect(html).toContain("SpeechRelay Status");
    expect(html).toContain("<h1>SpeechRelay Status</h1>");
    expect(html).toContain("Components");
    expect(html).toContain("Incidents");
  });

  it("labels the data as a placeholder with no monitoring backend", () => {
    const text = textOf(renderToStaticMarkup(<Page />));
    expect(text).toMatch(/placeholder/i);
    expect(text).toMatch(/no monitoring backend/i);
  });

  it("renders every component's name, status label and description", () => {
    const html = renderToStaticMarkup(<Page />);
    const text = textOf(html);
    for (const component of COMPONENTS) {
      expect(text).toContain(component.name);
      expect(text).toContain(STATUS_LABELS[component.status]);
      expect(text).toContain(component.description);
    }
    expect(html.split("<li>").length - 1).toBe(
      COMPONENTS.length + INCIDENTS.length,
    );
  });

  it("shows a no-incidents message when the incident list is empty", () => {
    // Pinned to the current placeholder state: INCIDENTS is empty (see
    // src/lib/status.ts). If that changes, this test's premise changes too.
    expect(INCIDENTS).toHaveLength(0);
    const text = textOf(renderToStaticMarkup(<Page />));
    expect(text).toMatch(/no incidents/i);
  });
});
