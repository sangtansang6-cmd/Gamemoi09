# Tuyên Quang City V21.8 — NPC Employee Management

## Base and implementation
- Extracted exact V21.7 Source ZIP and upgraded latest snapshot to `releases/v21.8/`. No new runtime/npm dependencies; schema remains 3. Existing Supabase configuration and multiplayer server remain unchanged.
- `employee-system.js`: six eligible owned facilities, 12 roles, 24 initial candidates, up to 60 deterministic unique candidates unlocked as staffing grows (needed for the 30-employee achievement). Five ranks, XP, fixed training cost 100 and bonus 25, schedule including overnight shifts, transfers between compatible owned businesses when not working, termination, eight one-time achievements. Salary is paid from the player wallet in cumulative rounded amounts per 300 active work seconds; no wall clock or offline payments. Total wages/bonuses and training costs are tracked separately per site. History bounded to 60 records. Sale of a business with staff is blocked in the existing sale functions. Player must terminate/transfer first. Skills are displayed; speed and rank affect action cooldown; reliability is informational for now.
- `employee-automation.js`: centralized one-second customer/shift clock for local and remotely staffed businesses, existing delivery clocks separate. Staff must be paid, scheduled and assigned to an open owned business. Existing transaction APIs used for stock/shelves, checkout, cooking, serving/payment, vehicle orders, service and deliveries. Staff do not independently buy stock or withdraw money. Existing manual/legacy auto functions retained; no offline income. No automatic reopening of shifts. Store owner must open the shift and arrange stock manually. Manager can perform cashier or motor sales/service actions; no general task delegation planner yet. Employee costs are in the personnel ledger and not yet consolidated into older business dashboards (planned for V21.9).
- `employee-ui.js`: on-site job-center entry (existing service NPC, panel titled Chị Thu), paginated candidates/staff, hiring, schedule presets, transfers, training, bonus, confirmation for termination, salary summaries and awards. CityOS read-only personnel summary and GPS; notifications via existing jobs contact. Uses existing responsive panel style rather than a separate full graphical dashboard.
- `employee-npc.js`: pool of 12 simple procedural actors, quality caps 3/5/8/12, available positions checked against current room layout on first entry; only paid active staff visible locally, stationary arm motion and player-distance visibility guard. No skeletal animation, role-specific detailed uniforms, moving pathfinding, or fully modeled recruitment office. Shared geometry/material from world; bounded pool is hidden/reused when leaving rooms rather than reallocated. Existing game still contains allocations in its render loop. No proof of real GPU leak-free behavior.
- Employee data stored in `profile.life.employees`, migrated from older saves with empty staff. Existing cloud serialization preserved. No production credentials changed. Local save every 5 seconds for employee progression plus inherited periodic saves and page-hide persistence. An abrupt crash can lose up to a short unsaved interval. Existing Cloud Save conflict handling is unchanged; economy remains client-side and personal, not server-authoritative.

## Verification actually performed
- Node v22.16.0: 150/150 regression tests passed (138 old, version assertion updated, plus 12 new tests). New cases: applicants/role validity/duplicates, old schema preservation, exact cumulative payroll across reload, insufficient funds, overnight/closed schedules, training/bonus and one-time claim, transfers and sale guard, six remote businesses generating transactions without touching personal vehicles, shared clock and delivery not advanced twice, malformed contracts, read-only phone/proximity, stable NPC pool over 2000 updates. All root JS passed `node --check`.
- HTTP test using existing `tests/online-motor-217.mjs`: local Node server accepted 8 distinct sessions, rejected ninth, returned 7 peers without cash/token exposure, leave and rejoin passed. Does not test eight graphical clients or live Supabase endpoint.
- Static Vercel build passed; `dist/version.json` V21.8, mandatory precache assets present, 192x192 Apple touch icon verified. Inherited build excludes unverified Bugatti asset. Node test and build logs included in source archive under qa/.
- Chromium local/intercepted assets attempt blocked before page startup by `ERR_BLOCKED_BY_ADMINISTRATOR`. No visual E2E, Safari iPhone PWA install, WebGL FPS/RAM measurements, real OAuth/cloud or concurrent-device save test. Do not interpret passing unit tests as all features verified in browser.
- GitHub connector confirms push permission for `sangtansang6-cmd/Gamemoi09`; latest remote snapshot still v21.4. Git CLI returns `Could not resolve host: github.com`; no local ZIP upload bridge to connector. Vercel project `gamemo97882` exists. No branch, commit, push or Preview created; main/production unchanged.

## Local run and preview
Extract Source.zip into an empty directory. Node >=20, then:

```sh
node releases/v21.8/tests/regression.mjs
node tests/online-motor-217.mjs
npm run build:vercel
npm start
```

For deployment, copy `releases/v21.8` from Source.zip into the existing Gamemoi09 working tree without deleting earlier snapshots; copy `tests/online-motor-217.mjs` if absent. Use a clean repository and a new branch:

```sh
git switch -c feat/v21-8-employee-management
node releases/v21.8/tests/regression.mjs
npm run build:vercel
git add releases/v21.8 tests/online-motor-217.mjs
git commit -m 'feat: V21.8 NPC employee management'
git push -u origin feat/v21-8-employee-management
```

Linked Vercel should create a Preview. Confirm `/version.json` reports V21.8 and verify real Safari recruitment, automation, save/reload, OAuth and offline PWA. Do not merge into main until QA. V21.8 includes prior features through V21.7; separate historical snapshots V21.5–V21.7 remain absent from the remote and can be uploaded individually from earlier archives if desired. Web build ZIP is static output; the source ZIP is preferred for deployment because it includes Vercel routing and server source.
