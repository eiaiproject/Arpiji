# Arpiji interface verification

Anti Slop review for the running planner. PASS below records source checks and the local scenarios listed here. It does not certify WCAG conformance or installation in every operating system. Native install and upgrade prompts depend on conditions outside the scripted browser runs.

## Hard gate

| Rule | Result | Evidence |
| --- | --- | --- |
| R-02 | PASS | Source scan of src found no em dashes. The two dictionaries per message use direct verbs. |
| R-03 | PASS | Playwright compares scroll width with viewport width at 320, 390, 768, 1024 and 1440 pixels. Dark wizard also runs at 360. |
| R-17 | PASS | The home date comes from the local calendar. Metrics are sums of stored plans and logs. |
| R-18 | PASS | No testimonials or avatars. |
| R-23 | PASS | The owner chose Lucide assets. The brief supplies typography, colors and four destinations. |
| R-24 | PASS | The four main links route to Home, Plan, Progress and Settings. Each tool has a direct link. |
| R-25 | PASS | Measured contrast ratios include 5.37 for primary button text, 5.53 for muted text on light tint and 6.46 for dark-theme accent on tint. Axe checks cover navigation, tools and the wizard. |
| R-26 | PASS | Plan, settings and tool controls have working actions. See the interaction record. |
| R-27 | PASS | Async loading status, empty plan/log states, field validation, import errors, route fallback and opening error boundary are present. |
| R-28 | PASS | No FAQ. |
| R-32 | PASS | Keyboard test uses Tab and Enter in the wizard and Escape in the workout dialog. Focus outlines remain visible. |
| R-33 | PASS | Behavior and CSS are source files. Build tooling generates install icons, license notices and compiled assets. |
| R-34 | PASS | Reload test persists dark theme, changes to light, then system. Dark mobile wizard also gets an axe scan. |
| R-35 | PASS | Production build and local browser record below. Browser-controlled prompts remain conditional. |
| R-36 | PASS | Privacy text explains hosting and storage risks. Race outcomes are estimates. |
| R-37 | PASS | DESIGN.md sets identity, visual rhythm, motion and decision hierarchy from the original brief. |
| R-38 | PASS | Data-free routes invite an action or show an empty state. No preloaded runs or fictional people. |
| R-39 | PASS | Buttons and links use native elements. Labels, status messages, lang, landmarks, zoom, focus and reduced motion are implemented. |
| R-40 | PASS | Sized inline Lucide vectors, local font files, heading font preload, fixed chart height, lazy routes and no external scripts. |

## Purpose

| Rule | Result | Reason |
| --- | --- | --- |
| R-01 | PASS | Solid ink panel separates the day's decision. No gradient or glow. |
| R-04 | PASS | The requested Lucide set connects Activity to the diary, Route to planning, CalendarDays to the schedule and Timer to pace. |
| R-06 | PASS | Barlow Condensed fits clock figures. Inter supports long forms and the two languages. |
| R-07 | PASS | Plain background separates content from controls. |
| R-08 | PASS | Chevrons show a destination, a disclosure or a week direction. |
| R-09 | PASS | Completion states use words in the schedule. No promotional badges. |
| R-10 | PASS | Solid panels keep text readable. |
| R-12 | PASS | Rules and surface contrast separate entries. |
| R-13 | PASS | No glowing elements. |
| R-14 | PASS | Planner and tool links are compact lists. The primary action gets its own space. |
| R-19 | PASS | Short color feedback responds to a control. Chart animation is disabled. |
| R-22 | PASS | Route comes from Lucide. No extra illustration library. |

## Liveliness

- PASS. ENERGY 2, RHYTHM 2 and MOTION 1 are recorded in DESIGN.md.
- PASS. The large heading and compact calendar contrast with quiet settings forms.
- PASS. The daily action, wizard question or tool result leads its screen.
- PASS. Open gutters separate planning from tools. Rows tighten around comparable values.
- PASS. Orange calls attention to the current action. Secondary surfaces remain neutral.
- PASS. Repeated condensed stopwatch figures and the pulse mark tie the schedule to its exports.
- PASS. The design read preceded interface implementation.

