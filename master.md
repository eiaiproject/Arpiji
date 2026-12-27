# Arpiji — Master Development Prompt

## 1. Role & Objective

Act as a senior software engineer, software architect, product designer, UI/UX designer, QA engineer, and running training application specialist.

Build a complete, production-ready application named **Arpiji**.

Arpiji is a modern, local-first running training planner, running plan generator, and personal running toolkit delivered as a Progressive Web App (PWA).

The application should help runners create structured, personalized, flexible, and realistic running training plans without requiring an account, backend, subscription, external AI service, or internet connection after the application has been properly cached.

**Brand name:** Arpiji

**Product category:** Running Planner & Toolkit

**Suggested tagline:** Your run. Your pace. Your plan.

Do not build merely a landing page, static mockup, or proof of concept. Build a fully functional application with working features, persistent data, a tested training engine, and production-ready deployment configuration.

---

## 2. Core Product Principles

Follow these principles throughout development:

- Mobile-first.
- Local-first.
- Offline-first after initial installation or caching.
- Privacy by design.
- No authentication.
- No registration.
- No backend server.
- No cloud database.
- No external AI API.
- No mandatory third-party services.
- No unnecessary dependencies.
- No unnecessary complexity.
- No advertisements.
- Fast loading.
- Accessible.
- Responsive.
- Installable as a standalone PWA.
- All core features must work without an internet connection.

Users should be able to open Arpiji, create a running plan, and immediately start using the application without onboarding friction.

---

## 3. Technology Stack

Use the following technology stack:

### Core

- React
- TypeScript with strict mode
- Vite
- Tailwind CSS
- shadcn/ui
- Lucide React for all icons, including the PWA mark
- React Router

### State & Data

- Zustand
- IndexedDB
- Dexie.js
- Zod
- date-fns

### Visualization

- Recharts

### Interaction

- dnd-kit for drag-and-drop functionality where appropriate.

### Progressive Web App

- vite-plugin-pwa
- Workbox
- Web App Manifest
- Service Worker

### Export

- html-to-image or an appropriate equivalent for PNG export.
- Standards-compliant iCalendar generation for ICS export.
- Native browser APIs for JSON import and export.

### Fonts

- Inter
- Barlow Condensed
- Self-hosted WOFF2 font assets.

### Testing

- Vitest
- React Testing Library
- Playwright
- ESLint
- Prettier

### Deployment

- GitHub
- Cloudflare Pages

Use current stable and mutually compatible dependency versions. Verify official documentation before implementation.

Do not use experimental packages unless absolutely necessary.

Use npm as the default package manager and commit the lockfile.

---

## 4. Brand Identity

### Brand Name

Always display the product name as:

**Arpiji**

Use lowercase typography for the primary wordmark **arpiji**.

The branding should feel athletic, modern, confident, clean, and independent.

### Design Direction

Create a Strava-inspired visual experience without directly copying Strava's proprietary assets, branding, layouts, or logo.

The application should combine:

- Athletic aesthetics.
- Minimalist sports dashboards.
- Modern fitness application interfaces.
- Strong typography.
- Clear visual hierarchy.
- Data-focused layouts.
- Native mobile application experience.

Avoid a generic SaaS dashboard appearance.

Avoid excessive gradients, glassmorphism, decorative illustrations, unnecessary shadows, and excessive animations.

Prioritize clarity, functionality, and visual consistency.

### Color Palette

Primary:

- Orange: #FC4C02

Light theme:

- Background: #F7F7FA
- Surface: #FFFFFF
- Primary text: #18181B
- Secondary text: #71717A
- Border: #E4E4E7

Dark theme:

- Background: #101010
- Surface: #18181B
- Elevated surface: #27272A
- Primary text: #FAFAFA
- Secondary text: #A1A1AA
- Border: #303030

Workout semantic colors:

- Easy Run: #16A34A
- Recovery Run: #0891B2
- Tempo Run: #EA580C
- Interval Run: #DC2626
- Long Run: #9333EA
- Race Pace: #CA8A04
- Cross Training: #2563EB
- Rest Day: #64748B

Adjust color shades when necessary to meet accessibility and contrast requirements.

Use CSS variables and semantic design tokens instead of scattering hardcoded colors throughout components.

### Typography

Use:

- Inter for body text, navigation, forms, labels, and general interface.
- Barlow Condensed for athletic headings, hero numbers, and prominent training statistics.
- Tabular numbers for pace, distance, duration, and performance statistics.

Self-host all fonts to ensure offline functionality and avoid external font requests.

### Logo

Create a simple, original SVG wordmark and application icon.

The logo should be recognizable at small sizes and work in both light and dark themes.

Do not use copyrighted Strava assets.

---

## 5. Application Navigation

Create four primary navigation sections.

1. Home
2. Plan
3. Progress
4. Settings

### Mobile

Use a fixed bottom navigation bar with:

- Home icon.
- Calendar icon.
- Progress or chart icon.
- Settings icon.

Respect iOS and Android safe-area insets.

Ensure touch targets are sufficiently large.

### Desktop

Use a compact sidebar or desktop navigation layout.

