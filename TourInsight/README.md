<div align="center">

<img src="TourInsight_Images/icoin/icon.png" width="150" alt="TourInsight logo"/>

# TourInsight

<p align="center"><a href="https://akashbasina02-cloud.github.io/TourInsight/"><img src="../readme-overview.svg" width="100%" alt="TOURINSIGHT: 25 Tests passed; 02 Build editions; 20 Local trips max"/></a></p>


[![Launch: GitHub Pages](https://img.shields.io/badge/Launch-GitHub%20Pages-16A085?style=for-the-badge)](https://akashbasina02-cloud.github.io/TourInsight/) [![Source: Full stack](https://img.shields.io/badge/Source-Full%20stack-7C3AED?style=for-the-badge)](src) [![CI: Deployment history](https://img.shields.io/badge/CI-Deployment%20history-DB2777?style=for-the-badge)](https://github.com/akashbasina02-cloud/TourInsight/actions/workflows/pages-demo.yml)


### Smart, Safe & Personalized Travel Companion

**Plan smart · Travel informed · Explore more**

[![React](https://img.shields.io/badge/React-Frontend-149ECA?style=for-the-badge&logo=react&logoColor=white)](src)
[![Node.js](https://img.shields.io/badge/Node.js-Express%20API-339933?style=for-the-badge&logo=node.js&logoColor=white)](backend)
[![MapLibre](https://img.shields.io/badge/MapLibre-Interactive%20Maps-7C3AED?style=for-the-badge)](src/components/TripMap.jsx)
[![Tests](https://img.shields.io/badge/Verification-20%20Tests%20Passed-16A085?style=for-the-badge)](VERIFICATION.md)

[Launch browser demo](https://akashbasina02-cloud.github.io/TourInsight/) · [Overview](#overview) · [Screens](#application-preview) · [Architecture](#architecture) · [Run locally](#run-locally) · [Verification](#verification)

</div>

![TourInsight home screen](TourInsight_Images/screenshots/home.png)

## Overview

TourInsight is a full-stack travel-planning prototype developed as part of a Smart India Hackathon project. It brings destination discovery, personalized itinerary planning, estimated budgets, maps, weather, nearby essentials, guide discovery, safety guidance and offline trip information into one coordinated workflow.

**Project context:** Travel & Tourism · Software · Problem statement SIH26204.

| Capability | What the application does |
|---|---|
| Explore | Select countries and destinations on an interactive world map |
| Plan | Build a deterministic day-wise itinerary from dates, travellers, interests and preferences |
| Budget | Estimate costs in INR, compare three fixed-tier scenarios and suggest the highest estimated comfort tier within a target |
| Navigate | Plot numbered stops with MapLibre and OSRM route geometry; advisory day-wise straight-line route comparison |
| Prepare | Fetch weather snapshots, nearby essentials and helpful travel information |
| Assist | Optional Gemini assistant with deterministic fallback and confirmation before trip modifications |
| Travel offline | Export a standalone HTML trip pack with saved information and a rule-based assistant |
| Manage | Save trips privately, handle account flows, review guides and export calendar events |

Estimates and safety indicators are planning aids, not live bookings or certified safety assessments.

## GitHub Pages edition

| Capability | Browser demo | Full-stack local app |
|---|---|---|
| Itinerary, editing & budget | Browser-local | Yes |
| Saved trips | 20 local records | Authenticated development store |
| World explorer | Local MapLibre geographic boundaries + SVG fallback and real photographs | MapLibre / external map providers |
| Route view | Approximate map route when data is available; stop-order fallback | MapLibre / routing provider |
| Assistant | Rule-based, no network | Rule-based or optional Gemini |
| Weather | Optional public forecast snapshot | Optional forecast |
| Account | Guest storage only, no login | Optional account flows |

**Restored edition live verification (1 Jan 2027):** clicked Brazil and India on the world map, loaded the actual Hyderabad photo, populated the planner, generated a 3-day itinerary, inspected budget, reordered a stop, downloaded the offline HTML pack and found the saved trip after reloading. [Deployment history](https://github.com/akashbasina02-cloud/TourInsight/actions/workflows/pages-demo.yml).

The [browser-only portfolio demo](https://akashbasina02-cloud.github.io/TourInsight/) now runs the original Home, TripResult and Dashboard components, preserving the travel photo, original typography, day-by-day itinerary, interactive explorer and trip-result tab layouts. A browser-local entity client replaces Express calls; it saves up to 20 trips, edits/reorders stops, recalculates budgets and downloads standalone HTML or approximate calendar plans. Earlier saved local demo trips migrate.

The world explorer uses 177 bundled [Natural Earth](https://www.naturalearthdata.com/) country polygons with a clickable SVG fallback when WebGL is unavailable. Ten genuine destination photos are bundled for India's eight default destination cards, Tokyo and Paris. See [photo credits](public/images/photos.json). Additional Commons photo results are shown only with reusable licence metadata; representative or unavailable photos are labelled. Geo queries, weather, nearby data and route services may be unavailable or outdated and are best-effort. This is a guest edition, not a real account, booking, safety rating or emergency dispatch service. Enter public destinations only.

To build it locally from this application folder:

```bash
npm ci
npm run build -- --mode pages
npm run preview -- --mode pages
```

Open the generated project path `/TourInsight/`. The [Pages workflow](../.github/workflows/pages-demo.yml) deploys only the static build output; backend source, secrets, dependencies and tests are not published in the artifact. Production/full-stack build commands below remain unchanged.

## Budget and route decision support

Open the **Budget** tab in a generated trip: the scenario lab computes three comfort tiers from the same deterministic rates while holding days, travellers, stops, guide preference and transport constant. With a budget target, it identifies the highest estimated tier that fits, or reports that none fits. If intercity transport is unknown, a positive balance is explicitly provisional. The original plan remains unchanged.

On **Map**, choose a single day, wait for coordinates, and inspect **Route comparison**. At least three complete, finite coordinate pairs are required; unknown stops are never silently excluded. Open-path optimization fixes the first stop and minimizes summed Haversine edge distance, with exhaustive branch-and-bound search for up to nine stops and a deterministic nearest-neighbour candidate beyond that. The existing order remains the baseline, so the suggestion never claims a longer geometric route is an improvement. Advice is read-only: roads, timetables, opening hours and reservation constraints are not modeled.

Five tests cover fixed assumptions, budget selection and missing transport, exact route results, rejection of partial data, and deterministic large-day heuristics. See [planOptions.js](src/lib/planOptions.js) and [plan-options.test.js](tests/plan-options.test.js). The features are available in both build editions and use no new external service.

## Application preview

The following images are recorded project screenshots kept in [TourInsight_Images](TourInsight_Images/screenshots).

| Discover | Personalize |
|:---:|:---:|
| ![World explorer](TourInsight_Images/screenshots/world-explorer.png) | ![Planner](TourInsight_Images/screenshots/planner.png) |
| **Interactive world explorer** | **Personalized trip planner** |

| Organize | Navigate |
|:---:|:---:|
| ![Itinerary](TourInsight_Images/screenshots/itinerary-overview.png) | ![Trip route](TourInsight_Images/screenshots/map.png) |
| **Day-wise itinerary** | **Interactive route map** |

| Budget | Stay informed |
|:---:|:---:|
| ![Budget](TourInsight_Images/screenshots/budget.png) | ![Safety](TourInsight_Images/screenshots/safety.png) |
| **Estimated travel expenses** | **Safety guidance** |

<details>
<summary>More screenshots: nearby essentials, assistant, offline pack and itinerary details</summary>

| Nearby services | Contextual assistant |
|:---:|:---:|
| ![Nearby essentials](TourInsight_Images/screenshots/nearby.png) | ![Assistant](TourInsight_Images/screenshots/ai-assistant.png) |

| Offline pack preparation | Standalone downloaded pack |
|:---:|:---:|
| ![Offline ready](TourInsight_Images/screenshots/offline-trip-ready.png) | ![Offline pack](TourInsight_Images/screenshots/offline-pack.png) |

| Itinerary detail | Stop close-up |
|:---:|:---:|
| ![Itinerary details](TourInsight_Images/screenshots/itinerary-details.png) | ![Itinerary close-up](TourInsight_Images/screenshots/itinerary-closeup.png) |

</details>

## Architecture

```mermaid
flowchart TD
    A[React / Vite interface] --> B[Planner and trip engine]
    A --> C[Express API]
    B --> D[Itinerary, budget and calendar]
    C --> E[Auth and entity services]
    E --> F[Local JSON development store]
    C --> G[Optional Gemini assistant]
    B --> H[Map, geocoding and weather providers]
    A --> I[Offline trip pack]
    D --> I
    H --> I
```

| Layer | Technology / responsibility |
|---|---|
| UI | React, React Router, Tailwind CSS, Vite, TanStack Query |
| Map | MapLibre, OpenFreeMap, OSRM and OpenStreetMap |
| Trip engine | Itinerary, transport and budget estimates, geocoding, weather and calendar export |
| Server | Express, JSON API, token-based authentication and ownership checks |
| Storage | Local JSON development store; serialized read-modify-write and atomic replacement |
| Assistant | Optional Gemini, deterministic fallback and user-confirmed itinerary changes |
| Offline | Browser snapshots and downloadable standalone HTML; no live offline map tiles |

### Source map

| Path | Purpose |
|---|---|
| [src/pages](src/pages) | Home, trip results, account pages, dashboard |
| [src/components/planner](src/components/planner) | Travel preference form |
| [src/components/trip](src/components/trip) | Itinerary, budget, safety, nearby services and guide views |
| [src/lib/tripEngine.js](src/lib/tripEngine.js) | Itinerary generation, estimates, weather and calendar logic |
| [src/lib/planOptions.js](src/lib/planOptions.js) | Deterministic budget scenario comparison and geometric route optimization |
| [src/lib/offlinePack.js](src/lib/offlinePack.js) | Offline bundles, SVG route snapshot and HTML export |
| [src/api/appClient.js](src/api/appClient.js) | Frontend client for API requests |
| [backend/server.js](backend/server.js) | API routes and static production build |
| [backend/lib](backend/lib) | Authentication, entity permissions, persistence and mail |
| [backend/functions](backend/functions) | Contextual assistant and destination images |
| [backend/schemas](backend/schemas) | Ten entity schemas, including trips, stops, guides and users |
| [tests](tests) | Authentication, ownership and HTTP persistence integration tests |
| [TourInsight_Images](TourInsight_Images) | Original logo and thirteen screenshots |

### API overview

| Route | Purpose |
|---|---|
| `GET /api/health` | Service health |
| `POST /api/auth/register` · `/verify-otp` · `/login` | Account creation, verification and sign-in |
| `GET /api/auth/me` | Authenticated account |
| `POST /api/auth/logout` | End session |
| `/api/entities/:entity` | Entity read/write operations governed by ownership and role |
| `POST /api/functions/chatAssistant` | Trip-context assistance |
| `POST /api/functions/destinationImageLookup` | Destination image lookup |

## Run locally

The runnable app is inside this **TourInsight** directory. Install Node.js 20+ and npm.

From the repository root:

```bash
cd TourInsight
cp .env.example .env
npm ci
npm run dev
```

Windows PowerShell users can use `Copy-Item .env.example .env` instead. Before starting, replace the placeholder in `.env` with a unique `JWT_SECRET` of at least 32 characters.

- Frontend: <http://localhost:5173>
- Express API: <http://localhost:8787>
- Check service: <http://localhost:8787/api/health>

The Vite development proxy sends `/api` requests to Express. No paid API key is required to start the prototype.

### Configuration

Use [the example environment file](.env.example); never commit your real `.env`.

| Configuration | Behavior |
|---|---|
| `JWT_SECRET` | Required unique session secret; production rejects default/placeholder |
| SMTP settings | Optional; development OTP/reset messages appear in the backend terminal without SMTP |
| Google OAuth | Optional; supply client ID, secret and matching callback URL |
| Gemini key and model | Optional; without a key the assistant uses rule-based answers |
| `DATA_FILE` | Optional local JSON database path; defaults to `backend/data/database.json` |

Production build:

```bash
npm run build
npm start
```

Express serves the Vite build when `dist/` exists. Before public deployment, set production mode, enable HTTPS, configure durable storage, review provider terms and implement production-grade abuse protections.

## Verification

[![Build](https://img.shields.io/badge/Vite%20Build-Passed-16A085?style=for-the-badge)](VERIFICATION.md)
[![Lint](https://img.shields.io/badge/Strict%20Lint-Passed-1594BD?style=for-the-badge)](VERIFICATION.md)
[![Test](https://img.shields.io/badge/Regression%20Tests-20%20Passed-DB2777?style=for-the-badge)](tests)

```bash
npm run lint
npm test
npm run build
```

Verified locally on 1 January 2027:

- Dependency installation and production build: passed, 1,692 modules transformed (full-stack build).
- Strict lint: passed.
- Twenty tests: passed (six focused unit tests, five HTTP API integration tests, four Pages planning tests, three guest-store tests and two date/reordering regressions). Coverage includes record ownership, OTP format, return URLs, secret protection, concurrent writes, batch rollback, malformed request JSON and corrupt-store preservation.
- HTTP smoke checks: Express served the built UI and health endpoint successfully.

See [VERIFICATION.md](VERIFICATION.md) for what was and was not tested. The large bundle warning remains an optimization opportunity. Full external-provider and full-stack browser end-to-end flows are not independently verified; the restored browser edition passed the live interaction checks above.

## Scope and future direction

The local JSON store is deliberately a single-process development prototype. Mutations run in sequence and atomically replace the file only after a successful transaction. Invalid existing storage produces a controlled error, not an empty database. This is not a multi-process transactional database or a substitute for backups. No live booking, payment processing, emergency dispatch, blockchain-based ticket verification or certified safety service is implemented. Offline weather and route information are saved snapshots; live services require connectivity. A future version could add a durable database, secure production deployment, booking integrations, multilingual support, and more advanced offline routing.

---

**TourInsight · Smart India Hackathon travel and tourism prototype** · [Repository overview](../README.md) · [Basina Akash's portfolio](https://github.com/akashbasina02-cloud)
