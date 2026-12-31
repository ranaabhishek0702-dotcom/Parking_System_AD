# ParkSense

A street-parking system for Indian cities, built as a working local demo. Simulated bay sensors feed live occupancy into a Firebase backend, a pricing engine moves the hourly tariff with demand, citizens hold and pay for a bay from a mobile web app, and a municipal dashboard shows occupancy, revenue and violations.

It runs against the Firebase emulator suite on your machine, with a simulator standing in for sensor hardware.

There is a hosted copy of the two web apps at [parkingsystemad.vercel.app](https://parkingsystemad.vercel.app) (dashboard) and [/citizen](https://parkingsystemad.vercel.app/citizen) (citizen app). It has no backend, so both apps run the simulation in the browser instead of reading the emulator: occupancy follows a diurnal demand curve, the tariff comes from the same `calculateDynamicPrice` engine the pricing function uses, and the citizen app lists the nine zones, lets you hold a bay and check in. Both pages say on screen that the numbers are simulated. See [Demo mode](#demo-mode) for how the switch works.

## What it does

- **Live occupancy.** A simulator drives 358 bays across 9 zones in Delhi and Gurugram (Connaught Place, Khan Market, Karol Bagh, Lajpat Nagar, Chandni Chowk, Nehru Place, AIIMS, DLF Cyber City, HUDA City Centre) at 1x, 10x or 60x speed. Entry and exit events update bay state and zone counters, and the dashboards follow over Realtime Database.
- **Dynamic pricing.** A tariff engine re-prices each zone every 15 minutes from current occupancy, a 45-minute forecast, time of day, zone type and event uplifts, inside guardrails.
- **Demand forecasting.** Holt-Winters triple exponential smoothing per zone, with a held-out backtest that reports MAPE against a naive same-hour baseline.
- **Citizen PWA.** Bilingual English/Hindi mobile app: zone and bay browsing with vehicle filters, a 10-minute hold countdown, a "why this price" breakdown, a wallet and a simulated UPI payment sheet, history and violation reporting.
- **Municipal dashboard.** Eight tabs: live overview, predictions, bay and pricing management, finance ledger, enforcement, impact, simulator control and an AI copilot.
- **Desktop shell.** An Electron app that wraps the dashboard for a control-room screen, with a native menu, tray status, a second window for the citizen app, PDF export and an offline page if the dashboard does not load. It points at the hosted URL by default; set `PARKSENSE_ADMIN_URL` and `PARKSENSE_CITIZEN_URL` to use a local one.
- **Reservations.** Hold → confirm → QR check-in → extend → cancel, as Cloud Functions, with Firestore transactions so two people cannot hold the same bay.

## How it works

```mermaid
flowchart LR
    S["simulator<br/>358 bays, 1x/10x/60x"] --> I["ingestEvent<br/>Cloud Function"]
    I --> F[("Firestore<br/>bays, events, reservations,<br/>payments, violations, forecasts")]
    I --> R[("Realtime Database<br/>live_zones, live_bays,<br/>live_stats")]
    P["pricingTick<br/>every 15 min"] --> F
    P --> R
    W["refreshForecasts<br/>Holt-Winters"] --> F
    V["detectViolations / issueChallan"] --> F
    R --> C["Citizen PWA :3000"]
    F --> C
    R --> A["Admin dashboard :3001"]
    F --> A
    A --> G["Copilot API<br/>reads RTDB + Firestore REST"]
    R --> D["Electron desktop app"]
```

Firestore is the record of what happened: events, bays, reservations, payments, violations, forecasts. Realtime Database holds only the hot state the screens subscribe to: per-zone counters and per-bay status. Every ingestion writes both in one call.

## The pricing model

`packages/shared/src/pricing/engine.ts` builds a multiplier and then clamps it.

1. **Demand.** Occupancy is measured against a 70–85% target band. The multiplier is `1 + 0.6·g(current − target) + 0.4·g(forecast45min − target)`, where `g` is steeper above the target (2.2) than below it (1.2), so prices rise faster than they fall.
2. **Time and place.** Morning peak (8:30–11:00) ×1.15, evening peak (17:30–21:00) ×1.20, night (23:00–06:00) ×0.75; office zones cheaper outside 9–18, market zones dearer 12–22, hospital and school zones slightly below base.
3. **Events.** An event uplift (IPL +35%, Diwali +45%, monsoon −25%) multiplies in, capped at ×2.
4. **Smoothing.** Exponential smoothing at α = 0.35 against the previous rate, so a single noisy interval does not move the board.
5. **Guardrails.** At most a ±25% step per interval, a hard cap at 3× base and a floor at 0.5× base. Hospital and school zones never go above base rate. Handicapped bays are ₹0, EV gets 25% off, and stays of 15 minutes or less are free.

## The forecasting model

`packages/shared/src/forecast/holtWinters.ts` fits additive Holt-Winters on the hourly occupancy series. With two or more weeks of history it uses a 168-hour weekly season, otherwise a 24-hour daily season. The last 12–48 points are held out for a backtest, and the result stores both the model's MAPE and a naive same-hour baseline MAPE, so a zone can be checked against "assume last week was the same". Forecasts carry lower and upper bands and an event uplift.

`npm run backfill` generates 8 weeks of hourly history per zone so the model has something to fit.

## What is simulated, and what is not

Being clear about this matters more than the feature list.

| Piece | Status |
| --- | --- |
| Sensor telemetry | Simulated only. No LoRaWAN, camera or edge-gateway driver exists. |
| `ingestEvent` authentication | **Not implemented.** The payload is validated with Zod and de-duplicated by `idempotencyKey`, but there is no HMAC or API-key check. The schema accepts an optional `signature` field that the function ignores. |
| Payments | Simulated. The "Razorpay UPI (test mode)" provider mints a local payment id and calls `confirmBooking`; there is no Razorpay SDK, no keys and no money. The QR in the payment sheet is a placeholder box, not a UPI deep link. Wallet balance is client-side state. |
| e-Challan | A Firestore record plus a SHA-256 hash of its own fields. That hash is not a legal digital signature and nothing is filed with Parivahan or Vahan. |
| AI copilot | Local only: it queries the emulator, so the hosted copy shows a note instead of a chat box. Works without a key: keyword routing picks five local data tools (zone stats, forecast, revenue, violations, what-if) and a deterministic template writes the answer. With `GEMINI_API_KEY` set, Gemini 1.5 Flash rewrites the same tool output. The revenue tool mixes measured occupancy with fixed illustrative constants (a ₹4,520 base and a fixed payment-channel split). |
| Map | A schematic SVG with a fixed lat/lng → viewport projection, not a real basemap. No MapLibre or tile server. |
| Auth | Roles (`super_admin`, `zone_manager`, `enforcement_officer`, `finance_auditor`, `citizen`) are Firebase custom claims, enforced in `firestore.rules` and `database.rules.json`. The citizen app falls back to a `citizen-demo` user id when nobody is signed in. |
| Hosted copy | The Vercel deployment serves the two apps and no backend. Both fall back to a browser-side simulation (see below); reservations, payments and the copilot only work locally. |
| CI | None. The tests below are run by hand. |

## Demo mode

`apps/*/src/lib/demoMode.ts` decides: on `localhost` or `127.0.0.1` the apps subscribe to the emulator; anywhere else they simulate in the browser. `NEXT_PUBLIC_DEMO_MODE=1` or `=0` forces either path.

What the simulation does (`apps/*/src/lib/demoSim.ts`):

- **Occupancy** per zone follows a diurnal demand curve with a random walk, so bays fill and empty on screen.
- **Tariffs** come from `calculateDynamicPrice` in `packages/shared`, the same engine `pricingTick` calls, fed the simulated occupancy and a forecast. The guardrails apply as they do in the real path.
- **Citizen holds, check-ins, extensions and the wallet** are handled in the tab: a hold pins its bay for the 10-minute window, check-in marks it occupied, and payment mints a local receipt with no gateway involved.
- **Simulation tab** drives the browser simulation directly: speed changes the tick rate, scenarios re-weight demand.

It is labelled as a simulation in both apps, and it is not seeded: every reload is a fresh run.

## Run it

Requires Node 20+, and Java 11+ for the Firestore emulator.

```bash
npm install
npm run demo          # builds, starts emulators, seeds, backfills, starts simulator and both apps
```

`npm run demo` brings up:

| Service | URL |
| --- | --- |
| Citizen PWA | http://localhost:3000 |
| Admin dashboard | http://localhost:3001 |
| Emulator UI | http://127.0.0.1:4000 |

To run the desktop shell instead of browser tabs:

```bash
node scripts/demo.mjs --desktop
```

Or drive the pieces yourself:

```bash
npm run build         # compile shared packages, functions, simulator
npm run emulators     # auth, firestore, database, functions
npm run seed          # 9 zones, 358 bays
npm run backfill      # 8 weeks of hourly history
npm run simulate      # live telemetry, -s 10x by default
npm run dev --workspace=parksense-citizen
npm run dev --workspace=parksense-admin
```

Copy `.env.example` to `.env.local` if you want to point the apps at a real Firebase project. The defaults target the emulators.

## Tests

```bash
npm run test:engine       # no emulator needed
npm test                  # engine + rules + concurrency; needs the emulators running
```

- **Engine** (`tests/engine`): pricing guardrails and equity caps, elasticity what-ifs, forecast bands and the backtest-beats-naive assertion, IPL surge anticipation, and a 1,000-input fuzz run over the pricing invariants.
- **Rules** (`tests/rules`): Firestore and Realtime Database rules under the emulator — payments isolation between citizens, unauthenticated reads, and each role's write permissions.
- **Concurrency** (`tests/concurrency`): 50 simultaneous Firestore transactions against one bay, asserting exactly 1 winner and 49 conflicts, plus an HTTP lifecycle test (hold → conflict → confirm → check-in → extend → cancel) through the functions emulator.

## Repo layout

```
apps/citizen      Next.js 15 PWA, English + Hindi
apps/admin        Next.js 15 dashboard, 8 tabs
apps/desktop      Electron 33 wrapper with tray, menu, PDF export
functions         Cloud Functions: ingest, pricing tick, forecasts, reservations, violations
packages/shared   Pricing engine, Holt-Winters forecaster, Zod schemas, shared types
simulator         Seeder, backfill and live telemetry engine, zone config
tests             engine, rules, concurrency
docs              Architecture, schema, pricing notes, sensor payloads
```

## Docs

- [Architecture](docs/ARCHITECTURE.md)
- [Database schema](docs/SCHEMA.md)
- [Pricing notes](docs/PRICING.md)
- [Sensor payload and ingestion](docs/SENSORS.md)
- [Demo script](docs/DEMO_SCRIPT.md)
- [Viva / walkthrough notes](docs/VIVA_GUIDE.md)
- [Pitch deck notes](docs/PITCH.md) — written as a municipal proposal, so it argues a case rather than describing what is built.