Do not simply stretch the mobile layout across the entire screen.

Use responsive layouts optimized for:

- Small mobile devices.
- Large mobile devices.
- Tablets.
- Desktop screens.

### Routes

- /
- /plans
- /plans/new
- /plans/:id
- /plans/:id/edit
- /progress
- /tools
- /tools/pace-calculator
- /tools/race-predictor
- /settings

Use meaningful empty states and handle invalid routes gracefully.

---

## 6. Training Plan Modes

Implement two primary training modes.

### A. Weekly Planner

For runners who want consistent weekly training without necessarily preparing for a race.

Allow users to choose their weekly target type:

- Distance.
- Duration.
- Running frequency.
- Combination of distance and frequency.
- Combination of duration and frequency.

Example targets:

- 20 km per week.
- 35 km per week.
- 180 minutes per week.
- 4 running sessions per week.

Support recurring weekly plans and multi-week progressive plans.

### B. Race Planner

For runners preparing for a specific race distance.

Provide distance presets:

- 1 Mile — 1.609344 km.
- 3K — 3 km.
- 5K — 5 km.
- 10K — 10 km.
- 15K — 15 km.
- 10 Mile — 16.09344 km.
- Half Marathon — 21.0975 km.
- 30K — 30 km.
- Full Marathon — 42.195 km.
- 50K Ultra — 50 km.
- 100K Ultra — 100 km.
- Custom Distance.

Allow users to define:

- Race date.
- Target finish time.
- Target pace.
- Training start date.
- Training duration.
- Goal type: finish, improve performance, or personal best.

Race target time must be optional.

Allow users to generate a completion-oriented plan without specifying a target finish time.

For ultra-distance events, apply conservative feasibility checks and clearly explain the limitations of generic road-running plans, especially for trail, elevation, fueling, and advanced ultra preparation.

---

## 7. Training Plan Generator Input

Create a guided multi-step plan creation wizard.

Show step progress, validation, back navigation, and a final review before generation.

### Step 1 — Choose Your Goal

- Weekly Planner.
- Race Planner.

### Step 2 — Define Your Target

Depending on selected mode:

- Weekly distance.
- Weekly duration.
- Weekly frequency.
- Race distance.
- Race date.
- Target finish time.
- Target pace.
- Training duration.

### Step 3 — Runner Profile

Collect:

- Experience level.
- Current weekly mileage.
- Current weekly running duration.
- Current running frequency.
- Recent longest run.
- Current easy pace.
- Recent race result, optional.
- Preferred training intensity.
- Preferred measurement unit.

Experience levels:

- Beginner.
- Intermediate.
- Advanced.

Do not assume that an advanced runner necessarily has a high current mileage.

Use actual training history and current capacity as the primary baseline.

Allow a run/walk option for beginners.

### Step 4 — Training Availability

Allow users to select:

- Monday through Sunday.
- Mandatory rest days.
- Available training days.
- Preferred long run day.
- Preferred quality workout days.
- Maximum available training time per day.
- Preferred week start: Monday or Sunday.

Use an intuitive seven-day interactive selector.

Rest days must be treated as hard constraints.

Prevent conflicting availability settings or explain how the user can resolve them.

### Step 5 — Training Preferences

Allow users to configure:

- Easy Run.
- Recovery Run.
- Long Run.
- Tempo Run.
- Interval Run.
- Fartlek.
- Progression Run.
- Hill Repeats.
- Race Pace Run.
- Strides.
- Run/Walk.
- Cross Training.
- Strength Training.
- Mobility.
- Rest Day.

Provide sensible defaults according to runner experience.

Users should not need to understand advanced training terminology to create a basic plan.

### Step 6 — Review & Generate

Display:

- Goal summary.
- Runner baseline.
- Training duration.
- Available running days.
- Rest days.
- Long run day.
- Estimated starting mileage.
- Estimated peak mileage.
- Potential training conflicts.
- Feasibility warnings.

Provide a primary Generate Plan action.

Allow users to edit previous steps without losing their input.

---

## 8. Training Engine Architecture

Build a deterministic, rule-based training engine using pure TypeScript.

Do not use an LLM or external AI service for generating plans.

The engine must be completely independent of React, browser APIs, UI components, and persistence layers.

The same valid input and engine version must produce the same output.

Separate training logic into dedicated modules for:

- Input validation.
- Runner capability assessment.
- Goal feasibility.
- Weekly volume calculation.
- Training phase selection.
- Training load progression.
- Workout distribution.
- Workout scheduling.
- Pace calculation.
- Intensity allocation.
- Recovery scheduling.
- Cutback weeks.
- Tapering.
- Race week scheduling.
- Conflict resolution.
- Training warnings.
- Plan validation.

The engine should return structured training data and human-readable explanations.

Every generated plan must be validated before it is displayed or saved.

Do not silently generate invalid plans.

---

## 9. Training Methodology

Use conservative, evidence-informed endurance training principles.

### Training Phases

Support the following phases where appropriate:

1. Base Building.
2. Build.
3. Peak.
4. Taper.
5. Race Week.
6. Post-race Recovery.

