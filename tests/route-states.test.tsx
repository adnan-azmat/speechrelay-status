import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import NotFound from "@/app/not-found";

// The 404 renders inside the root layout, so it carries only its own content;
// this pins the copy and the way back (#232).
describe("branded not-found page (#232)", () => {
  it("replaces the framework's stock body and offers a way back", () => {
    const html = renderToStaticMarkup(<NotFound />);
    expect(html).toContain("That page does not exist");
    expect(html).toContain('href="/"');
    expect(html).not.toContain("This page could not be found");
  });
});
