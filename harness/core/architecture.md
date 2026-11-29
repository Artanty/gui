# Architecture (one root: ~/server/gui)

gui = the shared UI component library MFE remote of the Angular Module
Federation platform: it ships form elements (input, select, …) as native
web components so other MFEs can use them without Angular coupling.
Element config/design can be updated without rebuilding consumers
(runtime loading; root README "v2: в рантайме").

## Layout

- `web/` — the MFE remote "gui" (Angular 22, NgModule, webpack MF). Port 4209.
  - `src/app/gui/` — the library:
    - `components/_remotes/` — the Angular components behind the web
      elements (see `features/web-components.md`; includes
      `product-card`, which is NOT registered as an element).
    - `_exposed/` — everything consumers reach through MF `./Exposed`:
      `gui-directive-body.ts`, `gui-service.ts`, `gui-utils.ts`,
      `custom-elements-map.constant.ts`, `define-custom-element.ts`.
    - `services/`, `models/`.
  - `src/app/test-api/` — dev playground module, route `''` →
    TestApiComponent. Currently NOT imported by AppModule (commented out).
  - `src/assets/configs/remote.json` — host-consumed remote config
    (`event_bus_hooks`, `interceptors`); both empty here.
  - `src/main.ts` → dynamic import `bootstrap.ts` (MF requirement) →
    `platformBrowserDynamic().bootstrapModule(AppModule)`.
  - `app.module.ts` — provides `EVENT_BUS` (`BehaviorSubject`) and
    `HOST_NAME='GUI'`, imports `GuiModule` (element registration happens
    in its constructor).
- `web-new/` — shadcn-style UI kit workspace (Angular 22 standalone +
  Tailwind v4). Plain app, NO Module Federation. See
  `features/web-new-ui-kit.md`.
- `music-ui/`, `audio-ui/`, `vibe/` — clean-room Angular 22 rewrites of
  external music-UI libraries (MusicUI components, cutoff/audio-ui
  controls, rit3zh/Vibe app UI), ports 4211/4212/4213. Same scaffold as
  web-new; plain apps, NO Module Federation. See `features/lib-ports.md`
  for scope, APIs, and workspace gotchas.
- `harness/` — this knowledge base.

## Stack / MF contract (web/)

- Angular 22.3.0 (upgraded from 17 on 2026-11-28), TS ~6.0.3,
  `@angular-architects/module-federation` ^22 +
  `@angular-builders/custom-webpack`, rxjs ~7.8, typlib ^0.0.6.
- **Zoneless** (2026-11-28): zone.js removed from polyfills and deps;
  `platformBrowser().bootstrapModule(AppModule)` +
  `provideZonelessChangeDetection()` in AppModule. Rendering of
  HTTP-driven state is restored by the app-wide
  `zoneless-http-tick.interceptor.ts` (`appRef.tick()` after each
  response settles).
- `angular.json`: builder `@angular-builders/custom-webpack:browser`,
  `customWebpackConfig: webpack.config.js`, output `dist/gui`,
  `preserveSymlinks: true`.
- `webpack.config.js`: MF name `gui`, filename `remoteEntry4209.js`,
  publicPath hardcoded `http://localhost:4209/`,
  `chunkLoadingGlobal 'webpackJsonp_gui'`; exposes `./GuiModule`,
  `./Component` (GuiComponent), `./Exposed`; shared singletons
  `@angular/*` (`strictVersion: true`), `rxjs`, `typlib`; Dotenv plugin on
  `./.env` (`safe: true` → a local `.env` must exist).
- tsconfig `paths`: `@shared` → `../../shared/web/src/app/shared/index.ts`
  (OUTSIDE this repo), `rxjs` → `../../shared/web/node_modules/rxjs`
  (dual-type fix, see `incidents/26-07-14_rxjs-dual-type.md`); app include
  also pulls `../../contracts/*.ts` and
  `../../shared/web/src/process-env.d.ts`.

## Commands

- web: `cd web && npm run start -- --port 4209` (web/README shows it
  without the `--`; the `--` form is the reliable one), `npm run build` →
  `dist/gui`, `npm run run:all` = MF dev server.
- web-new: `cd web-new && npm start` (ng default :4200), `ng build`,
  `ng test` (vitest).
- music-ui / audio-ui / vibe: `npm start` (ports 4211 / 4212 / 4213),
  `ng build`. NOTE: each workspace root needs the hidden
  `.postcssrc.json` for Tailwind v4 utilities (see features/lib-ports.md).

## Env (web/.env — git-ignored, required)

Used at runtime via `process.env`: `PROJECT_ID`, `NAMESPACE` (bus
addressing — GuiComponent's listener filters `to === PROJECT_ID@NAMESPACE`).
UPPER_SNAKE_CASE only (rules.md rule 0).

## Platform registry (host-side facts, distilled from the pre-harness root
AGENTS.md — not verifiable inside this repo; re-check in ../host when
touching them)

| Remote | MF key | Port | Path (from host) | Preloaded | Purpose |
|---|---|---|---|---|---|
| host  | —      | 4222 | `web`          | —   | shell: loads remotes, routes, auth, bus |
| gui   | `gui`  | 4209 | `../gui/web`   | Yes | this repo — shared UI library |
| note  | `note` | 4206 | `../note/web`  | No  | keywords/tags feature |
| au    | `au`   | 4204 | `../au/web`    | Yes | authentication |
| doro  | `doro` | 4201 | `../doro/web`  | No  | pomodoro timer |
| tik   | `tik`  | 4219 | `../tik/web`   | Yes | SSE / ticket system |