Phase duration should depend on:

- Race distance.
- Training duration.
- Current fitness.
- Recent mileage.
- Training experience.
- Recovery requirements.

Do not apply an identical phase structure to every runner.

### Volume Progression

- Start from the user's demonstrated training capacity.
- Increase training load progressively.
- Avoid sudden or excessive mileage increases.
- Include cutback or recovery weeks when appropriate.
- Consider running frequency, long run history, and workout intensity.
- Do not treat the 10% rule as a universal safety guarantee.
- Do not force users to reach unrealistic mileage targets.
- Distinguish between desired mileage and recommended mileage.

Provide explanations when the engine recommends a lower target.

### Intensity Distribution

Most endurance training should generally be performed at comfortable aerobic intensity.

Use an approximate easy-to-hard distribution as a flexible planning guideline, not an inflexible universal rule.

Beginners should generally receive fewer demanding sessions than experienced runners.

Avoid scheduling demanding workouts on consecutive days unless there is a justified, appropriate configuration for an experienced runner.

Treat demanding long runs as potentially high-load sessions.

### Long Run

- Respect the preferred long run day when feasible.
- Adjust long run distance according to current ability.
- Consider weekly volume and available training time.
- Avoid disproportionately large long runs.
- Do not force full race distance into training.

### Rest and Recovery

- Mandatory rest days must never contain running workouts.
- Do not silently place cross-training on a mandatory full-rest day.
- Provide recovery periods following demanding workouts.
- Allow users to skip a workout without automatically redistributing all missed training load.

### Tapering

For race plans:

- Reduce training volume appropriately before race day.
- Preserve suitable amounts of training intensity where appropriate.
- Adapt taper duration to race distance, training history, and runner experience.
- Account for the race itself separately when explaining race-week training load.

### Workout Composition

Structured workouts should include applicable components:

- Warm-up.
- Main set.
- Repetitions.
- Recovery intervals.
- Cool-down.
- Total estimated distance.
- Total estimated duration.
- Target pace range.
- RPE range.
- Workout purpose.

Warm-up, recovery intervals, and cool-down must be included in total workout calculations.

### Pace Recommendations

Base recommended training pace on:

1. Recent demonstrated performance.
2. Current easy pace.
3. Recent race results.
4. RPE or conversational effort when pace information is unavailable.

Do not prescribe training pace solely from an aspirational target finish time.

Distinguish target race pace from current estimated capability.

Do not invent personalized heart-rate zones without sufficient user-provided information.

### Safety and Feasibility

Provide non-diagnostic warnings when:

- Target mileage is excessive relative to current mileage.
- Training duration is too short.
- Race target time appears overly ambitious.
- Available training days are insufficient.
- Recovery opportunities are limited.
- Long run constraints are unrealistic.
- User availability conflicts with the requested plan.

When a target is infeasible, offer a safer alternative or request a configuration change.

Never guarantee injury prevention, race completion, or a particular performance result.

Include a concise disclaimer explaining that generated plans are general training guidance and not individualized medical advice.

---

## 10. Dashboard — Home

Build a useful personalized dashboard.

### First-Time Experience

When no training plan exists, display:

- Arpiji branding.
- Short product introduction.
- Create Training Plan button.
- Weekly Planner shortcut.
- Race Planner shortcut.
- Pace Calculator shortcut.
- PWA installation information where applicable.

Do not force account creation or onboarding.

### Active Plan Dashboard

When an active training plan exists, display:

- Current plan name.
- Current training week.
- Current training phase.
- Weekly training target.
- Completed weekly distance.
- Completed weekly duration.
- Completed workout count.
- Weekly progress bar.
- Today's workout.
- Upcoming workout.
- Race countdown when relevant.
- Quick workout completion action.

### Quick Actions

- Create new plan.
- Open today's workout.
- Open full schedule.
- Reschedule workout.
- Record completed workout.
- Open running tools.

The dashboard must use real persisted data, not hardcoded mock statistics.

---

## 11. Training Plan Dashboard

Create a dedicated plan detail screen.

Display:

- Plan name.
- Goal type.
- Race distance or weekly target.
- Race date.
- Target finish time.
- Target pace.
- Training start and end dates.
- Total training weeks.
- Current week.
- Current training phase.
- Estimated total training distance.
- Peak weekly mileage.
- Workout completion progress.

### Weekly Schedule

Provide:

- Week navigation.
- Previous week.
- Next week.
- Jump to current week.
- Calendar view.
- List view.
- Training phase indicators.

Each workout card should display:

- Day and date.
- Workout type.
- Distance.
- Estimated duration.
- Recommended pace.
- Intensity.
- RPE.
- Completion status.

### Workout Detail

Display:

- Workout purpose.
- Workout instructions.
- Warm-up.
- Main workout.
- Recovery intervals.
- Cool-down.
- Total distance.
- Estimated duration.
- Pace guidance.
- RPE guidance.
- User notes.

### Workout Actions

- Mark as completed.
- Mark as skipped.
- Edit workout.
- Reschedule workout.
- Restore original workout.
- Add workout notes.
- Record actual workout performance.

