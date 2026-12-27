# Architecture

Arpiji is a static React application. Vite builds route chunks and Workbox precaches them, including the chart and PNG code. No account, API, environment secrets, analytics or hosted database are required.

- App.tsx connects the router, live Dexie query, device language, document theme and error boundary. Settings use IndexedDB. Zustand holds transient messages and the install prompt.
- src/features contains the home and plan dashboards, the wizard, the workout dialog, progress, tools, exports and settings. The native dialog provides focus containment. Moving an entry by pointer and changing its date both open a confirmation form.
- src/ui.tsx contains shared controls and an adapted shadcn/ui button using Radix Slot, CVA and Tailwind. Dictionary keys type-check across English and Indonesian in src/locales.
- src/engine only receives domain values. Generation precedes persistence. IDs and timestamps are assigned in src/database, never inside the generator.
- src/services validates backup graphs, shares a profile-free configuration and writes iCalendar files. The dedicated image surface includes only schedule and aggregate values.

The live query reads a consistent snapshot of all five tables. It favors simple joins for a personal diary. Revisit this choice with measured larger histories. Indexed queries serve mutations and plan-specific operations. A single transaction covers replacement, activation and regeneration. Multiple tabs see committed changes, but concurrent editing has no collaborative conflict resolution.
