# TourInsight

<p align="center"><a href="https://akashbasina02-cloud.github.io/TourInsight/"><img src="readme-overview.svg" width="100%" alt="TOURINSIGHT: 15 Tests passed; 02 Build editions; 20 Local trips max"/></a></p>

[![Try: Live demo](https://img.shields.io/badge/Try-Live%20demo-16A085?style=for-the-badge)](https://akashbasina02-cloud.github.io/TourInsight/) [![Inspect: Open application](https://img.shields.io/badge/Inspect-Open%20application-7C3AED?style=for-the-badge)](TourInsight/README.md) [![CI: Verified run](https://img.shields.io/badge/CI-Verified%20run-DB2777?style=for-the-badge)](https://github.com/akashbasina02-cloud/TourInsight/actions/runs/53115397548)


> **Start here.** The complete runnable app, source code and technical README are inside the [TourInsight application folder](TourInsight/README.md). You can review the overview below without opening another folder.

**Smart, Safe & Personalized Travel Companion**

[![Launch GitHub Pages demo](https://img.shields.io/badge/Launch-GitHub%20Pages-16A085?style=for-the-badge&logo=githubpages&logoColor=white)](https://akashbasina02-cloud.github.io/TourInsight/)

> The GitHub Pages edition uses TourInsight's existing planning engine and visual components with browser-local trips, editable stops, a schematic route order, budget estimates and HTML/calendar downloads. No sign-in or server is required. Geographic maps, weather, booking, provider integrations, real safety assessments and external account flows are not part of this browser-only demo. The original full-stack application remains in the nested source folder. · Smart India Hackathon project (Travel & Tourism)

[![React](https://img.shields.io/badge/Frontend-React-149ECA?style=for-the-badge&logo=react&logoColor=white)](TourInsight/src) [![Node](https://img.shields.io/badge/API-Node.js%20%2F%20Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](TourInsight/backend) [![Maps](https://img.shields.io/badge/Maps-MapLibre-3B82F6?style=for-the-badge)](TourInsight/src/components) [![Docs](https://img.shields.io/badge/Open-Application%20README-7C3AED?style=for-the-badge)](TourInsight/README.md) [![Verification](https://img.shields.io/badge/Build%20%2B%20Tests-Verified-16A085?style=for-the-badge)](TourInsight/VERIFICATION.md)

A full-stack prototype bringing destination discovery, itinerary and budget planning, interactive maps, nearby essentials, weather, guides, safety guidance and offline trip information into one workflow.

> **Two editions:** [Try the live browser edition](https://akashbasina02-cloud.github.io/TourInsight/) for a no-account experience, or [read the complete full-stack application guide](TourInsight/README.md) for architecture, API, configuration and source.

![Itinerary planning](TourInsight/TourInsight_Images/screenshots/itinerary-overview.png)

## Project highlights

| Module | Implementation |
|---|---|
| Plan | Personalized deterministic day-wise itinerary, estimated INR budget and editable stops |
| Explore | MapLibre, OpenFreeMap, OSRM route geometry and country explorer |
| Travel support | Open-Meteo forecast snapshots, OpenStreetMap nearby services and geocoding |
| Assistant | Optional Gemini integration with rule-based fallback; explicit confirmation before itinerary changes |
| Offline | Downloadable standalone HTML pack with saved itinerary, budget, map snapshot and emergency information |
| Accounts | Email/password, OTP verification, password reset, optional Google sign-in, JSON persistence with serialized atomic mutations |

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

The Express API serves the Vite build if `dist/` exists. Production requires durable storage, HTTPS, reviewed authentication, provider policies and stronger abuse protections. See [verification notes](TourInsight/VERIFICATION.md). Verified 1 January 2027: production build, strict lint and **15 tests** passed, including five HTTP API integration tests and four Pages demo tests. The suite proves 15 concurrent authenticated trip creations persist, private trip ownership is enforced, a rejected bulk operation rolls back, corrupt storage is preserved, and malformed JSON returns a client error. Local HTTP smoke checks passed for the built application and API health route. External providers and complete full-stack browser flows remain unverified. The public Pages demo was tested separately: a three-day Hyderabad itinerary was generated, budget displayed, a stop reordered, the offline HTML pack downloaded and the trip persisted after reload. [Successful deployment](https://github.com/akashbasina02-cloud/TourInsight/actions/runs/53115397548).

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
