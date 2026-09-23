# AGENTS.md — speechrelay-status

The working agreement for every agent (Claude Code, Codex CLI, opencode) in this
repository. `CLAUDE.md` only points here; do not put rules there.

## Role

Status page for SpeechRelay: static placeholder component and incident data from the single typed source `src/lib/status.ts`. No monitoring backend, no availability claims, no unmeasured numbers.

## What this is

`speechrelay-status` is the **status page** for SpeechRelay, the CPU-only
streaming speech-AI API at `speechrelay.online`. It is a scaffold (issue #36 /
SR-045): a Next.js App Router skeleton rendering component and incident state
from a single typed source, `src/lib/status.ts`. It is **not deployed**: it has
no Vercel project and no DNS record, and the shared header marks it
`live: false` in `src/design/sites.ts`. The standalone status application is
deferred on the roadmap. A real monitoring backend and deployment are **out of
scope and not built.** Do not add them opportunistically.

The product lives elsewhere: the inference worker is the private `dicon_serve`
repository (GitHub `adnan-azmat/speechrelay`), the control plane is
`speechrelay-control`, the marketing site is `speechrelay-www`. None is
duplicated here. This repository has **no database, no auth, no monitoring
integration, and no server-side state**, and it makes no network calls in
either direction.

**Everything this page renders is static placeholder data.** There is no
monitoring backend behind it. Nothing is fetched, polled, or connected to
anything that observes the real SpeechRelay service. Do not wire this page to a
live data source, a webhook, a status-check cron job, or any other feed without
the owner's explicit direction — and even then, rule 1 below still applies to
whatever it renders.

## Tracking — one queue only

All work status lives in the central issue queue,
<https://github.com/adnan-azmat/speechrelay/issues>, which belongs to the core
repository. This repository's issues carry the `repo:speechrelay-status` label:
`gh issue list -R adnan-azmat/speechrelay --label repo:speechrelay-status`.

This sibling repository has **no issue tracker of its own**. Do not create
issues, issue forms, backlogs or trackers here; file and amend everything
centrally.

## Toolchain

- Node `24.3.0` (pinned by `.nvmrc`), package manager `pnpm@10.15.0`
  (pinned by `packageManager` in `package.json`), exact versions declared in
  `.speechrelay/manifest.json`.
- Next.js 16 App Router, React 19.1.1, TypeScript 5.9 (strict), Vitest 4.1,
  ESLint 9, Prettier 3.6.
- The fast tier is deterministic and offline: no network, no real servers, no
  skips. A missing prerequisite is a failure, not a skip.

## Checks

| command             | proves                                                            |
| ------------------- | ----------------------------------------------------------------- |
| `pnpm format:check` | Prettier formatting, Markdown included (gate only, never rewrite) |
| `pnpm lint`         | ESLint over `src`, `tests`, config                                |
| `pnpm typecheck`    | `tsc --noEmit`                                                    |
| `pnpm test`         | Vitest fast tier                                                  |
| `pnpm build`        | production build                                                  |
| `pnpm doctor`       | read-only readiness report (`scripts/session-doctor.mjs`)         |
| `pnpm text-hygiene` | changed-file gate for a missing final newline; never rewrites     |

CI runs install with a frozen lockfile, then format:check, lint, typecheck,
test and build, plus text hygiene on changed files, on every push to `main`
and every pull request. The Dependency audit runs weekly and when
`package.json` or the lockfile changes.

- The doctor reports anything it cannot verify as **unknown or stale, never
  success**. Run it at session start.
- `node scripts/check-text-hygiene.mjs` excludes vendored, generated and binary
  paths (`--print-excludes` lists them).
- `.speechrelay/manifest.json` is the strict manifest (role, default branch
  `main`, exact toolchain, check commands, central queue URL, env-var names
  only). The doctor validates it against the repository; drift fails the doctor.
