# Verification notes

## Verified 1 January 2027 (local development environment)

- `npm install --no-audit --no-fund`: completed successfully using the public npm registry.
- `npm run lint`: passed after correcting JSX lint rules and actual unused/dependency warnings.
- `npm run build`: passed; Vite transformed 1,692 modules. The large bundle warning remains an optimization opportunity.
- `npm test`: **20 tests passed**: six unit tests covering server-owned record metadata, access decisions, query helpers, OTP format, safe return URLs and rejection of the default production secret, plus five integration tests exercising actual Express HTTP routes with isolated temporary fixture data, four browser-demo model tests, three local guest-store tests and two date/reordering regressions.
- Built app smoke test: HTTP 200 for `/api/health` (expected JSON payload) and the root application page served by Express.

## HTTP integration evidence

| Case | Observed result |
|---|---|
| Parallel authenticated trip creates | 15 successful unique records, all 15 persisted and returned |
| Cross-user private trip access | Unauthorized listing/read/patch/delete blocked; anonymous create rejected |
| Rejected bulk update | First edit rolled back when a subsequent ID was missing; later update succeeds |
| Corrupted stored JSON or collection | HTTP 500, original bytes unchanged; health still responds; valid replacement restores writes |
| Invalid request body JSON | HTTP 400; no records created |

The API tests use two synthetic verified account fixtures and obtain actual bearer tokens through the login endpoint. All storage writes are isolated in a temporary directory removed after the suite. No email or external provider calls occur.

The local JSON database serializes entire mutations within one server process and uses atomic file replacement. This reduces lost updates and prevents silent overwrites of corrupt data, but does not provide multi-worker concurrency, crash-durable transactions or a production database. Back up and investigate malformed data before restoring it.

These tests do not establish full browser interaction, provider availability, production security or every authentication flow. OAuth, SMTP, Gemini, geocoding, maps and weather integrations were not exercised against external providers. Do not use default secrets or real user data on a public deployment; a production deployment also needs persistent storage and abuse protections.


## GitHub Pages edition validation

- `npm run build -- --mode pages`: passed, 1,598 modules transformed; output references `/TourInsight/`-prefixed assets, icon and manifest.
- Static HTTP smoke: the project subpath and all referenced assets (HTML, JavaScript, CSS, icon and manifest) returned HTTP 200. The demo chunk contains no entity API route.
- The standard production build still passed (1,692 modules); the existing large-chunk warning remains.
- Four additional tests: deterministic plan and transport estimation, stop ordering/add/remove, isolated browser storage behavior, and local assistant / HTML export escaping. These tests run without external service calls.
- The earlier simplified demo had no geographic maps or weather. The restored Pages edition uses the original Home, TripResult and Dashboard interfaces with guest-local storage and optional public providers. It adds bundled 177 Natural Earth polygons and ten genuine attributed destination images. No real authentication, booking, verified guides, payment or emergency service is provided.

GitHub Actions deployment and rendered public-page interactions are separate from local build verification; the local environment's Chromium executable is unavailable.

Latest local tests: guest-store persistence with 120 stops and recalculated budget, atomic rollback under storage failure, and migration from prior local demo storage all passed. The previous deployment run is historical; recheck rendered world map, pictures and generate/edit/budget flow after the restored UI deploys.


## Restored live edition and calendar fixes

The live GitHub Pages browser loaded the original hero, geographic world map, credited Hyderabad photograph, and filled the planner from the destination card. It generated an itinerary, displayed budget, reordered a stop, exported offline HTML and retained the modified trip on reload. A subsequent regression fix preserves date-only calendar values in positive UTC offsets and maintains chronological slot times on reordering. Both regressions were covered by automated tests. [Deployment history](https://github.com/akashbasina02-cloud/TourInsight/actions/workflows/pages-demo.yml).

## Planning intelligence upgrade · 2 January 2027

- Fresh checkout: `npm ci` completed; strict lint passed.
- `npm test`: 25 passed, including five added deterministic checks for scenario budgets, advisory route comparison and incomplete-coordinate refusal.
- Production and Pages builds passed. Existing large bundle warning remains.
- The route optimizer is not a navigation, time-window optimization or booking service. Budget comparisons use fixed bundled assumptions, not real fares or accommodation offers.
- The new code does not introduce additional provider calls or alter stored itinerary data.