Allow drag-and-drop scheduling where appropriate.

Also provide an accessible alternative to drag-and-drop through buttons or a rescheduling dialog.

Validate the schedule after edits.

Warn users about conflicts caused by moving workouts, such as consecutive high-intensity days.

---

## 12. Workout Tracking

Allow users to manually record completed workouts.

Support:

- Completed distance.
- Completed duration.
- Average pace.
- Average heart rate, optional.
- RPE.
- Workout notes.
- Completion date.

Workout statuses:

- Planned.
- Completed.
- Skipped.
- Rescheduled.

Keep planned and actual workout values separate.

Do not overwrite planned workout details when recording actual performance.

Support undo for accidental completion or skipping.

All data must remain on the user's device.

Do not implement GPS activity recording in the initial release.

---

## 13. Progress & Analytics

Build a progress dashboard using actual recorded workout data.

Display:

- Weekly running distance.
- Monthly running distance.
- Total running duration.
- Total completed workouts.
- Average pace.
- Training consistency.
- Plan completion rate.
- Planned vs. actual distance.
- Planned vs. actual duration.
- Workout type distribution.
- Weekly mileage progression.
- Long run progression.
- Personal records.

Provide filters:

- This week.
- Last week.
- Last 4 weeks.
- This month.
- Last 3 months.
- All time.
- Active plan.

Use Recharts for accessible, responsive charts.

Provide appropriate empty states when insufficient data is available.

Avoid misleading statistics.

Do not claim that workout completion alone determines fitness improvement.

Only derive personal records from explicitly recorded or entered performances that support those records. Do not infer a 5K record from the average pace of a longer workout.

---

## 14. Running Tools

Create an integrated running toolkit.

### A. Pace Calculator

Allow users to calculate any of the following based on the other two:

- Distance.
- Duration.
- Average pace.

Support:

- min/km.
- min/mile.
- km/h.
- mph.

### B. Race Finish Time Calculator

Calculate estimated finish times using user-defined pace for:

- 5K.
- 10K.
- 15K.
- Half Marathon.
- Full Marathon.
- Custom Distance.

### C. Race Time Predictor

Implement a configurable race prediction formula, such as the Riegel formula.

Clearly label results as estimates.

Do not present predictions as guaranteed performance outcomes.

### D. Split Calculator

Generate:

- Kilometer splits.
- Mile splits.
- Cumulative race time.
- Target pace.
- Final partial-distance split.

Support:

- Even splits.
- Positive splits.
- Negative splits.

### E. Unit Converter

Support:

- Kilometers to miles.
- Miles to kilometers.
- min/km to min/mile.
- Pace to speed.
- Speed to pace.

### F. RPE Guide

Provide a simple reference for perceived effort levels from 1 to 10.

All running tools must function offline.

---

## 15. Plan Management

Support multiple training plans.

Allow users to:

- Create plan.
- Rename plan.
- Edit plan.
- Duplicate plan.
- Regenerate plan.
- Activate plan.
- Archive plan.
- Delete plan.
- Restore archived plan.

Only one plan should be designated as the primary active plan at a time.

Archived plans must remain accessible.

Require confirmation before permanently deleting a plan.

Regenerating a plan must not silently destroy completed workout history.

Allow future workouts to be regenerated independently of completed workouts when feasible.

---

## 16. Data Architecture

Use IndexedDB through Dexie.js as the main persistent storage.

Use LocalStorage only for lightweight preferences where appropriate.

Do not use LocalStorage as the primary training plan database.

Create versioned and typed schemas.

Suggested entities:

### RunnerProfile

- id
- experienceLevel
- currentWeeklyDistance
- currentWeeklyDuration
- currentRunningFrequency
- recentLongestRun
- easyPace
- recentRaceResults
- createdAt
- updatedAt

### TrainingPlan

- id
- name
- mode
- goal
- runnerProfileSnapshot
- availability
- preferences
- startDate
- endDate
- raceDate
- status
- generatorVersion
- schemaVersion
- createdAt
- updatedAt

### TrainingWeek

- id
- planId
- weekNumber
- phase
- startDate
- endDate
- targetDistance
- targetDuration
- targetFrequency
- isRecoveryWeek

### Workout

- id
- planId
- weekId
- scheduledDate
- workoutType
- plannedDistance
- plannedDuration
- paceRange
- rpeRange
- structuredSteps
- instructions
- status

### WorkoutLog

- id
- workoutId
- actualDistance
- actualDuration
- averageHeartRate
- rpe
- notes
- completedAt

### PersonalRecord

- id
- distance
- duration
- achievedAt
- source
- notes

### UserPreferences

- theme
- language
- distanceUnit
- paceUnit
- weekStart
- onboardingCompleted

Use UUIDs for identifiers.

Store canonical distance values in meters and duration values in seconds.

Perform unit conversion only at input and presentation boundaries.

Represent calendar-only dates as local YYYY-MM-DD values.

Use timestamps for actual time-based events.

Handle timezone differences and daylight saving transitions correctly.

Implement database migrations and preserve existing user data when application versions change.

---

## 17. Backup, Restore & Data Portability

