# ParkSense: 3-Minute Demonstration Script

> **Audience:** whoever you are showing the project to — an examiner, a reviewer, a friend
> **Duration:** 3 minutes
> **Setup:** two windows side by side
> - **Left:** citizen app, `http://localhost:3000`, 360px mobile emulation
> - **Right:** municipal dashboard, `http://localhost:3001`, desktop
>
> Start everything with `npm run demo`. Nothing below works on the hosted copy: it has no backend, so the deployed pages run a browser-side simulation instead.

---

## Minute 0:00 – 0:30 | Live occupancy

**Say:** "Street parking in an Indian commercial centre is mostly painted bays and a cash attendant. This is what it looks like when the bays report their own state."

**Do (dashboard):**
1. Open the Live Overview tab.
2. Point at the zone map: green under 60%, amber 60–80%, rose above 80%, over Connaught Place, AIIMS, Karol Bagh and Cyber City.
3. Let the occupancy and revenue tickers move as the simulator dispatches entry and exit events.
4. Click Connaught Place to open its 45-bay matrix.

**Be precise:** the sensors are simulated. The simulator is the only source of telemetry in this repository.

---

## Minute 0:30 – 1:00 | Surge and dynamic pricing

**Say:** "What happens when demand spikes? The tariff moves, inside guardrails."

**Do (dashboard):**
1. Go to the Simulation tab (keyboard `7`).
2. Choose **IPL Match Night**.
3. Go to Manage & Pricing (keyboard `3`):
   - The suggestion queue proposes an adjustment for the zone approaching its ceiling.
   - AIIMS stays capped at its base rate: hospital zones cannot go above base.
   - Connaught Place moves within the ±25% step limit.
4. Approve it. The new rate writes to Realtime Database and to the price history ledger.

---

## Minute 1:00 – 1:45 | The citizen journey

**Say:** "Now the driver. No install, bilingual, and the hold is a real transaction."

**Do (citizen app):**
1. Tap the हिंदी toggle, then back to English.
2. Open Connaught Place, tap **Reserve Spot**, pick a bay, and lock it.
3. Show the 10-minute countdown.
4. **Be precise:** the hold is a Firestore transaction, so two drivers cannot hold the same bay. If you want to prove it, run `npm test` — the concurrency suite fires 50 simultaneous transactions at one bay and asserts one winner.
5. Tap check-in to start the meter. Payment is a simulated sheet: no gateway, no money.

---

## Minute 1:45 – 2:15 | What-if pricing

**Say:** "A city needs to test a tariff change before it deploys one."

**Do (dashboard):**
1. Manage & Pricing → What-If simulator.
2. Drag to +30%.
3. Read the projected occupancy band and the revenue delta.
4. **Be precise:** this is an elasticity model with a stated coefficient per zone archetype (`packages/shared/src/pricing/elasticity.ts`), not a fitted result from real transaction data.

---

## Minute 2:15 – 2:45 | Copilot and enforcement

**Say:** "An operator should not have to write database queries."

**Do (dashboard):**
1. AI Copilot tab (keyboard `8`), ask "Which zones are underused on weekday mornings?"
2. Point at the tool chips: the answer is built from `getZoneStats` and `getForecast` output, not from the model's memory. Without `GEMINI_API_KEY` the same tools answer through a deterministic template.
3. Enforcement tab (keyboard `5`): open the flagged bay and issue an e-Challan.

**Be precise:** the challan is a Firestore record plus a SHA-256 hash of its own fields. It is not a legal document, and nothing is filed with Vahan or Parivahan.

---

## Minute 2:45 – 3:00 | Close

**Say:** "That is a simulated 358-bay network: live occupancy, a tariff engine that moves with demand inside guardrails, a hold that cannot be double-booked, an elasticity simulator, a data-grounded copilot, and violation records. The impact numbers on the Impact tab are a model with printed assumptions, not measurements. It runs from a clean clone with `npm run demo`."

Then stop talking and take questions.
