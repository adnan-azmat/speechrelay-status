import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Page from "@/app/page";
import NotFound from "@/app/not-found";
import { metadata } from "@/app/layout";
import { textOf } from "./helpers/html";

const pageHtml = [<Page key="page" />, <NotFound key="404" />]
  .map((route) => renderToStaticMarkup(route))
  .join("\n");
// The rule applies to the text a visitor reads, so entities are decoded and
// tags stripped before checking — markup-level escaping (&#x27;) is not copy.
const siteCopy = [
  String(metadata.title ?? ""),
  String(metadata.description ?? ""),
  textOf(pageHtml),
].join("\n");

// AGENTS.md, "the content rule": this project never publishes an unmeasured
// number, an availability claim, or a performance/accuracy/latency claim.
// Specific to a status page: no uptime percentage, no SLA, no "99.9%", no
// historical availability figure — nothing here has been measured. These
// tests fail the build if rendered copy drifts; do not weaken them to make
// copy pass — fix the copy.
describe("content rule: no unmeasured numbers, no availability claims", () => {
  const forbidden = [
    /\buptime\b/i,
    /\bSLA\b/,
    /\d+(\.\d+)?\s*%/,
    /real[-\s]?time/i,
    /\bfast(er|est)?\b/i,
    /accura/i,
    /latenc/i,
    /guarantee/i,
  ];

  it.each(forbidden.map((pattern) => [pattern.toString(), pattern] as const))(
    "does not match forbidden pattern %s",
    (_label, pattern) => {
      expect(siteCopy).not.toMatch(pattern);
    },
  );
});

describe("content rule: no third parties, no external network calls", () => {
  it("embeds no scripts, images, stylesheets or absolute URLs", () => {
    expect(pageHtml).not.toMatch(/<script/i);
    expect(pageHtml).not.toMatch(/<img/i);
    expect(pageHtml).not.toMatch(/<link/i);
    expect(pageHtml).not.toMatch(/https?:\/\//);
  });
});