Because the application does not have accounts or cloud synchronization, data portability is essential.

### Export Backup

Allow users to export their entire application data as a JSON file.

Include:

- Runner profiles.
- Training plans.
- Training weeks.
- Workouts.
- Workout logs.
- Personal records.
- Preferences.
- Schema version.
- Export timestamp.

Suggested filename:

arpiji-backup-YYYY-MM-DD.json

### Import Backup

Allow users to import a previously exported backup.

Requirements:

- Validate imported data using Zod.
- Reject corrupted or unsupported files.
- Support compatible schema migrations.
- Preview backup contents.
- Allow merge or replace operations.
- Confirm destructive operations.
- Prevent duplicate records.
- Use transactional imports.

### Persistent Storage

Use the browser Storage API to request persistent storage where supported.

Do not assume the request will be granted.

Explain that browser data may be removed by the operating system, browser, or user.

Provide clear backup reminders inside Settings.

---

## 18. Export & Sharing

### Calendar Export

Export training plans as .ics files.

Allow users to export:

- Entire plan.
- Selected training week.
- Individual workout.

Include:

- Workout title.
- Date.
- Distance.
- Estimated duration.
- Pace.
- Workout instructions.

Support all-day events and optional scheduled workout times.

Ensure compatibility with major calendar applications, including Google Calendar and Apple Calendar.

### PNG Export

Allow users to export shareable training summaries.

Formats:

- Instagram Story: 1080 × 1920.
- Square Post: 1080 × 1080.
- Landscape Summary: 1920 × 1080.

Include options for:

- Weekly training schedule.
- Weekly training progress.
- Race training summary.
- Completed plan summary.

Create dedicated export layouts using the Arpiji visual identity.

Avoid exposing private notes or sensitive profile details by default.

### Shareable Plan

Implement optional configuration sharing through compact URL fragments without requiring a database.

Requirements:

- Include only necessary plan configuration.
- Do not include workout logs or private notes by default.
- Validate all imported URL data.
- Enforce reasonable payload limits.
- Ask for confirmation before importing.
- Fall back to JSON file sharing for larger plans.

Do not claim that locally stored plans are accessible through public URLs unless the relevant data has actually been encoded into the shared link.

---

## 19. Progressive Web App Requirements

PWA functionality is a core architectural requirement, not an optional enhancement.

### Web App Manifest

Configure:

- name: Arpiji
- short_name: Arpiji
- description: Your personal running planner and toolkit.
- start_url: /
- scope: /
- display: standalone
- orientation: any
- theme_color: #FC4C02
- background_color: #101010

Provide:

- 192 × 192 icon.
- 512 × 512 icon.
- Maskable icon.
- Apple touch icon.
- SVG favicon.
- Appropriate application metadata.

### Installation

Implement:

- Install application action when supported.
- Android installation support.
- Desktop installation support.
- iOS Add to Home Screen instructions.
- Installed-mode detection.
- Installation banner dismissal.
- Safe-area support.

Do not display an install prompt when the browser does not support the corresponding installation API.

### Offline Functionality

After the initial successful caching process, the following features must work offline:

- Home dashboard.
- Training plan creation.
- Training plan generation.
- Training plan editing.
- Workout tracking.
- Progress analytics.
- Running calculators.
- Backup export.
- Backup import.
- Calendar export.
- PNG export.
- Settings.
- Fonts.
- Icons.

Use a robust Workbox caching strategy.

Precache essential application assets.

Ensure that route-level code splitting does not break offline functionality.

Do not cache user data through the service worker when IndexedDB is the appropriate storage mechanism.

### Application Updates

Implement:

- Service worker update detection.
- Non-intrusive update notification.
- Update available message.
- Update and reload action.
- Protection against unexpected reloads during form editing.
- Database migration handling.

### Network Status

Display a subtle offline indicator when appropriate.

Do not block local functionality when offline.

### Application Shortcuts

Where supported, provide:

- Today's Workout.
- Create Plan.
- Pace Calculator.

Do not introduce a push notification server.

For workout reminders, prioritize calendar export rather than unreliable background scheduling.

---

## 20. Internationalization & Preferences

Support:

- English.
- Bahasa Indonesia.

Default language:

- Use browser language when supported.
- Fall back to English.

Use a lightweight internationalization solution.

Do not hardcode user-facing text throughout business logic or UI components.

Support measurement preferences:

- Metric.
- Imperial.

Metric:

- Kilometers.
- min/km.
- km/h.

Imperial:

- Miles.
- min/mile.
- mph.

Theme options:

- Light.
- Dark.
- System.

Allow users to change:

- Language.
- Theme.
- Measurement units.
- Week start.
- Runner profile.
- Default training preferences.

All preferences must persist across reloads.

---

## 21. Accessibility & UX Requirements

Target WCAG 2.2 AA accessibility where applicable.

Requirements:

- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Screen reader support.
- Accessible form labels.
- Descriptive error messages.
- Accessible modal dialogs.
- Sufficient color contrast.
- Reduced motion support.
- Appropriate touch target sizes.
- Accessible chart summaries.
- Responsive typography.
- No reliance on color alone to communicate workout type or status.

