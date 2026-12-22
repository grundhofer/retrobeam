<div align="center">

<img src="sebaro-product/web/icon.svg" width="96" alt="">

# RetroBeam

**Guided, playful, genuinely free retrospectives.**

No accounts. No tracking. German and English. Boards stored in the EU.

[**Start a retro →**](https://retrobeam.de) · [How it works](#how-a-retro-runs) · [Self-hosting](#self-hosting)

[![CI](https://github.com/grundhofer/retrobeam/actions/workflows/ci.yml/badge.svg)](https://github.com/grundhofer/retrobeam/actions/workflows/ci.yml)
[![License: AGPL v3 or later](https://img.shields.io/badge/license-AGPL--3.0--or--later-blue.svg)](LICENSE)

</div>

![A RetroBeam board during the write phase: two participants are typing, and the board says only how many notes the others have](docs/screenshots/write-phase.png)

## Why another retro tool

Retro tools have split into two camps, and neither is much fun. The **guided** ones march you through a rigid wizard that feels like filing a report. The **playful** ones hand you an infinite canvas and a box of stickers — great, until a team that has run three retros in its life gets lost in it.

Meanwhile the market has quietly retreated from free. Retrium, TeamRetro and Spreo are trial-only. EasyRetro is down to one board a month. And almost nobody offers a German UI or keeps your data in the EU.

RetroBeam is guided **and** playful **and** free. One facilitator steps the whole room through a clear phase flow. Everyone writes in private, presents in an order picked by a wheel of fortune, votes blind, and ends on appreciation.

## How a retro runs

### 1. Share a link

No accounts, no invites, no seat licences. Create a board, drop the URL into your team chat, everyone types a display name and they're in. Whoever created the board keeps the facilitator controls in that browser, and can hand them to anyone else in the room.

### 2. Everyone writes in private

![The write phase: you see that colleagues are typing, but not what](docs/screenshots/write-phase.png)

Nobody reads anybody else's notes until the facilitator reveals them — and that is **enforced on the server**, not merely hidden in the browser. You still see _that_ your colleagues are writing and how many cards exist, just never what they say. On a canvas board you also see _where_ their cards sit, so you don't drop yours on top of one — as a blank placeholder with no author and no content.

No anchoring on whoever typed fastest. No quietly agreeing with the manager.

### 3. The wheel decides who speaks

![The wheel of fortune spinning to pick the next presenter](docs/screenshots/wheel.png)

The wheel picks the next presenter — or a slot machine, or a deck of face-down cards the facilitator picks from, if you prefer. Whichever skin is on, the draw happens on the server and replays deterministically on every screen, so everybody sees the same result at the same moment. The picked person's cards are spotlighted for the whole room.

It also quietly solves the problem where the same two people talk every sprint.

### 4. Vote blind, discuss what won

![The discussion phase with crowned top cards and action items](docs/screenshots/discuss.png)

Dot voting with server-enforced budgets and no running tallies, so nobody piles onto the leader. When voting closes the top cards get crowned, the discussion queue walks them in order, and action items are captured while you talk.

### 5. End on appreciation

![The appreciation wall with kudos cards and an anonymous ROTI poll](docs/screenshots/appreciation.png)

Kudos to teammates, anonymously if you'd rather. Then an anonymous ROTI poll — your own score stays private, and the average is published once, when the retro closes. Nobody watches a running mean creep up, because consecutive averages can be subtracted to recover whoever answered last. It stays withheld entirely below three responses.

## What's in the box

- **9 templates** — Went well / To improve, Start-Stop-Continue, Mad-Sad-Glad, 4Ls, Sailboat, Starfish, DAKI, Rose / Bud / Thorn, KALM — plus custom columns, and template links (`/new?columns=A|B|C`) to share your own set without an account
- **Two board layouts** — classic columns or a freeform canvas with draggable zones and optional live cursors (facilitator switch, 1 update per second, off by default)
- **A real phase flow** — write → present → vote → discuss → close, rewindable. The facilitator plans the agenda in the lobby — check-in, vote, discuss and close are each optional — and the plan locks once the retro starts, so the room's expectations don't shift mid-way
- **One person at a time** — when the writing stops the board doesn't fall open. The wheel picks who presents, and the room is handed that person's cards as their turn comes, with the speaker's highlighted. Nothing shown is ever taken back, and once everyone has presented all non-hidden cards are open to the room.
- **Facilitation kit** — an optional opening check-in with 24 localized icebreakers (pick one in the lobby or let the check-in draw one), the Prime Directive, live-editable working agreements, and a shared timer with a chime
- **Grouping** — drag cards into stacks; votes and reactions come along
- **Staged columns** — prepare a column and reveal it to the room when you're ready
- **Emoji reactions and GIFs**
- **Exports** — Markdown, CSV, JSON and PDF from the board itself, plus a JPEG the browser renders from the same snapshot, in two scopes: everything, or a summary of the crowned cards and the action items. Author names are excluded by default.
- **Board duplication** — clone the structure for next sprint, nothing else
- **German and English** throughout, switchable mid-retro

## Privacy by default

The write phase is private because retros only work when people say the awkward thing. That principle runs through the rest too:

- **No accounts, ever.** No email, no password, no profile to delete later.
- **No tracking or analytics.** The optional exception to an otherwise first-party page is GIF media: once someone adds a GIF, viewers load it from KLIPY's CDN; `docs/05` spells out the IP-address caveat.
- **EU board-data residency** — every board lives in an EU-jurisdiction Durable Object, pinned at creation.
- **Boards auto-delete after 90 days by default**; the facilitator can keep one or delete it immediately.
- **Anonymity where it matters** — kudos, the ROTI poll, and the voting meter.
- **Live cursors are opt-in and ephemeral** — off until the facilitator switches them on, broadcast only while on, never stored. They also stop for the day once an account-wide free-tier budget is spent; notes and votes keep working.
- **Cards travel with their turn** — during the presenting round the server sends a participant only what the room has already been shown in visible columns. The facilitator, who runs the round, sees the whole board; that includes cards still waiting for their turn and any columns kept hidden from members. `docs/05` says both differences plainly.

If you need to bring this past a German works council, [`docs/05-privacy-gdpr.md`](docs/05-privacy-gdpr.md) has the §87 BetrVG playbook, the data inventory and the sub-processor list already written up.

## Self-hosting

RetroBeam runs on the Cloudflare free tier — one Worker plus a SQLite-backed Durable Object per board. There is no database to operate.

Fork the repository first and deploy from your fork: `REPO_URL` has to point at a public repository with the source of your build, and the deploy check tells a fork from retrobeam.de's own checkout by the repository it runs in.

```sh
git clone https://github.com/<you>/retrobeam.git
cd retrobeam
pnpm install
pnpm --filter @retrobeam/web run deploy   # needs `wrangler login`
```

The repository ships retrobeam.de's own operator data, because that is what
deploys from it. Before your first deployment, make it yours:

- `apps/worker/wrangler.jsonc` — `routes`: your domain, or `[]` to run on
  workers.dev only.
- `apps/web/src/content/operator.ts` — `OPERATOR` (the name, address and
  e-mail your imprint and privacy notice show), `REPO_URL` (the public
  repository with the source of the build you run — AGPL §13 requires the
  in-app source link to reach it), `WORKERS_DEV_HOST` (your worker's
  workers.dev origin), `INSTANCE_HOST` (your domain, or `WORKERS_DEV_HOST`
  without a route) and `NOTICE_DATE`/`CLOUDFLARE_SETTINGS_CHECKED`.
- `apps/web/index.html` — the `og:image` URL.
- `apps/web/public/robots.txt` and `apps/web/public/sitemap.xml` — the
  absolute URLs.
- `apps/web/src/content/imprint.{en,de}.tsx` and `privacy.{en,de}.tsx` — the
  imprint and privacy notice describe retrobeam.de; as the operator you are
  the controller of your instance, so they have to describe yours.
- `apps/web/src/content/accessibility.{en,de}.tsx` — the accessibility
  statement says what retrobeam.de's operator checked and when; as the
  operator of your instance it is yours to check and sign.
- `apps/web/src/i18n.ts` — the landing page's "Not a commercial service" line
  and the "Can I use this at work" FAQ answer (EN and DE) speak for
  retrobeam.de.

`pnpm check:legal`, which the deploy command runs first, stops the deploy and
names what is left while the route and `INSTANCE_HOST` disagree, while a
repository other than grundhofer/retrobeam (`GITHUB_REPOSITORY` in Actions,
the `origin` remote locally) still routes retrobeam.de, or while
retrobeam.de's operator, repository or host values remain in any of these
files except `i18n.ts`. The two dates and `i18n.ts` are not checked — review
them yourself.

A self-hosted RetroBeam instance sends no data to the author: there is no
telemetry, no licence check and no update ping.

Optional: switch on GIF search with a [KLIPY](https://klipy.com/api) key.

```sh
wrangler secret put KLIPY_API_KEY --name retrobeam   # from apps/web
```

Without it GIF search reports itself as unavailable and everything else works.
After setting it, search for something in the GIF picker once: the picker
distinguishes _not configured_, _nothing matched_, _the lookup failed_, _the
board is searching too fast_ (our own budget, clears in seconds) and _the
provider's quota is spent_ (a KLIPY test key allows 100 searches an hour across
the whole account, and it clears within the hour). Each of those is a different
message, because each has different advice; only the first is permanent. The
Worker logs a line naming the response's field names if the provider's shape
is not one it can read. If a chosen GIF disappears when the card is saved, the
media CDN is on a different host than `GIF_HOST_SUFFIX` in
`apps/worker/wrangler.jsonc` — the log names the host that was refused.

## Development

```sh
pnpm install
pnpm dev          # SPA + Worker + BoardRoom DO in real workerd, one command
```

### Tests (four layers)

```sh
pnpm --filter @retrobeam/shared test   # 1. pure domain logic (node)
pnpm --filter @retrobeam/worker test   # 2. Worker + DO in workerd, incl. WebSocket flows
pnpm --filter @retrobeam/web test      # 3. components in Chromium, WebKit and Firefox
pnpm test:e2e                           # 4. e2e in Chromium, Firefox and WebKit
pnpm check && pnpm lint                 # types + lint
```

### Layout

```
apps/web        React SPA (Vite; the cloudflare plugin runs the worker in dev)
apps/worker     Hono API + BoardRoom Durable Object (wrangler config lives here)
packages/shared zod protocol + pure domain core (reducer, join, colors) — bulk of tests
e2e             Playwright specs
```

Domain logic lives in `packages/shared` as pure functions and is tested there; the Durable Object sequences and persists, it does not grow rules of its own.

### Deployment

`pnpm --filter @retrobeam/web run deploy` builds and deploys via wrangler (needs `wrangler login`).
CI deploys are gated: set the repo variable `CLOUDFLARE_DEPLOY=true` plus the
`CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` secrets. PR previews go to the
`preview` environment (separate worker + DO namespace, alias `pr-<number>`).

Note: board DOs are pinned to the EU jurisdiction in production; local workerd
does not implement jurisdictions (see `apps/worker/src/board-stub.ts`).

## The plan

The full thinking lives in [PLAN.md](PLAN.md) and [docs/](docs/) — product spec, architecture, an 11-tool competitive analysis, roadmap, the GDPR playbook, and the licensing/trademark file. Current state: **v1.2, M0–M6 shipped**.

## Contributing

Pull requests need a signed [Contributor License Agreement](CLA.md) — a bot checks this and tells you what to do. Read [CONTRIBUTING.md](CONTRIBUTING.md) first; it explains the reasoning and the house rules. Open an issue before building anything larger than a bug fix.

## License

Copyright © 2026 Sebastian Grundhöfer.

RetroBeam is free software under the **GNU Affero General Public License v3.0 or later** — see
[LICENSE](LICENSE). Every source file carries an [SPDX](https://reuse.software) header; generated files without one, such as the copy of the sebaro design system and RetroBeam's own files from its product kit (`sebaro-product/`), are covered by [REUSE.toml](REUSE.toml). The copy itself is MIT, its fonts are under the OFL-1.1, and the RetroBeam marks — the tile, the favicon and app icons, the share image — are reserved (`LicenseRef-sebaro-reserved`), not under the AGPL: a fork replaces them with its own ([docs/06](docs/06-legal.md)).

If you run a modified RetroBeam and let others reach it over a network, AGPL §13 requires you to
offer those users the source of your version. The licence rationale, the monetisation model it keeps
open, and the dependency-licence policy are documented in [docs/06-legal.md](docs/06-legal.md).
