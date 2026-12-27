# Local data

Dexie opens IndexedDB database arpiji. See src/engine/model.ts for the exact Zod schemas. Version 2 adds records and a compound plan/date index to v1, fills preference defaults and validates migrated settings.

| Store | Keys | Contents |
| --- | --- | --- |
| plans | UUID, status, updated | Name, generation version, timestamps, config with profile snapshot, week boundaries, phases, warnings |
| workouts | UUID, planId, date, [planId+date] | Scheduled session, structured steps, original for reset, notes, skip state |
| logs | workout UUID, planId, date | Actual performance, RPE, optional heart rate, notes, local completion date, timestamp |
| records | UUID, date | Explicitly entered results. Fastest per entered distance is displayed |
| settings | prefs | Profile, language, units, theme, week start, training defaults and install dismissal |

A completed log wins over skipped/rescheduled status. The original prescription remains available on the workout. Regeneration retains logged rows, including completed history outside the new schedule. They remain accessible under Progress. Permanent deletion removes the plan and its logs. Personal records are independent entries.

Calendar dates are local YYYY-MM-DD, timestamps are UTC ISO instants. Distance is in meters and elapsed time in seconds. Presentation converts to kilometers or miles. UUIDs use the browser crypto API on a secure origin.

Backups use a versioned JSON envelope with exportedAt and every store. Restore checks keys, dates, references, session totals and single-active status. Merge adds entire unseen plans and new independent records by ID. Existing plans, logs and preferences win. Replace clears and writes in one transaction after confirmation. Files are limited to 10 MiB. Config JSON and URL fragments omit notes, profiles, logs and IDs. They open review using the recipient's current profile.