Provide:

- Loading states.
- Empty states.
- Error states.
- Success feedback.
- Confirmation dialogs.
- Toast notifications.
- Undo actions where appropriate.

Avoid unnecessary modal dialogs and excessive notifications.

Forms should preserve user input when validation errors occur.

---

## 22. Project Folder Structure

Use a modular, feature-based architecture.

Suggested structure:

    Arpiji/
    ├── public/
    │   ├── icons/
    │   ├── fonts/
    │   ├── favicon.svg
    │   ├── _headers
    │   └── _redirects
    ├── src/
    │   ├── app/
    │   │   ├── router/
    │   │   ├── providers/
    │   │   └── layouts/
    │   ├── assets/
    │   ├── components/
    │   │   ├── ui/
    │   │   ├── shared/
    │   │   └── navigation/
    │   ├── features/
    │   │   ├── dashboard/
    │   │   ├── planner/
    │   │   ├── workouts/
    │   │   ├── progress/
    │   │   ├── tools/
    │   │   ├── settings/
    │   │   ├── backup/
    │   │   └── sharing/
    │   ├── engine/
    │   │   ├── generator/
    │   │   ├── scheduling/
    │   │   ├── progression/
    │   │   ├── intensity/
    │   │   ├── feasibility/
    │   │   ├── taper/
    │   │   ├── pace/
    │   │   ├── validation/
    │   │   └── rules/
    │   ├── database/
    │   │   ├── schema/
    │   │   ├── repositories/
    │   │   └── migrations/
    │   ├── stores/
    │   ├── hooks/
    │   ├── lib/
    │   ├── services/
    │   │   ├── export/
    │   │   ├── import/
    │   │   └── pwa/
    │   ├── locales/
    │   │   ├── en/
    │   │   └── id/
    │   ├── types/
    │   ├── constants/
    │   ├── styles/
    │   ├── utils/
    │   ├── App.tsx
    │   └── main.tsx
    ├── tests/
    │   ├── unit/
    │   ├── integration/
    │   └── e2e/
    ├── docs/
    ├── .github/
    │   └── workflows/
    ├── vite.config.ts
    ├── tsconfig.json
    ├── package.json
    ├── README.md
    ├── AGENTS.md
    ├── LICENSE
    └── .gitignore

Adjust the structure when justified, but preserve separation of concerns.

Do not overengineer the application with unnecessary abstraction layers.

---

## 23. Code Quality Standards

Requirements:

- Strict TypeScript.
- Avoid any types unless explicitly justified.
- Avoid duplicated business logic.
- Use descriptive naming conventions.
- Prefer pure functions for calculations.
- Separate domain logic from UI.
- Keep components reasonably small.
- Use reusable utilities.
- Centralize design tokens.
- Centralize domain constants.
- Validate external input.
- Handle errors gracefully.
- Avoid unnecessary global state.
- Avoid unnecessary dependencies.
- Avoid premature optimization.
- Avoid placeholder implementations.
- Avoid dead code.
- Avoid fake API responses.
- Avoid hardcoded dashboard statistics.

Never silently swallow errors.

Use comments to explain complex decisions rather than obvious code.

Document architectural decisions and important training engine assumptions.

Do not introduce backend services simply to simplify frontend implementation.

---

## 24. Performance Requirements

Optimize for mobile devices and slower connections.

Requirements:

- Minimize initial JavaScript bundle.
- Route-level code splitting where appropriate.
- Lazy-load non-critical visualizations.
- Self-host optimized WOFF2 fonts.
- Use SVG icons.
- Avoid unnecessary image assets.
- Prevent unnecessary component rerenders.
- Avoid blocking application initialization.
- Use efficient IndexedDB queries.
- Optimize service worker caching.
- Avoid external runtime dependencies.

Aim for Lighthouse scores of:

- Performance: 95+.
- Accessibility: 95+.
- Best Practices: 95+.
- SEO: 90+ where applicable.

Treat these as optimization targets rather than guaranteed results.

Validate installability and offline behavior separately using actual browser and service worker tests.

---

## 25. Privacy & Security

Arpiji must be privacy-first.

Requirements:

- No user accounts.
- No personal data collection.
- No analytics trackers by default.
- No advertising trackers.
- No third-party cookies.
- No external AI services.
- No transmission of training data to a server.
- No external font requests.
- No unnecessary browser permissions.

Validate:

- Imported JSON files.
- Shared URL data.
- User input.
- Stored data after migrations.

Prevent XSS and unsafe HTML rendering.

Enforce reasonable import file size and URL payload limits.

Use appropriate HTTP security headers through Cloudflare Pages.

Configure a Content Security Policy that is compatible with the application and its service worker.

Provide a Privacy section explaining:

- Data is stored locally.
- No account is required.
- No cloud synchronization is provided.
- Clearing browser data may remove training history.
- Users are responsible for keeping backup files secure.
- Hosting infrastructure may process standard request metadata.

Provide a Clear All Data action with explicit confirmation.

Do not describe local browser storage as encrypted or completely anonymous unless such guarantees are actually implemented.