- Check evidence is recorded per SHA in `.speechrelay/state/evidence/<sha>.json`
  (schema 1: `sha`, `checks`), gitignored from inside `.speechrelay/state/`. The
  doctor reports only evidence that matches the checked-out SHA; anything else
  is stale. The opt-in producer is `node scripts/session-doctor.mjs
--write-evidence`; it refuses a dirty tree and writes per-checkout local
  evidence only. The core repository uses a different layout on purpose; the
  mapping is in `docs/DELEGATION.md` in the workspace repository.

Tests are fast, deterministic and node-environment only: the page is rendered
with `react-dom/server` and the markup is asserted. No network, no browser, no
skipped tests.

**Playwright is deliberately not in this repository.** There is nothing to drive
beyond one static placeholder page; this is a decision, not an oversight — don't
"fix" it by adding it early.

## Rule 1 — no unmeasured numbers, no availability claims

**This project never publishes an unmeasured number.** Do NOT write any
performance, accuracy, latency, capacity, speed, price or comparison claim
anywhere on this site or in its copy — no "10x faster", no "99% accurate", no
"real-time". Specific to a status page, this rule has a sharp edge: **no uptime
percentage, no SLA, no "99.9%", no historical availability figure of any
kind.** Nothing behind this page has been measured, because nothing behind this
page exists yet. Any number that does appear later must be traceable to a
measurement in `dicon_serve/docs/` — inventing one is the single worst thing you
can do in this repository.

`tests/content-policy.test.tsx` fails the build on any of these patterns
appearing in rendered copy or metadata:

```
/\buptime\b/i, /\bSLA\b/, /\d+(\.\d+)?\s*%/, /real[-\s]?time/i,
/\bfast(er|est)?\b/i, /accura/i, /latenc/i, /guarantee/i
```

Do not weaken that test to make copy pass — fix the copy.

**No analytics, no trackers, no third-party scripts, no external network calls
of any kind.** No `<script src>`, no CDN stylesheets, no fetched fonts, no
remote images, no `next/font/google`, no `next/script` with an external source.
A page load must not touch anything but the origin that served it.

## Rule 2 — this page must not share fate with what it reports on

**This page must never be served by the worker fleet or share its Azure
resources.** A status page hosted on the infrastructure it reports on is
worthless during the outage it exists to report — if the worker fleet or its
Azure resource group goes down, the status page saying so must still be
reachable. Do not deploy this repository to the same VM, VMSS, resource group,
or Azure subscription path as `dicon_serve`'s serving infrastructure. When this
repository is deployed for real, its hosting must be independently provisioned
from the worker fleet, and that independence is a review-blocking property, not
a nice-to-have.

**Honest limit: this does not survive a Cloudflare outage.** The
`speechrelay.online` zone is on Cloudflare, so no subdomain of it — including a
status page — can be reachable if Cloudflare itself is down. We do not claim
otherwise anywhere in this repository. What this page must survive is an Azure
outage or a worker-fleet failure, not every possible failure of every
dependency in the chain.

## Hard invariants — do not violate these

1. **Rule 1 above.** No unmeasured number, no availability claim (uptime, SLA,
   percentage), no performance/accuracy/latency claim, ever, in page copy,
   metadata, or any asset.
2. **Rule 2 above.** This page's hosting must never be the worker fleet's Azure
   resources. Independence from that infrastructure is the entire point of a
   status page.
3. **No third-party anything.** No analytics, trackers, external scripts, fonts,
   images, or network calls of any kind.
4. **Every dependency pinned to an exact version, `pnpm-lock.yaml` committed.**
   No `^`/`~` ranges. Never change a lockfile to add the doctor or hygiene
   scripts; they are dependency-free Node builtins.
5. **This is a static scaffold over placeholder data.** No database, no auth, no
   live monitoring integration, no environment variables, no server-side state.
   If a change needs any of those, the change is wrong for this repository until
   the owner explicitly decides to build the monitoring backend.
