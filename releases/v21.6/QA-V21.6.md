# Tuyên Quang City V21.6 — DEV & QA
Base: Tuyen-Quang-City-V21.5.1-Source.zip. Release snapshot `releases/v21.6/`. No additional npm dependency; existing schema 3 and Supabase config unchanged.

## Implementation
- `food-recipes.js`: 15 restaurant dishes, 15 cafe drinks, fictional ingredient quantities, prices and preparation time.
- `food-business.js`: ownership (restaurant resale only), delivery, inventory, shifts, order state machine, quality-based sale, costs, settlement, levels, 8 one-time awards. No background or offline revenue. Restaurant purchase 18000; cafe 8000; new cafes use this system. Legacy cafe owners retain the original ledger, stock, active shift, cash and ownership; they can use the old outdoor counter and receive the new cafe entitlement once. No double-counting legacy funds.
- `food-service-ai.js`, `food-interior.js`: bounded NPC pool, staff roles (8 distinct named characters; cashier and server at cafe share Chị Ngọc, delivery NPC shared), local pathfinding, walking and simple arm animation; 5 visual themes. Interior is procedural geometry within existing floor plan, not photorealistic or skeletal animation. Logical service capacity grows from 4 to 12; physical base layout has 4 tables. Customers approach aisle positions; no full chair seating or independent per-table physical carrying animation.
- `food-delivery.js`: fixed routes with local collision and traffic signal guard, truck visualization, arrival notice and disposal after receipt. No global dynamic rerouting or verified live city traffic behavior. `food-business-ui.js`: interaction panels, ingredient ratio selection, order lifecycle, real 7-shift revenue/profit graph. Player selects table/order at service NPC, not free-form cooking simulation. 5-minute ca runs only while inside and game running; panels pause it. Phone is read-only/GPS for transactions. Legacy cafe purchase at old counter now routes to new cafe (old ownership/ledger still usable).
- `game.js`, `city-life.js`, `retail.js`, `phone.js`, PWA files wired; no change to Node backend or production credentials. Data resides at profile.life.food. Local transaction guards do not imply server-authoritative shared restaurant economy or conflict-free concurrent devices.

## Actual tests
- Baseline: 112/112 passed before changes. Final: 123/123 Node tests, 11 new cases, old build-ID test updated to expected release. Includes 30 recipes, purchase/transfer/reward idempotence, legacy cafe migration, local save roundtrip, invalid orders, duplicate receipt/payment, inventory and quality, levels, collision paths, pooled objects over 2000 iterations per facility, Three.js truck disposal, real chart arithmetic.
- All root JS modules syntax checked with Node v22.16.0.
- Real Node HTTP backend: eight distinct sessions, ninth rejected, seven peer poses, no token/cash exposure, leave/rejoin. This is a backend test, not eight browser clients or production multiplayer.
- Local Vercel build success: dist/version.json V21.6, precache paths and Apple touch icon 192px. Existing build excludes unverified premium-bugatti asset.
- Chromium attempted on localhost at mobile viewport; blocked by ERR_BLOCKED_BY_ADMINISTRATOR before boot. No visual or end-to-end browser verification. Safari/PWA install and real Google OAuth/Supabase sync not verified. RAM/GPU/FPS on iPhone not measured; pool/dispose checks are not a device benchmark.
- GitHub connector confirms push permission, remote main latest v21.4. Git CLI fails DNS (Could not resolve host: github.com). Connector does not provide direct transfer of local snapshot archive. No commit, push or Vercel deployment created. Vercel linked project gamemo97882 verified. Do not overwrite current production until browser and cloud-save QA.

## Build and deploy instructions
Extract Source.zip at root of existing Gamemoi09 repository (new snapshot directory; no overwrite of earlier releases). The root build script and server remain the existing repository versions. Backup player data first. Run:

```sh
node releases/v21.6/tests/regression.mjs
node tests/online-food-216.mjs
npm run build:vercel
```

Web-Build.zip contains static dist content; serve over HTTPS or localhost (not file://). For preview use a new branch, not main:

```sh
git switch -c release/v21.6
git add releases/v21.6 tests/online-food-216.mjs
git commit -m "Release V21.6 restaurant and cafe ownership"
git push -u origin release/v21.6
```

In Vercel preview verify /version.json, Safari iPhone, PWA home screen icon and same account save across Safari/PWA. Test both new cafe ownership and old cafe ledger. Merge only after these checks; preserve previous releases and configured Supabase settings. Economy is local fictional game currency, not real funds.
