# Interface

Semantic variables live in src/styles.css. The original orange marks actions with dark type. A deeper orange on light surfaces and a lighter orange on dark surfaces keep text legible. Workout hues in src/training.css supplement explicit names and statuses.

Inter handles controls and tabular figures. Barlow Condensed emphasizes daily goals and totals. Both latin WOFF2 files are bundled. Lucide supplies all app icons. The wordmark is uppercase italic Barlow Condensed set as SVG text (ARPIJI). Run npm run assets or node scripts/icons.mjs to regenerate install icons and chevrons from Lucide.

The phone layout uses safe-area-aware bottom navigation. Fields become columns at 38rem and desktop navigation starts at 54rem. Calendar rows switch to a seven-column grid on wider views. Dialogs use the native top layer. The list and rescheduling form remain available to keyboard users. Each chart has a data alternative. Reduced motion disables transitions.
