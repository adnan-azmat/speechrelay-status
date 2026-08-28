# speechrelay-status

The status page for SpeechRelay, the streaming speech-AI API. This repo is
currently a **scaffold** (issue #36, SR-045): a Next.js App Router skeleton
rendering component and incident state from a single typed source in
`src/lib/status.ts`.

**All data on the page is placeholder data.** There is no monitoring backend
yet — nothing is fetched, polled, or connected to anything that observes the
real SpeechRelay service. The page says so plainly. This site publishes no
uptime percentage, no SLA, and no other unmeasured or availability claim. See
`CLAUDE.md` for the full content rule.

This page also must never be hosted on the infrastructure it reports on — see
`CLAUDE.md` for why.

## Prerequisites

- Node, pinned by `.nvmrc` (`24.3.0`) — `nvm use`, or any Node version manager
  that reads `.nvmrc`.
- `corepack enable`, then `corepack prepare pnpm@10.15.0 --activate` — pnpm
  itself is not installed separately; corepack pins the exact version.

## Install

```bash
corepack enable
pnpm install --frozen-lockfile
```

## Dev server

```bash
pnpm dev
```

## Tests

```bash
pnpm test
```

Tests render the pages with `react-dom/server` and assert on the markup,
including the content rule (no uptime/SLA/percentage/performance claims, no
third-party embeds).

## Format, lint, typecheck, build

```bash
pnpm format        # rewrite with Prettier
pnpm format:check  # check only
pnpm lint
pnpm typecheck
pnpm build
```

CI runs install (frozen lockfile), format:check, lint, typecheck, test, and
build on every push.
