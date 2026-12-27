# Cloudflare Pages

1. Push this repository including package-lock.json to your GitHub account. Select the main branch for production.
2. Connect the repository in Cloudflare Pages. Choose React (Vite), project root /, Node 24 via .node-version, build command npm run build and output directory dist. No application secrets are required.
3. Verify a preview URL before promoting it. Open /plans/new directly, load /manifest.webmanifest and /sw.js and check their content types. Inspect the CSP and cache headers. Vite preview does not emulate Pages response headers.
4. Load a full plan, then disable networking after a successful worker install. Reopen a deep link and check the offline UI, export and restore. In a second deployment, check that the update action is voluntary and logged workouts persist on the same origin.

Pages serves existing static files first and falls back to the app for unknown routes when there is no top-level 404.html. Avoid a catch-all rewrite in _redirects because it can return HTML for scripts, icons and social previews. public/_headers permits local worker and font resources and in-memory export URLs, restricts framing, and separates immutable hashed assets from the service worker. Pages previews and production have different origins and therefore separate local diaries.

GitHub Actions runs npm ci, type checking, lint, Vitest, production build and Playwright. The workflow does not publish to an external account.

References include [Vite deployment](https://vite.dev/guide/static-deploy.html), [Cloudflare Pages routing](https://developers.cloudflare.com/pages/configuration/serving-pages/) and [Vite PWA](https://vite-pwa-org.netlify.app/guide/).
