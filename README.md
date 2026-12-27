# Arpiji v0.1.0

[![Sonar issues](https://img.shields.io/sonar/violations/eiaiproject_Arpiji?server=https%3A%2F%2Fsonarcloud.io&label=Sonar%20issues)](https://sonarcloud.io/project/issues?id=eiaiproject_Arpiji&resolved=false)
[![Quality gate](https://sonarcloud.io/api/project_badges/measure?project=eiaiproject_Arpiji&metric=alert_status)](https://sonarcloud.io/dashboard?id=eiaiproject_Arpiji)
[![CI](https://github.com/eiaiproject/Arpiji/actions/workflows/ci.yml/badge.svg)](https://github.com/eiaiproject/Arpiji/actions/workflows/ci.yml)

Arpiji is a bilingual, installable running planner. Plan by weekly distance, duration or frequency, or prepare for a race. The training engine runs locally. No sign-in, backend or AI service is needed.

[Architecture](docs/ARCHITECTURE.md) · [Training rules](docs/TRAINING_ENGINE.md) · [Design](docs/DESIGN_SYSTEM.md)

## Run locally

Use Node 24 and npm. Run from the repository root.

```sh
npm ci
npm run dev
```

For offline behavior, build the production app, preview it and use the local URL Vite prints.

```sh
npm run build
npm run preview
```

| Command | Purpose |
| --- | --- |
| npm run typecheck | Strict TypeScript checks |
| npm run lint | ESLint and React hook rules |
| npm run format | Prettier |
| npm test | Vitest, React Testing Library and fake IndexedDB tests |
| npm run coverage | Generate coverage/lcov.info for a local SonarScanner run |
| npm run build | Type-check, bundle and precache |
| npm run e2e | Playwright against the latest production build, with Chromium, Firefox and WebKit |
| node scripts/icons.mjs | Regenerate Lucide application assets |
| node scripts/notices.mjs | Refresh third-party notices after package changes |

Install browsers once with `npx playwright install chromium firefox webkit`. Close an existing preview before running E2E or set TEST_URL to that production preview. Playwright uses isolated contexts. The offline scenario restores and clears its own test storage.

## Using Arpiji

1. Choose Weekly planner or Race planner. Enter recent training, available days, time limits and rest days. Review warnings and adjust the target before saving.
2. Open an entry to edit, move, skip, log or undo it. The Plan page supports several plans with one active at a time. Regeneration preserves logged sessions and offers partial regeneration when the schedule permits.
3. Progress compares scheduled and logged training. Record personal bests explicitly. Running tools include pace, finish times, prediction, splits, conversion and perceived effort.
4. In Plan, expand Export and share to download a calendar or PNG, or share a configuration. A link includes goals and availability. Anyone with it can view those details. Logs, notes and profiles stay out of shared configurations.
5. In Settings choose English or Bahasa Indonesia, units, week start and light, dark or system appearance.

## Backups and privacy

Arpiji uses IndexedDB via Dexie on the current browser and origin. Changes in browser, device, domain or port can open a separate diary. Clearing site data can remove workouts. In Settings, download a JSON backup regularly, especially before changing device. Keep it private. Files include profiles, workout notes, history and settings and have no app-level encryption.

Import the JSON file, review counts, then choose Merge to add unseen plans and results or Replace all to overwrite the local diary after confirmation. There is no server sync. The hosting provider may see ordinary resource requests. [Storage and migration details](docs/DATA_SCHEMA.md).

## Technology and release

React, strict TypeScript, Vite, Tailwind and shadcn/ui patterns, Lucide, React Router, Zustand, Dexie, Zod, date-fns, Recharts, dnd-kit, html-to-image and Workbox. Self-hosted Inter and Barlow Condensed fonts support offline use. Development and production builds generate the icons and dependency notices from the installed packages and [licenses](docs/licenses/).

The service worker needs an initial online load and a secure origin. Browser installation and persistence are conditional. [PWA behavior](docs/PWA.md) · [Cloudflare Pages deployment](docs/DEPLOYMENT.md) · [Roadmap and limits](docs/ROADMAP.md).

SonarQube Cloud uses `.sonarcloud.properties` for automatic analysis. The separate `sonar-project.properties` configures SonarScanner if you switch to CI analysis. Disable automatic analysis before enabling a CI scanner. Only the scanner can import the LCOV report.

Training estimates are general guidance. Review plans against actual recovery and availability. This version does not record GPS, sync with watches or provide specialist trail, medical or ultra coaching.