---

## 26. Testing Requirements

### Unit Tests

Prioritize the training engine.

Test:

- Weekly target distribution.
- Distance calculations.
- Duration calculations.
- Pace calculations.
- Race finish time calculations.
- Race prediction calculations.
- Unit conversion.
- Date calculations.
- Rest day constraints.
- Training day availability.
- Long run scheduling.
- Workout intensity distribution.
- Recovery week generation.
- Taper generation.
- Race week generation.
- Goal feasibility.
- Invalid input handling.
- Deterministic output.
- Extreme and boundary values.

### Training Engine Invariants

Every generated plan must satisfy applicable constraints:

- No running workout on mandatory rest days.
- No negative distance or duration.
- No invalid or missing dates.
- No invalid pace ranges.
- No unsupported workout types.
- No duplicate workout identifiers.
- No silent scheduling conflicts.
- Workout totals must include all structured components.
- Weekly totals must match workout totals within documented rounding tolerances.
- Schedule must respect daily time limits when such limits are enforceable.
- Unmet user targets must be clearly identified.
- Completed workout history must not be silently overwritten.
- Race day conflicts must be explicitly resolved.

Use property-based testing where it meaningfully improves engine reliability.

### Integration Tests

Test:

- Plan creation.
- Plan persistence.
- Plan editing.
- Plan regeneration.
- Workout completion.
- Workout skipping.
- Workout rescheduling.
- Backup export.
- Backup import.
- Database migration.
- Preferences persistence.

### End-to-End Tests

Use Playwright to test:

- First-time user experience.
- Weekly Planner workflow.
- Race Planner workflow.
- Rest day selection.
- Training plan generation.
- Workout tracking.
- Mobile navigation.
- Theme switching.
- Language switching.
- Unit switching.
- Data persistence after reload.
- Offline mode.
- Calendar export.
- PNG export.
- Backup and restore.

Test at least one complete training plan workflow while the browser is offline after initial caching.

Do not claim that tests pass unless they have actually been executed successfully.

---

## 27. Cloudflare Pages Deployment

The application must be deployable as a static SPA to Cloudflare Pages.

Do not require Cloudflare Workers, Pages Functions, D1, KV, R2, or any server-side API.

Deployment configuration:

- Framework preset: React (Vite)
- Production branch: main
- Build command: npm run build
- Build output directory: dist
- Root directory: /
- Node version: supported current LTS version

Configure SPA route fallback correctly.

