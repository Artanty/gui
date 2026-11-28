# Gotchas

- **Zoneless rendering trap (web/):** since the zone.js removal
  (2026-11-28) only HTTP-driven state is re-rendered automatically (the
  global tick interceptor). Component-local async work that is NOT
  HTTP-driven (timers, sockets, promises) needs explicit signals /
  `markForCheck`.
- **webpack.config.js singleton versions are stale:** after the Angular
  22 upgrade (2026-11-28) the shared singletons still declare
  `requiredVersion: '17.0.5'` (`strictVersion: true`). Works today, but
  these strings are the first suspect when MF sharing conflicts appear.
- **The build reaches outside the repo:** `@shared` alias →
  `../../shared/web/src/app/shared/index.ts`; tsconfig include pulls
  `../../contracts/*.ts` and `../../shared/web/src/process-env.d.ts`;
  rxjs is redirected to `../../shared/web/node_modules/rxjs`. A bare
  checkout of this repo alone will NOT build; `preserveSymlinks: true`
  matters for these paths.
- **web/.env must exist** (dotenv-webpack `safe: true`; git-ignored). It
  provides runtime `process.env.PROJECT_ID` / `NAMESPACE` for bus
  addressing — without them the GuiComponent listener matches nothing.
- **Port 4209 is hard-wired:** webpack `publicPath
  http://localhost:4209/` and `remoteEntry4209.js` — starting the dev
  server on another port breaks the MF contract (pass the port
  explicitly: `npm run start -- --port 4209`).
- **tsconfig.app.json include must cover `src/**/*.ts`** — it once
  didn't and sources silently dropped out of compilation (fixed
  2026-07-15); `*.spec.ts` are excluded on purpose.
- **The pre-harness root AGENTS.md said Angular 17** — stale since the
  22 upgrade; the harness files are now the source of truth.