6. **Shared front-end files are vendored from `speechrelay-www`; never edit
   them here.** `src/design/`, `scripts/session-doctor.mjs`,
   `scripts/check-text-hygiene.mjs` and `scripts/vendor-pin.mjs` are copies
   pinned to a supplier commit in `src/design/manifest.json` and
   `scripts/vendored.json`. Change them in `speechrelay-www`, commit there, then
   update the copies here. The offline test only proves the copies match their
   own pins; comparing with the supplier needs its checkout:

   ```bash
   node scripts/vendor-pin.mjs check --supplier ../speechrelay-www
   node scripts/vendor-pin.mjs update --supplier ../speechrelay-www
   ```

7. **Read `src/design/DESIGN_PRINCIPLES.md` before any front-end work here.**
   It is the standard every UI or UX change is reviewed against — the hard
   invariants, typography, colour, spacing, motion, interface writing and the
   accessibility floor — and it is required, not background reading. Like the
   rest of `src/design/`, it is changed in `speechrelay-www` and re-pinned here.

## Repo layout

| path                       | what lives there                                                    |
| -------------------------- | ------------------------------------------------------------------- |
| `src/lib/status.ts`        | the single typed source of component and incident data              |
| `src/app/`                 | Next.js 16 App Router — layout and the status page                  |
| `src/design/`              | the shared design system and site header/footer                     |
| `tests/`                   | Vitest: page rendering, data-source shape, content-rule enforcement |
| `.github/workflows/ci.yml` | CI on `main` and PRs                                                |

## How to work here

- **Measure, don't assume.** If you state a number, say where it came from.
  **Never invent completed work in a doc. If something was not measured, say it
  was not measured.** Never invent a benchmark, a cost, or an issue number.
- Smallest complete change that satisfies the stated acceptance criteria. No
  drive-by refactors.
- **Commit at meaningful boundaries.** A finished ticket, a reviewed lane, a
  defect fixed with its regression test — anything coherent enough to describe
  in one line and worth finding again in the history. Run the verification first
  and quote its real numbers in the message. Never commit broken or
  half-finished work, and never batch unrelated changes into one commit.
- **Never `git add -A`** — a live Cloudflare token sits in an untracked `.env`.
  Stage explicit paths, always.
- No cloud mutations, nothing that costs money.

**Session start and end.** Sessions run from the workspace folder and follow
its session cycle: `../AGENTS.md` from a standard checkout, or
<https://github.com/adnan-azmat/speechrelay-workspace/blob/main/AGENTS.md>.
An agent given a single task in this repository without that cycle runs
`pnpm doctor` first, and at the end updates the issue and, when the issue needs
one, the check receipt.

## Delegating to other CLI models

The orchestrator investigates, decides, reviews, verifies and commits; delegated
lanes type in isolated worktrees and never commit. Routing, launch commands and
lane rules for all six repositories live in one file in the workspace repository:
`../docs/DELEGATION.md` from a standard checkout, or
<https://github.com/adnan-azmat/speechrelay-workspace/blob/main/docs/DELEGATION.md>. If
you cannot read it, do not guess model names or flags, and do not launch lanes;
the rules in this file still apply.

## Claude Code

Claude Code also reads `.claude/agents/` (`reviewer`, `security-reviewer`; both
read-only) and `.claude/settings.json` (tool allow and deny lists).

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
- **Test what matters** (owner, 2026-09-15). Add tests for real behaviour and
  real failure modes, not for every line. Keep them neither verbose nor too
  narrow, and do not restate what another test or a framework guarantee already
  covers. Code and tests are concise, correct, clean and easy to read, with no
  bloat.

## Traps

**Status is not deployed and not linked.**
It has no Vercel project and no DNS record; `src/design/sites.ts` marks it `live: false` in every front end, set in the supplier (`speechrelay-www`) and adopted with `vendor-pin.mjs update`.

**The page is an explicitly labelled placeholder, not an operational monitor.**
Recorded 2026-09-07 (#100) and still labelled so in `src/lib/status.ts` and
`src/app/status-view.tsx`. Nothing renders a component state without an
explicit `StatusSource`; the scaffold's source is `none` (#182).

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
