# TourInsight

<p align="center"><a href="https://akashbasina02-cloud.github.io/TourInsight/"><img src="readme-overview.svg" width="100%" alt="TOURINSIGHT: 25 Tests passed; 02 Build editions; 20 Local trips max"/></a></p>

[![Try: Live demo](https://img.shields.io/badge/Try-Live%20demo-16A085?style=for-the-badge)](https://akashbasina02-cloud.github.io/TourInsight/) [![Inspect: Open application](https://img.shields.io/badge/Inspect-Open%20application-7C3AED?style=for-the-badge)](TourInsight/README.md) [![CI: Verified run](https://img.shields.io/badge/CI-Verified%20run-DB2777?style=for-the-badge)](https://github.com/akashbasina02-cloud/TourInsight/actions/workflows/pages-demo.yml)


> **Start here.** The complete runnable app, source code and technical README are inside the [TourInsight application folder](TourInsight/README.md). You can review the overview below without opening another folder.

**Smart, Safe & Personalized Travel Companion**

[![Launch GitHub Pages demo](https://img.shields.io/badge/Launch-GitHub%20Pages-16A085?style=for-the-badge&logo=githubpages&logoColor=white)](https://akashbasina02-cloud.github.io/TourInsight/)

> The GitHub Pages edition now uses the original TourInsight home, planner, destination explorer, trip result tabs and dashboard. It includes 177 bundled geographic country shapes, real locally hosted destination photographs, editable itinerary, budget, approximate route maps and browser-local trips. Public weather, geocoding, map tiles, route and nearby-data services are best-effort. It requires no sign-in or server. Real account services, payments, guide verification and emergency dispatch are not included. The full-stack application remains in the nested source folder. · Smart India Hackathon project (Travel & Tourism)

[![React](https://img.shields.io/badge/Frontend-React-149ECA?style=for-the-badge&logo=react&logoColor=white)](TourInsight/src) [![Node](https://img.shields.io/badge/API-Node.js%20%2F%20Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](TourInsight/backend) [![Maps](https://img.shields.io/badge/Maps-MapLibre-3B82F6?style=for-the-badge)](TourInsight/src/components) [![Docs](https://img.shields.io/badge/Open-Application%20README-7C3AED?style=for-the-badge)](TourInsight/README.md) [![Verification](https://img.shields.io/badge/Build%20%2B%20Tests-Verified-16A085?style=for-the-badge)](TourInsight/VERIFICATION.md)

A full-stack prototype bringing destination discovery, itinerary and budget planning, interactive maps, nearby essentials, weather, guides, safety guidance and offline trip information into one workflow.

> **Two editions:** [Try the live browser edition](https://akashbasina02-cloud.github.io/TourInsight/) for a no-account experience, or [read the complete full-stack application guide](TourInsight/README.md) for architecture, API, configuration and source.

![Itinerary planning](TourInsight/TourInsight_Images/screenshots/itinerary-overview.png)

## Project highlights

| Module | Implementation |
|---|---|
| Plan | Personalized deterministic day-wise itinerary, estimated INR budget, three-tier budget scenario comparison and editable stops |
| Explore | MapLibre, OpenFreeMap, OSRM route geometry, country explorer and advisory day-wise route comparison |
| Travel support | Open-Meteo forecast snapshots, OpenStreetMap nearby services and geocoding |
| Assistant | Optional Gemini integration with rule-based fallback; explicit confirmation before itinerary changes |
| Offline | Downloadable standalone HTML pack with saved itinerary, budget, map snapshot and emergency information |
| Accounts | Email/password, OTP verification, password reset, optional Google sign-in, JSON persistence with serialized atomic mutations |

## Planning intelligence upgrade · January 2027

- **Budget scenario lab:** open a generated trip and select **Budget**. Compare Budget, Standard and Premium rates while preserving the same itinerary, travellers, dates, intercity transport and guide preference. If a target was entered, the highest estimated comfort tier within that target is suggested. Unestimated intercity transport is explicitly flagged; no fares, bookings or affordability guarantees.
- **Route comparison:** open **Map** and select a particular day with at least three valid geocoded stops. Compare the existing order against a shorter straight-line open route with the first stop fixed. The bounded exact search covers up to nine stops; larger days use a deterministic nearest-neighbour heuristic and retain the original order if it is shorter. The recommendation never edits the itinerary and is not road navigation, an opening-hours check or a guarantee of travel time.

Both features use the same code in guest and full-stack builds. See [algorithm tests](TourInsight/tests/plan-options.test.js) and [verification notes](TourInsight/VERIFICATION.md).

## Run locally

Node.js 20+ recommended. Clone the repository, open the nested app, prepare local environment and run:

```bash
git clone https://github.com/akashbasina02-cloud/TourInsight.git
cd TourInsight/TourInsight
cp .env.example .env
# Set a unique JWT_SECRET in .env
npm ci
npm run dev
```

On Windows PowerShell use `Copy-Item .env.example .env` instead of `cp`. Frontend: http://localhost:5173; API: http://localhost:8787. Without optional SMTP credentials, local OTP/reset messages appear in the backend terminal. Without Gemini, the assistant uses deterministic rules. Never commit `.env`.

```bash
npm run build
npm start
npm test
npm run lint
```

The Express API serves the Vite build if `dist/` exists. Production requires durable storage, HTTPS, reviewed authentication, provider policies and stronger abuse protections. See [verification notes](TourInsight/VERIFICATION.md). Verified 2 January 2027: production build, Pages build, strict lint and **25 tests** passed, including five HTTP API integration tests, four Pages planning tests, three guest-store tests two date/reordering regressions and five budget/route comparison tests. The suite proves 15 concurrent authenticated trip creations persist, private trip ownership is enforced, a rejected bulk operation rolls back, corrupt storage is preserved, and malformed JSON returns a client error. Local HTTP smoke checks passed for the built application and API health route. External providers and complete full-stack browser flows remain unverified. The restored live Pages edition was tested: country polygons selected on the world map, a real Hyderabad photo loaded, the selected place populated the planner, a three-day itinerary was generated, budget displayed, stop reordering persisted after reload, and the offline HTML pack downloaded. [Pages deployment history](https://github.com/akashbasina02-cloud/TourInsight/actions/workflows/pages-demo.yml).

## Visual assets and geography

- Original travel hero photo from the project’s [preserved Unsplash source](https://images.unsplash.com/photo-1488646953014-85cb44e25828), used under the [Unsplash licence](https://unsplash.com/license).
- Ten bundled real destination photographs from Wikimedia Commons, public domain or CC0, resized for web display. See [source and licence manifest](TourInsight/public/images/photos.json); location-specific source links are shown in the UI. When a verified picture is unavailable, a labelled illustrative fallback is used.
- Bundled 177 generalized geographic country polygons from [Natural Earth, public domain](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_0_countries.geojson). MapLibre uses the local geometry, with a clickable SVG and selector fallback. Boundaries are generalized and not suitable for navigation.

## GitHub Pages build

The browser-only edition is built from the nested app using `npm ci` and `npm run build -- --mode pages`. The workflow [Deploy TourInsight Pages demo](.github/workflows/pages-demo.yml) publishes that static output to GitHub Pages when configured with GitHub Actions as the Pages source. The standard `npm run build` / `npm start` commands still build and serve the full-stack application.

## Architecture

React/Vite UI → Express API → JSON-backed development store with single-process serialized mutations and atomic file replacement. Public mapping, geocoding, weather and image providers supply travel data; Gemini is optional. Budget values are estimates, the risk indicator is heuristic (not a certified safety assessment), and offline data is a saved snapshot rather than live services.

[Application folder](TourInsight) • [Technical documentation](TourInsight/README.md) • [Frontend](TourInsight/src) • [API](TourInsight/backend) • [Tests](TourInsight/tests) • [Screenshots](TourInsight/TourInsight_Images/screenshots)

| Map | Offline travel pack |
|---|---|
| ![Map](TourInsight/TourInsight_Images/screenshots/map.png) | ![Offline trip pack](TourInsight/TourInsight_Images/screenshots/offline-pack.png) |

Future scope: booking and payments, live SOS, advanced offline routing and multilingual access. These are proposals, not shipped features.

**Portfolio:** [Basina Akash](https://github.com/akashbasina02-cloud).
