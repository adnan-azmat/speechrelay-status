# CLAUDE.md — working agreement for agents in this repo

## Agent entry points (Phase 1 foundation)

`AGENTS.md` is the stable entry point for agents in this repo: role,
toolchain, checks, and the working model (orchestrator vs lanes, routing,
session start/end). Read it first; this file keeps the repo-specific working
agreement and references rather than duplicates it.

Strict facts are declared in `.speechrelay/manifest.json` and verified by the
read-only doctor `scripts/session-doctor.mjs` — anything it cannot verify is
reported as unknown or stale, never success. `scripts/check-text-hygiene.mjs`
gates changed files for a missing final newline and never reformats anything.
Check evidence per SHA lives in `.speechrelay/state/evidence/`; session
handoff lives in `.speechrelay/state/`. Both are gitignored from within
`.speechrelay/state/` itself.

## What this is

`speechrelay-status` is the **status page** for SpeechRelay, the CPU-only
streaming speech-AI API at `speechrelay.online`. This commit is the scaffold
(issue #36 / SR-045): a Next.js App Router skeleton rendering component and
incident state from a single typed source, `src/lib/status.ts`. Design, a
real monitoring backend, and deployment are **explicitly out of scope and not
built.** Do not add them opportunistically.

The product lives elsewhere: the inference worker is the private `dicon_serve`
repo, the control plane is `speechrelay-control`, the marketing site is
`speechrelay-www`. Neither is duplicated here. This repo has **no database, no
auth, no monitoring integration, and no server-side state** — and it makes no
network calls at all, in either direction.

**Everything this page renders is static placeholder data.** There is no
monitoring backend behind it. Nothing is fetched, polled, or connected to
anything that observes the real SpeechRelay service. Do not wire this page to
a live data source, a webhook, a status-check cron job, or any other feed
without the owner's explicit direction — and even then, rule 1 below still
applies to whatever it renders.

## Repo layout

| path                       | what lives there                                                    |
| -------------------------- | ------------------------------------------------------------------- |
| `src/lib/status.ts`        | the single typed source of component and incident data              |
| `src/app/`                 | Next.js 16 App Router — layout and the status page                  |
| `tests/`                   | Vitest: page rendering, data-source shape, content-rule enforcement |
| `.github/workflows/ci.yml` | CI on every push                                                    |
| `.claude/agents/`          | `reviewer`, `security-reviewer` subagent definitions                |

## Rule 1 — no unmeasured numbers, no availability claims

**This project never publishes an unmeasured number.** Do NOT write any
performance, accuracy, latency, capacity, speed, price or comparison claim
anywhere on this site or in its copy — no "10x faster", no "99% accurate", no
"real-time". Specific to a status page, this rule has a sharp edge: **no
uptime percentage, no SLA, no "99.9%", no historical availability figure of
any kind.** Nothing behind this page has been measured, because nothing
behind this page exists yet. Any number that does appear later must be
traceable to a measurement in `dicon_serve/docs/` — inventing one is the
single worst thing you can do in this repo.

`tests/content-policy.test.tsx` fails the build on any of these patterns
appearing in rendered copy or metadata:

```
/\buptime\b/i, /\bSLA\b/, /\d+(\.\d+)?\s*%/, /real[-\s]?time/i,
/\bfast(er|est)?\b/i, /accura/i, /latenc/i, /guarantee/i
```

Do not weaken that test to make copy pass — fix the copy.

**No analytics, no trackers, no third-party scripts, no external network calls
of any kind.** No `<script src>`, no CDN stylesheets, no fetched fonts, no
remote images, no `next/font/google`, no `next/script` with an external
source. A page load must not touch anything but the origin that served it.

## Rule 2 — this page must not share fate with what it reports on

**This page must never be served by the worker fleet or share its Azure
resources.** A status page hosted on the infrastructure it reports on is
worthless during the outage it exists to report — if the worker fleet or its
Azure resource group goes down, the status page saying so must still be
reachable. Do not deploy this repo to the same VM, VMSS, resource group, or
Azure subscription path as `dicon_serve`'s serving infrastructure. When this
repo is deployed for real, its hosting must be independently provisioned from
the worker fleet, and that independence is a review-blocking property, not a
nice-to-have.

**Honest limit: this does not survive a Cloudflare outage.** The
`speechrelay.online` zone is on Cloudflare, so no subdomain of it — including
a status page — can be reachable if Cloudflare itself is down. We do not claim
otherwise anywhere in this repo. What this page must survive is an Azure
outage or a worker-fleet failure, not every possible failure of every
dependency in the chain.

## Tests

```bash
pnpm test
```

Fast, deterministic, node-environment only: the pages are rendered with
`react-dom/server` and the markup is asserted. No network, no browser, no
skipped tests.

CI runs on every push: install with a frozen lockfile, format:check, lint,
typecheck, test, build. `pnpm test` is the one check that is cheap enough to
run on every change; keep it that way.

**Playwright is deliberately not in this repo.** There is nothing to drive
beyond one static placeholder page; this is a decision, not an oversight —
don't "fix" it by adding it early.

## Hard invariants — do not violate these

1. **Rule 1 above.** No unmeasured number, no availability claim (uptime, SLA,
   percentage), no performance/accuracy/latency claim, ever, in page copy,
   metadata, or any asset.
2. **Rule 2 above.** This page's hosting must never be the worker fleet's
   Azure resources. Independence from that infrastructure is the entire point
   of a status page.
3. **No third-party anything.** No analytics, trackers, external scripts,
   fonts, images, or network calls of any kind.
4. **Every dependency pinned to an exact version, `pnpm-lock.yaml` committed.**
   No `^`/`~` ranges.
5. **This is a static scaffold over placeholder data.** No database, no auth,
   no live monitoring integration, no environment variables, no server-side
   state. If a change needs any of those, the change is wrong for this repo
   until the owner explicitly decides to build the monitoring backend.

### Stack

TypeScript strict · pnpm 10.15.0 via corepack · Next.js 16 App Router · React
19.1.1 · Vitest · ESLint + Prettier · Node pinned by `.nvmrc` (24.3.0).

## How to work here

- **Measure, don't assume.** If you state a number, say where it came from.
  **Never invent completed work in a doc. If something was not measured, say
  it was not measured.**
- Smallest complete change that satisfies the stated acceptance criteria. No
  drive-by refactors.
- **Commit at meaningful boundaries.** A finished ticket, a reviewed lane, a
  defect fixed with its regression test — anything coherent enough to describe in
  one line and worth finding again in the history. Run the verification first and
  quote its real numbers in the message. Never commit broken or half-finished
  work, and never batch unrelated changes into one commit.
- **Delegated lanes never commit.** A lane hands back a working tree; the
  orchestrator reviews it, re-runs the verification itself, and commits. Only one
  agent commits at a time.
- **Never `git add -A`** — a live Cloudflare token sits in an untracked `.env`.
  Stage explicit paths, always.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Writing: plain English, and comments that earn their place

- **Write plain, standard English.** In instructions, comments, commit messages,
  issue updates and customer-facing copy. No ornamental or cryptic phrasing, no
  padding. A reader who was not in the conversation should understand it.
- **Delete comments that restate what the code plainly does.** Keep and require
  comments that explain **why** a non-obvious choice was made — a constraint, a
  measurement, a bug that a naive change would reintroduce. Those are the most
  valuable text in this project and several actively prevent regressions.
- Prefer reuse and small modules over repetition. Do not add a second way to do
  something that already has one.
