# Tuyên Quang City V21.7 — Showroom & Workshop Ownership

## Base and implementation
- Base: exact extracted `Tuyen-Quang-City-V21.6-Source.zip`, release snapshot copied to `releases/v21.7/`. Schema remains 3. Existing frontend/backend libraries and Supabase configuration are unchanged. No new npm dependency.
- `motor-business.js`: three independently owned facilities, purchase/transfer, five levels, stock, supplier order, customer budgets, price, sale/fee, workshop service, parts, reputation, settlement, eight one-time awards. Commercial data is independent of `profile.owned`; new data is stored at `profile.life.motorBusiness`.
- Commercial reference prices for previously free personal vehicles were introduced to avoid zero-cost stock: AB 780, Wave 420, Vision 650, Lamborghini 3200, Ferrari 3500 (fictional game currency). Personal prices and ownership unchanged. Free starter Comet, online-only Spectral and unverified Bugatti are excluded from commercial stock. Existing positive prices are used for other eligible vehicles.
- Commercial inventory IDs are per facility; pending delivery retains IDs across local save. Wholesale 80%, retail markup 85–130%, 3% sale fee. Transfer pays 70% of base purchase price, requiring no active order/delivery, stock or till; liquidation pays 70% of inventory cost. Workshop parts are abstract game items. Profits are gross operating profits from completed transactions, not a full P&L including property purchase or upgrades.
- `motor-business-ui.js`: existing game panel layout, stock list, color selection, import, prices, orders, payouts, transfer, achievements, actual last seven transaction records. Mutations require matching local NPC role. CityOS pages are read-only/GPS. The old personal purchase, customization, and repair paths remain accessible. Supplier arrival messages use existing local phone storage.
- `motor-interior.js`: 10 distinct staff names across three locations (supplier and some staff shared). Anh Tuấn serves motorcycle handover; existing separate customshop remains intact. Bounded customer visual, fixed central aisle with player proximity guard, simple arm/leg motion, 5 visual accent themes, workshop service vehicle proxy. Two display positions reflect actual commercial stock after purchase, use existing procedural bike/supercar builders, low-poly proxy for generic cars. No new GLB files or photorealistic interiors; no skeletal animation. The interior shell and physical display slot count remain fixed. Shared staff geometry/material are reused; temporary owned display resources disposed on exit. No claim of all render-loop allocations being eliminated in the inherited game.
- Supplier delivery uses a 30-second active-play timer, not a truck driving a route. One active customer/order per facility; customer state advances only when the player is inside the relevant facility and game is running. No income is generated offline. NPCs have a fixed path and local player avoidance, not general crowd pathfinding. Workshop service is a timed fictional task; no physical mechanics simulation. Commercial color selection is currently the first nine existing colors.
- Cloud-save integration uses existing profile serialization; local migration and roundtrip verified. No new Supabase migration or production credential changes. Real OAuth/cloud sync and concurrent-device conflict behavior unverified; commercial economy is not server-authoritative or shared among players.

## Actual verification
- Final release Node regression: **138/138 passed** (123 existing, with version check updated, and 15 new tests). Tests cover ownership/transfer, isolated stock, budgets, fees, single receipt/sale/withdrawal, service timing, migration, levels, awards, NPC interaction points, 2000 update cycles per facility, resource disposal, phone guard, actual chart history, iconic vehicle reference prices and no remote customers/income.
- All root JS files syntax checked with Node v22.16.0.
- Node HTTP multiplayer: 8 distinct sessions, ninth rejected, 7 peer poses, no token/cash exposure in peer responses, leave/rejoin. This tests the local server, not eight graphical clients or production Supabase endpoint.
- Vercel static build succeeds; `dist/version.json` is V21.7; mandatory service-worker files and 192px Apple touch icon checked. Existing build excludes unverified premium-bugatti asset.
- Chromium mobile viewport attempt blocked by `ERR_BLOCKED_BY_ADMINISTRATOR` before startup. No visual E2E, Safari iPhone installation, WebGL FPS, RAM/GPU measurements, or live Google Cloud Save test. Resource reuse/disposal tests do not establish leak-free operation on iOS.
- GitHub connector confirms push permission; remote latest snapshot remains v21.4. Git CLI fails DNS (`Could not resolve host: github.com`); no direct local ZIP transfer via connector available. Vercel project `gamemo97882` found. No branch/commit/push/preview created; main and production untouched. Do not use an older preview as proof of V21.7 deployment.

## Local run and deployment
Source ZIP is a complete latest snapshot plus existing root build/server scripts and HTTP test. To run standalone, extract into a new folder, use Node >=20 and run:

```sh
node releases/v21.7/tests/regression.mjs
node tests/online-motor-217.mjs
npm run build:vercel
npm start
```

For Vercel preview, extract Source.zip to a temporary folder. From the existing Gamemoi09 repository with a clean working tree, copy the `releases/v21.7` directory and `tests/online-motor-217.mjs` into the repository. Keep all previous snapshots and root deployment config. Run:

```sh
git switch -c feat/v21-7-motor-business
node releases/v21.7/tests/regression.mjs
npm run build:vercel
git add releases/v21.7 tests/online-motor-217.mjs
git commit -m 'feat: V21.7 motor business ownership'
git push -u origin feat/v21-7-motor-business
```

Vercel linked Git integration should build a Preview. Verify actual URL `/version.json` is V21.7; test purchase/transfer, supplier receipt, stock display, NPC order flow, separate personal garage, PWA icon and Google account save on Safari. Merge only after QA. The source snapshot includes all earlier functionality through V21.6, but earlier separate release snapshots v21.5/v21.5.1/v21.6 must still be uploaded separately if their historical directories are desired on GitHub.
