import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Page from "@/app/page";
import { StatusView } from "@/app/status-view";
import { COMPONENTS, type StatusSource } from "@/lib/status";
import { textOf } from "./helpers/html";
import RootLayout from "@/app/layout";

const liveSource: StatusSource = {
  kind: "live",
  componentStatuses: {
    API: "operational",
    Streaming: "degraded",
    Dashboard: "operational",
  },
  incidents: [],
};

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
    const html = renderToStaticMarkup(<StatusView />);
    expect(html).toContain("SpeechRelay Status");
    expect(html).toContain("<h1>SpeechRelay Status</h1>");
    expect(html).toContain("Overall state");
    expect(html).toContain("Components");
    expect(html).toContain("Incidents");
  });

  it("labels the data as a placeholder with no monitoring backend", () => {
    const text = textOf(renderToStaticMarkup(<StatusView />));
    expect(text).toMatch(/placeholder/i);
    expect(text).toMatch(/no monitoring backend/i);
  });

  it("wires the route to the no-source view", () => {
    const html = renderToStaticMarkup(<Page />);
    expect(html).toContain("Not monitored yet");
    expect(html).not.toContain("Operational");
  });

  it("renders no operational state and no component status without an explicit source", () => {
    const html = renderToStaticMarkup(<StatusView />);
    const text = textOf(html);
    for (const component of COMPONENTS) {
      expect(text).toContain(component.name);
      expect(text).toContain(component.description);
    }
    expect(html).toContain("Not monitored yet");
    expect(html).not.toContain("Operational");
    expect(html).not.toContain("Degraded performance");
    expect(html.split("<li>").length - 1).toBe(COMPONENTS.length);
  });

  it("groups components under a heading for each group, with a non-colour mark", () => {
    const html = renderToStaticMarkup(<StatusView />);
    expect(html).toContain("Transcription service");
    expect(html).toContain("Account");
    // The unmonitored mark is a shape, not only a colour.
    expect(html).toContain("○");
  });

  it("renders a component's state only when the source states it", () => {
    const html = renderToStaticMarkup(<StatusView source={liveSource} />);
    const text = textOf(html);
    expect(text).toContain("Operational");
    expect(text).toContain("Degraded performance");
    expect(text).not.toContain("Not monitored yet");
    expect(html).toContain("▲");
  });

  it("says incident data is not configured rather than that none occurred", () => {
    const text = textOf(renderToStaticMarkup(<StatusView />));
    expect(text).toMatch(/incident data is not configured/i);
    expect(text).not.toMatch(/no incidents/i);
  });
});