Provide public/_redirects if needed:

    /* /index.html 200

Ensure static assets, service worker files, and manifest files remain accessible and are not incorrectly rewritten.

Provide public/_headers with appropriate security and cache-control policies.

Service worker scripts must not receive inappropriate immutable caching headers.

Hashed static assets may use long-lived caching where appropriate.

Verify compatibility with Cloudflare Pages preview deployments.

Do not introduce mandatory environment variables.

The application should build and deploy without secrets.

---

## 28. CI/CD

Create a GitHub Actions workflow that runs:

1. Dependency installation using npm ci.
2. Type checking.
3. Linting.
4. Unit tests.
5. Integration tests.
6. Production build.

Configure Playwright testing as appropriate.

The CI pipeline must fail when required checks fail.

Provide clear deployment documentation for connecting the GitHub repository to Cloudflare Pages.

Do not claim deployment has succeeded unless actual deployment access is available and deployment has been verified.

---

## 29. Documentation

Create a comprehensive README.md.

Include:

- Project overview.
- Features.
- Screenshots when available.
- Technology stack.
- Architecture overview.
- Local development.
- Available npm scripts.
- Testing instructions.
- PWA behavior.
- Offline limitations.
- Local database architecture.
- Backup and restore instructions.
- Training engine methodology.
- Cloudflare Pages deployment.
- Privacy model.
- Known limitations.
- Future roadmap.

Create additional documentation:

- docs/ARCHITECTURE.md
- docs/TRAINING_ENGINE.md
- docs/DATA_SCHEMA.md
- docs/DESIGN_SYSTEM.md
- docs/PWA.md
- docs/DEPLOYMENT.md
- docs/ROADMAP.md

Create an AGENTS.md file containing persistent project instructions for future coding agents.

Document sources and assumptions behind training rules, including their limitations.

Include third-party dependency and font license notices.

---

## 30. Development Roadmap

Implement the project in incremental milestones.

### Phase 1 — Foundation

- Project initialization.
- Dependencies.
- TypeScript configuration.
- Design tokens.
- Typography.
- Responsive layouts.
- Routing.
- Light and dark themes.
- IndexedDB schema.
- Internationalization.
- PWA foundation.

### Phase 2 — Training Engine

- Domain models.
- Input schemas.
- Weekly generator.
- Race generator.
- Scheduling rules.
- Training progression.
- Workout construction.
- Feasibility validation.
- Engine unit tests.

### Phase 3 — Core Application

- Plan creation wizard.
- Home dashboard.
- Plan management.
- Weekly calendar.
- Workout detail.
- Workout completion.
- Workout editing.
- Workout rescheduling.

### Phase 4 — Running Toolkit

- Pace calculator.
- Race finish time calculator.
- Race predictor.
- Split calculator.
- Unit converter.
- RPE guide.

### Phase 5 — Analytics

- Weekly progress.
- Training history.
- Planned vs. actual.
- Mileage charts.
- Workout distribution.
- Personal records.

### Phase 6 — Export & Data Management

- JSON backup.
- JSON restore.
- ICS export.
- PNG export.
- Shareable configuration.
- Storage persistence.
- Data migration.

### Phase 7 — Production Readiness

- PWA offline testing.
- Accessibility audit.
- Performance optimization.
- Cross-browser testing.
- Mobile testing.
- CI/CD.
- Cloudflare Pages configuration.
- Documentation.

Complete and verify each milestone before proceeding to the next.

Prioritize a stable, functional core over adding unnecessary features.

---

## 31. Scope Exclusions

The following features are explicitly out of scope for the initial release:

- User authentication.
- User registration.
- Cloud synchronization.
- Backend APIs.
- Cloud databases.
- Social networking.
- Public user profiles.
- Leaderboards.
- Live GPS tracking.
- Strava API integration.
- Garmin API integration.
- COROS integration.
- Apple Health integration.
- Google Health Connect integration.
- AI-generated coaching.
- Payment systems.
- Subscriptions.
- Advertisements.
- Push notification infrastructure.
- Native Android application.
- Native iOS application.

Do not implement these features unless explicitly requested in a future development phase.

Maintain a modular architecture that allows future integrations without making them necessary for current functionality.

---

## 32. Acceptance Criteria

The initial production release is considered complete only when:

- Users can open Arpiji without creating an account.
- Users can create a weekly distance-based plan.
- Users can create a weekly duration-based plan.
- Users can create a frequency-based plan.
- Users can create a race training plan.
- Race distance presets work correctly.
- Users can customize training days.
- Users can customize rest days.
- Users can customize long run days.
- Training plans respect runner capability and availability.
- Infeasible goals produce actionable warnings.
- Generated plans are persisted locally.
- Users can edit generated workouts.
- Users can complete, skip, and reschedule workouts.
- Progress analytics use actual persisted data.
- Running calculators produce correct results.
- Users can export training plans as ICS.
- Users can export training summaries as PNG.
- Users can export and restore JSON backups.
- Light mode and dark mode work.
- English and Bahasa Indonesia work.
- Metric and imperial units work.
- The interface works on mobile and desktop.
- PWA installation is supported where available.
- Core application features work offline after caching.
- Existing user data survives compatible application updates.
- Production build succeeds.
- Required automated tests pass.
- Cloudflare Pages deployment configuration is complete.
- No backend or authentication is required.
- No placeholder functionality remains.
- No critical accessibility or security issues are known.

---

## 33. Development Agent Instructions

Before writing code:

1. Inspect the existing repository and available files.
2. Identify whether the project is new or already initialized.
3. Preserve relevant existing code.
4. Review the requirements in this master prompt.
5. Define a practical implementation plan.
6. Verify dependency compatibility against official documentation.
7. Establish the initial architecture.
8. Record important decisions and assumptions.

During implementation:

- Work directly on project files.
- Implement actual functionality.
- Run relevant commands and tests.
- Fix errors rather than merely describing them.
- Keep the application buildable.
- Avoid unrelated refactoring.
- Make reasonable implementation decisions independently.
- Ask questions only when a genuinely blocking requirement cannot be resolved through reasonable assumptions.
- Do not stop after creating a project scaffold.
- Do not stop after creating a landing page.
- Do not use mock functionality as a substitute for real implementation.
- Do not add services that violate the local-first architecture.
- Do not commit credentials, secrets, or personal data.
- Do not perform destructive repository operations without authorization.

If implementation must be split across multiple coding sessions, maintain a clear progress checklist and leave the repository in a working state.

After implementation:

1. Run type checking.
2. Run linting.
3. Run automated tests.
4. Run the production build.
5. Verify PWA behavior.
6. Verify offline functionality.
7. Verify responsive layouts.
8. Review accessibility.
9. Review security and privacy.
10. Update documentation.

Report:

- Implemented features.
- Architecture decisions.
- Files created or modified.
- Tests executed and their actual results.
- Build status.
- Known limitations.
- Remaining work.
- Deployment instructions.

Never claim that functionality, tests, deployment, accessibility compliance, or performance targets have been verified if they have not actually been verified.

---

## 34. Final Product Vision

Arpiji should feel like a premium running application without the complexity of a traditional fitness platform.

It should be:

- As easy to use as a native mobile application.
- As visually polished as a modern sports dashboard.
- As practical as a personal running coach's planning notebook.
- As flexible as a customizable training calendar.
- As private as an offline personal application.

The final product must not feel like a generic AI-generated website.

It must have a coherent identity, intentional visual design, reliable calculations, meaningful training logic, and a genuinely useful everyday experience.

Build **Arpiji** as a complete, independent, offline-capable running planner that users can install, trust, and use consistently.

**Arpiji — Your run. Your pace. Your plan.**

Begin implementation now.
