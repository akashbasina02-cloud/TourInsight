# Verification notes

## Verified 1 January 2027 (local development environment)

- `npm install --no-audit --no-fund`: completed successfully using the public npm registry.
- `npm run lint`: passed after correcting JSX lint rules and actual unused/dependency warnings.
- `npm run build`: passed; Vite transformed 1,687 modules. The large bundle warning remains an optimization opportunity.
- `npm test`: **15 tests passed**: six unit tests covering server-owned record metadata, access decisions, query helpers, OTP format, safe return URLs and rejection of the default production secret, plus five integration tests exercising actual Express HTTP routes with isolated temporary fixture data, and four browser-demo model tests.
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
- The standard production build still passed (1,688 modules); the existing large-chunk warning remains.
- Four additional tests: deterministic plan and transport estimation, stop ordering/add/remove, isolated browser storage behavior, and local assistant / HTML export escaping. These tests run without external service calls.
- The static demo has no backend, real authentication, live maps/geographic routing, weather or emergency service. The original application still includes its optional external providers.

GitHub Actions deployment and rendered public-page interactions are separate from local build verification; the local environment's Chromium executable is unavailable.
