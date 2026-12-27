# PWA behavior

Use npm run build then npm run preview. Vite development mode does not install the production worker. Localhost works for development. Hosted installs require HTTPS.

Workbox precaches HTML, scripts, styles, fonts, manifest, PNG and SVG assets including lazy routes. Use the app once online until the initial cache completes. An offline visit before the first successful cache may fail. The browser may evict site data. The worker never persists training history. Request persistent storage and download regular JSON backups in Settings.

The install button is conditional on browser support. On iOS use Safari Share and Add to Home Screen. The platform can decline installation or persistence. An available update offers a reload with confirmation. Save edits before reloading.

The offline Playwright test waits for a controlling worker, cuts network access, reloads, creates a race plan and verifies calendar, image and JSON export, sharing, restore and calculator behavior. A native install prompt, OS shortcuts and upgrade from a previous live deployment require separate device checks.