## Craft and consistency

| Rule | Result | Evidence |
| --- | --- | --- |
| C-1 | PASS | DESIGN.md explains type, color, navigation and spacing. |
| C-2 | PASS | Browser workflows verify mutations after interaction and reload. |
| C-3 | PASS | The empty home offers planning and tools. An active plan replaces it with today's work. |
| C-4 | PASS | Pointer, keyboard, responsive, dark-theme and offline cases run in tests/e2e. |
| C-5 | PASS | No fabricated activity, endorsements or outcomes. |
| R-05 | PASS | Training tasks determine layout. No promotional page sections. |
| R-11 | PASS | Controls, panels and progress tracks have distinct radii. |
| R-15 | PASS | Actions name the result, including Generate plan and Download backup. |
| R-16 | PASS | The dictionaries describe goals and tasks without marketing claims. |
| R-20 | PASS | Local week selection, RPE, workout steps and actual-versus-planned distances identify a runner's diary. |
| R-21 | PASS | System default and explicit light and dark preferences persist. |
| R-29 | PASS | One orange accent and neutral surfaces, with labeled workout colors. |
| R-30 | PASS | The original wordmark and Lucide assets use no third-party fitness branding. |
| R-31 | PASS | Choices are documented in DESIGN.md and docs/DESIGN_SYSTEM.md. |

## Interaction record

- Home and navigation. Brand and Home open the dashboard. Plan lists plans. Progress opens filters. Settings opens preferences. Language switches locally. Create training plan opens the six-step wizard. Weekly and race shortcuts enter the target step.
- Wizard. Goal selection changes the inputs. Back keeps preferences. Rest on race day blocks submission. Changing availability clears the conflict. Next opens review. Generate persists the plan. The edit path preserves logged work during regeneration.
- Schedule. Previous, next and current week change the range. List and Calendar switch format. Drag and grip open the date form. A mandatory rest date fails. A free date succeeds. Edit updates distance. Restore returns the prescription. Logging survives a reload. Undo and Skip change status.
- Plan actions. Rename changes the heading. Duplicate produces a separate plan. Activate selects it. Archive and Restore change its state. Confirmed deletion removes that copy.
- Progress. All time exposes recorded data. View data opens the table. Add result creates a record. Delete removes it after confirmation.
- Tools. Finish time responds to a custom distance. Race prediction calculates from a recorded time. Split strategy updates the split table. Unit conversion changes a mile to km. RPE guide renders ten levels. Pace calculation works offline.
- Settings. Dark, light and system themes, language, miles, kilometers and week start persist. Profile save survives a reload. Backup downloads JSON. Import previews counts. Merge retains existing plans. Replace restores a cleared diary.
- Sharing. Copy link writes a fragment with permission. Download plan settings opens review via JSON. Calendar export produces all-day and timed events. The image exporter downloads nonuniform square, story and landscape PNGs at the expected dimensions.
- Platform-dependent paths. The PWA listens for browser install and service-worker update events. Native OS installation, home-screen shortcuts and real deployed updates are pending device verification. See docs/ROADMAP.md.

## Local results on 27 December 2026

Type checking, lint and build passed. Vitest passed 29 tests in six files. Playwright passed ten cases, eight in Chromium and one weekly planning workflow each in Firefox and WebKit. The history test edits a completed log from Progress. Malformed links and JSON show error messages. npm audit --omit=dev reported zero known production vulnerabilities at the time of the run.

Lighthouse 13.9.1 on the local production home route measured performance 94, accessibility 100, best practices 100 and SEO 100. FCP was 0.8 s, LCP 2.7 s, total blocking time 160 ms and CLS 0. The performance result is one point short of the target. Retest on the production host. These measurements cover one page and one local browser configuration.
