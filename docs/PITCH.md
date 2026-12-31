# ParkSense: Pitch & Municipal Value Proposition

> **What this is:** a project write-up, written as a pitch to a city parking department. Nothing here has been submitted to, commissioned by or endorsed by any ministry or municipal body.
> **Target deployments (proposed, not agreed):** a municipal parking cell in Delhi NCR
> **What actually exists:** the code in this repository, a local demo that runs on the Firebase emulator, and a hosted copy of the two web apps with no backend.

---

## 1. The problem

Street parking in Indian commercial centres is mostly unmanaged: painted bays, a cash attendant, no record of who parked where or for how long.

1. **Cruising.** Drivers circle a block looking for a free bay. The commonly cited figure for Indian downtowns is 10–15 minutes of search per trip, and cruising traffic is often said to be a large share of downtown volume. Both are assumptions this project adopts, not measurements it made.
2. **Leakage.** Cash collection with paper slips leaves no audit trail. How much leaks is unknown here; a 35% leakage figure is sometimes quoted for Indian municipal parking, and this project does not verify it.
3. **Idling emissions.** A car circling a block burns fuel it did not need to burn. The size of that effect depends entirely on the cruising number above.
4. **No information.** A driver cannot know whether a bay is free before arriving, so every trip is a guess.

---

## 2. What the system does

- **Occupancy telemetry.** A simulator (standing in for sensors, which do not exist here) writes bay entry and exit events into Cloud Functions, which keep a live count per zone and per bay.
- **Dynamic pricing.** A tariff engine moves the hourly rate with occupancy inside guardrails, targeting a 70–85% occupancy band. The full formula, with its parameters, is in [PRICING.md](PRICING.md) and in `packages/shared/src/pricing/engine.ts`.
- **Forecasting.** Holt-Winters per zone, with a held-out backtest against a naive same-hour baseline, so a zone can be checked rather than trusted.
- **Citizen PWA.** Bilingual English/Hindi, zone and bay browsing, a 10-minute hold, a "why this price" breakdown, a wallet, a simulated UPI sheet, history and violation reporting.
- **Municipal dashboard.** Eight tabs: live overview, forecast, bay and tariff management, finance, enforcement, impact, simulator control, and a data-grounded copilot.
- **Reservations.** Hold, confirm, QR check-in, extend, cancel — Cloud Functions with Firestore transactions, so two people cannot hold the same bay.

---

## 3. Impact: a model, not a result

The Impact tab shows numbers. They are arithmetic on stated assumptions, not measurements from a deployment. The assumptions are printed on the tab itself:

| Input | Value used | Where it comes from |
| :--- | :--- | :--- |
| Sessions per month | 3,150 | assumed volume for a 358-bay network |
| Search time without guidance | 12.4 min | assumed downtown baseline |
| Search time with bay guidance | 2.1 min | assumed, not measured |
| Idling fuel burn | 0.9 L/hr | assumed stop-and-go figure |
| Petrol CO₂ factor | 2.31 kg/L | published combustion factor |

Change an input and the output changes. That is the honest status of these numbers, and the reason the README does not quote them as achievements.

---

## 4. Architecture

- **Two databases, on purpose.** Firestore is the durable record (events, bays, reservations, payments, violations, forecasts). Realtime Database holds only the hot state the screens subscribe to (per-zone counters, per-bay status). Every ingestion writes both in one call.
- **Concurrency.** A 50-way simultaneous booking test against one bay, asserting exactly one winner. The test exists in `tests/concurrency`; the README notes it is run by hand, and CI does not run it.
- **Ingestion.** Zod-validated payloads, de-duplicated by `idempotencyKey`. **There is no HMAC or API-key check** — the schema accepts an optional `signature` field and the function ignores it. Adding one is on the list, not in the code.
- **Multi-city.** Zone configuration is declarative JSON in `simulator/src/config`, so another city is a config file plus a seed run.

---

## 5. Revenue model for a city

```
[ Citizen payment (100%) ]
              │
              ├───> 85% municipal parking fund
              │
              └───> 15% platform and hardware amortisation
```

1. **Tariff yield.** Peak pricing in the busiest zones raises collection; off-peak hours get a discount so the band holds. The size of the yield change is a modelled output of the elasticity simulator, not a measured one.
2. **Enforcement.** Detection of unauthorised occupancy and overstay produces a Firestore violation record with a SHA-256 hash of its own fields. That hash is a fingerprint, **not a legal digital signature**, and nothing is filed with Parivahan or Vahan. Any real challan would go through the municipal process that already exists.
3. **Turnover.** Shorter average stays mean more cars per bay per day, which is the argument retail associations care about. It is an argument here, not a measured outcome.

---

## 6. Roadmap

```
[ Phase 1: What is built ] (done)
├── 358 bays across 9 Delhi NCR zones (simulated)
├── Dual Firestore / RTDB architecture
├── Citizen bilingual PWA + 10-minute transactional hold
└── Municipal dashboard + data-grounded copilot

[ Phase 2: Real hardware ] (not started)
├── ANPR camera integration for multi-bay capture
├── LoRaWAN gateways at high-density junctions
└── Sensor driver: today the simulator is the only source of telemetry

[ Phase 3: Payments and EV ] (not started)
├── A real payment gateway integration (today: simulated UPI sheet)
├── FASTag-based entry and exit
└── Tariff integration for curbside EV chargers

[ Phase 4: Multi-city ] (not started)
├── Config-driven onboarding for a second city
├── Open API for an ICCC
└── Nothing here is deployed to any city
```
