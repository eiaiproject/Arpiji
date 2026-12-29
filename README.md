# Arpiji v0.3.2

[![Sonar issues](https://img.shields.io/sonar/violations/eiaiproject_Arpiji?server=https%3A%2F%2Fsonarcloud.io&label=Sonar%20issues)](https://sonarcloud.io/project/issues?id=eiaiproject_Arpiji&resolved=false)
[![Quality gate](https://sonarcloud.io/api/project_badges/measure?project=eiaiproject_Arpiji&metric=alert_status)](https://sonarcloud.io/dashboard?id=eiaiproject_Arpiji)
[![CI](https://github.com/eiaiproject/Arpiji/actions/workflows/ci.yml/badge.svg)](https://github.com/eiaiproject/Arpiji/actions/workflows/ci.yml)

Arpiji is a bilingual, installable running planner and pace toolkit. It builds weekly training plans and race preparation plans, logs workouts, reviews progress and provides six running tools that work offline. The training engine runs on the device. No account, backend, analytics or AI service is required.

**Documentation:** [Architecture](docs/ARCHITECTURE.md) · [Training engine](docs/TRAINING_ENGINE.md) · [Data and backups](docs/DATA_SCHEMA.md) · [PWA](docs/PWA.md) · [Deployment](docs/DEPLOYMENT.md) · [Design notes](docs/DESIGN_SYSTEM.md) · [Roadmap](docs/ROADMAP.md)

## Features

- **Weekly and race plans.** The planner builds a schedule from a start date to an exact end date with a weekly target (distance, duration or frequency), or for a race date and distance. Repeating plans cover up to 52 weeks, and race plans use base, build, peak, taper, race-week and recovery phases when the schedule allows. The app warns about high targets, tight time limits, rest-day conflicts, close hard sessions and other feasibility limits.
- **Schedule and workouts.** Each plan opens on a weekly schedule with Calendar and List views. Switch weeks, drag or reschedule sessions, skip a workout or restore its original session. Open any workout to read its steps and guidance. Log the completed run with distance, duration, perceived effort, optional average heart rate and notes; logs can be edited or undone.
- **Plan management.** Keep several plans with one Active plan at a time. Manage plan offers Edit, Activate, Rename, Duplicate, Archive or Restore, and Delete. Editing a plan and choosing Regenerate plan replaces unfinished sessions while completed workouts and their logs stay. Regenerate from today only keeps earlier sessions in place.
- **Progress.** Compare planned and logged training with period filters, weekly distance charts, the longest logged long run per week, distance and duration totals, monthly distance, workouts by type, a Training history list and Personal records. Add result stores personal bests explicitly.
- **Running tools.** Pace calculator, Finish time, Race predictor, Split calculator, Unit converter and RPE guide. Calculators support metric and imperial units.
- **Export and sharing.** Download an `.ics` calendar for the entire plan, one week or one workout, with an optional start time (a blank time creates all-day events). Export PNG summaries as Weekly schedule, Weekly progress, Race preparation (race plans) or Plan summary in Story (1080 × 1920), Square (1080 × 1080) or Landscape (1920 × 1080) size. Copy a settings link when the encoded payload is up to 2000 characters or download plan settings as JSON. Shared settings leave out the runner profile, logs, records and notes.
- **Backups.** Download a JSON backup, preview its counts on import, then choose Merge to add unseen plans and records or Replace all to overwrite local data after confirmation.
- **Offline app.** Install Arpiji where the browser supports installation and use the cached app offline after the first online visit. Updates load only after you confirm the reload prompt.
- **Preferences.** English and Bahasa Indonesia, kilometres and miles, Monday or Sunday week start, and light, dark or system appearance.

## Getting started

Use Node 24 (see `.node-version`) and npm. Run commands from the repository root.

```sh
npm ci
npm run dev
```

`npm run dev` regenerates assets before starting Vite. Development mode does not install the service worker. To test offline behavior, build and preview the production app and open the local URL Vite prints.

```sh
npm run build
npm run preview
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Regenerate assets and start the Vite dev server |
| `npm run build` | Regenerate assets, type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Strict TypeScript checks |
| `npm run lint` | ESLint and React hook rules |
| `npm run format` | Format code with Prettier |
| `npm test` | Vitest unit and integration tests (React Testing Library and fake IndexedDB) |
| `npm run coverage` | Write `coverage/lcov.info` for a local SonarScanner run |
| `npm run e2e` | Playwright tests against the latest production build |
| `npm run assets` | Regenerate application icons and chevrons, the social preview image and third-party notices |

`npm run assets` runs `scripts/icons.mjs` (application icons and chevrons drawn from Lucide), `scripts/social.mjs` (the 1200 × 630 `og-image.png`) and `scripts/notices.mjs` (`public/notices.txt` from installed package licenses and `docs/licenses/shadcn-ui.txt`).

### End-to-end tests

Install the Playwright browsers once:

```sh
npx playwright install chromium firefox webkit
```

`npm run e2e` runs every spec in Chromium and the core scenario in Firefox and WebKit. Without `TEST_URL`, Playwright starts `npm run preview` on `127.0.0.1:4181` and reuses a preview that is already running locally (not in CI). Set `TEST_URL` to test another production preview. Tests use isolated browser contexts; the offline scenario restores and clears its own test storage. The layout spec checks several routes for horizontal overflow from 320 to 1440 px and runs automated accessibility checks (axe, WCAG 2.0 A/AA, WCAG 2.1 AA and WCAG 2.2 AA) in Chromium.

## Using Arpiji

1. **Create a plan.** Choose Weekly planner or Race planner. Enter the goal, recent training, runner profile, available training days, daily time limits and rest days, then choose workout preferences. Review warnings, go back to adjust the target if needed, and select Generate plan.
2. **Follow the schedule.** The new plan becomes Active. Open it from the Home dashboard or Plan page to view the current week, switch weeks, change between Calendar and List views, and open a workout for guidance or to log, reschedule, skip or undo it.
3. **Review progress.** In Progress, choose a period or choose Active to limit the view to your active plan. Add explicit personal bests in Personal records.
4. **Export and share.** On a plan page, expand Export and share to download a calendar file or PNG, copy a settings link or download plan settings as JSON. Anyone with the link or file can review the goals and availability; they provide their own profile.
5. **Import.** In Settings under Data and backups, choose Import JSON. A backup opens a preview with counts and Merge or Replace all. A shared plan settings file opens the review page.
6. **Adjust preferences.** In Settings choose Language, Appearance, Distance unit and Start of week, edit the runner profile and workout preferences, install the app, request persistent storage or clear all data.

## Privacy and backups

Arpiji stores plans, workouts, logs, personal records and settings in IndexedDB (Dexie, database `arpiji`) in the current browser and origin. A different browser, device, domain or port opens a separate diary. Clearing site data can remove workouts. There is no server sync; the hosting provider can process standard requests for site files. Arpiji has no account system, analytics dependency or external API.

In Settings, download a JSON backup regularly, especially before changing device. The file contains plans, workouts, logs, personal records, settings and the runner profile. It has no app-level encryption, so keep it private. The same 10 MiB limit applies to exports and imports. Merge adds unseen plans with their workouts and logs, plus unseen records, and keeps existing plans and preferences. Replace all clears local data and writes the backup in one transaction after confirmation.

Share settings and downloaded plan settings JSON contain goals, available days and workout preferences. They omit the runner profile, logs, records, notes and IDs. The recipient reviews the plan with their own profile. [Storage and migration details](docs/DATA_SCHEMA.md).

## Technology

React, strict TypeScript, Vite, Tailwind CSS, and shadcn/ui-style patterns (Radix Slot and class-variance-authority) with Lucide icons, React Router, Zustand, Dexie, Zod, date-fns, Recharts, dnd-kit, html-to-image, vite-plugin-pwa and Workbox. Inter and Barlow Condensed fonts come from Fontsource packages and are bundled for offline use. [Architecture](docs/ARCHITECTURE.md).

The training engine in `src/engine` is deterministic and independent of React, browser state and databases. It stores meters, seconds and local calendar dates. [Training rules](docs/TRAINING_ENGINE.md).

## Offline use and installation

Arpiji is a Progressive Web App. The service worker needs one initial online load and a secure origin (localhost works for development). Workbox precaches the app shell, fonts and lazy route chunks; training history stays in IndexedDB and is never persisted by the worker. Installation is offered only when the browser supports it. On iOS, use Safari Share and Add to Home Screen. Browser storage and persistence are conditional, so request persistent storage and keep backups. When an update is ready, Arpiji offers Update and reload and asks for confirmation before reloading. [PWA behavior](docs/PWA.md).

## Deployment and CI

The app is a static build in `dist/` and deploys to Cloudflare Pages with Node 24 (`.node-version`), build command `npm run build` and no application secrets. Pages serves static files first and falls back to `index.html` for app routes when there is no top-level `404.html`. `public/_headers` sets the content security policy, referrer policy, frame restrictions and cache rules for hashed assets, the service worker and the manifest. GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, type check, lint, Vitest, production build and Playwright on Chromium, Firefox and WebKit. [Cloudflare Pages deployment](docs/DEPLOYMENT.md).

## Versioning

Arpiji uses [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`). `package.json` is the single source of truth. The build injects its version into the interface: Settings shows `Version 0.3.2` in the App installation panel. `package-lock.json`, `sonar-project.properties` and this README carry the same version. `tests/unit/version.test.ts` and the Settings end-to-end check fail when these values drift apart. Before 1.0.0, minor releases add features or visible interface changes, and patch releases contain fixes only.

## Limitations

Training estimates are general guidance. Review plans against actual recovery and availability, and consult a qualified professional for health concerns. This version does not record GPS traces, sync with watches or create automated heart-rate zones. Repeating plans cover the requested number of weeks, up to 52; regenerate or create another plan to continue. Open tabs share the local database, so avoid editing the same workout in several tabs at once. [Roadmap and limits](docs/ROADMAP.md).

## SonarQube Cloud

SonarQube Cloud automatic analysis reads `.sonarcloud.properties` (sources and tests). The separate `sonar-project.properties` configures a SonarScanner run with the project identity, version and LCOV report path. Disable automatic analysis before enabling a CI scanner. Only the scanner can import `coverage/lcov.info`, generated by `npm run coverage`.
