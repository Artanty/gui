# Project Context

## Architecture Overview

This is a **Micro-Frontend (MFE) platform** built with Angular 17 and Webpack Module Federation. The system is organized as a host shell that dynamically loads feature remotes at runtime.

```
┌─────────────────────────────────────────────┐
│  host (port 4222) — Shell / Orchestrator    │
│  Loads remotes, routes, auth, event bus     │
├──────────────┬──────────────────────────────┤
│  note (4206) │  gui (4209)                  │
│  Keywords UI │  Shared UI component library │
│  feature MFE │  (buttons, inputs, selects)  │
└──────────────┴──────────────────────────────┘
```

All projects live under `/Users/artyomantoshkin/server/`.

## MFE Registry

| Remote | Key  | Port | Path                        | Preloaded | Purpose                    |
|--------|------|------|-----------------------------|-----------|----------------------------|
| gui    | `gui`| 4209 | `../gui/web`                | Yes       | Shared UI component library|
| note   | `note`| 4206| `../note/web`               | No        | Keywords/tags feature      |
| au     | `au` | 4204 | `../au/web`                 | Yes       | Authentication             |
| doro   | `doro`| 4201| `../doro/web`               | No        | Pomodoro timer             |
| tik    | `tik`| 4219 | `../tik/web`                | Yes       | SSE/Ticket system          |

## Communication Mechanisms

### 1. Module Federation (static code sharing)
- Angular core, RxJS, and `typlib` are **shared singletons** across all remotes
- Host dynamically loads each remote's webpack entry script (`remoteEntry*.js`) via `<script>` tags
- Host extracts Angular modules and adds routes to the router at runtime

### 2. Event Bus (`typlib` library)
- A `BehaviorSubject<BusEvent>` shared via Angular DI tokens: `EVENT_BUS`, `EVENT_BUS_LISTENER`, `EVENT_BUS_PUSHER`
- Events are addressed as `projectId@namespace` (e.g. `note@web-host`, `gui@web`)
- Key events:
  - `ASK_ROUTER_PATH` / `ROUTER_PATH` — router sync between host and remotes
  - `ASK_REMOTE_RESOURCE` / `REMOTE_RESOURCE` — fetching directive classes from gui
  - `ASK_BACK_URLS` / `ANSWER` — backend URL discovery
  - `ADD_REMOTES` → `ADD_REMOTES_DONE` → `SET_REMOTES_CONFIGS_DONE` → `AUTH_DONE` — host lifecycle
  - `REGISTER_COMPONENTS` / `RENDER_COMPONENTS` — remote component rendering

### 3. Web Components (UI element sharing)
- Angular components are wrapped as native custom elements via `@angular/elements`
- Host has a `[gui]` directive that declaratively renders remote web components
- Flow: Host loads `gui` remote → consuming MFE uses `<input gui type="text">` → host's `[gui]` directive asks bus for `gui-directive` resource → gets `GuiDirectiveBody` → replaces placeholder with `gui-input` custom element
- GUI web components: `gui-button`, `gui-input`, `gui-select`, `gui-toggle`, `gui-input-color`, `gui-number`, `gui-dropdown`

### 4. Remote Configuration (`remote.json`)
- Each remote serves `assets/configs/remote.json` with:
  - `event_bus_hooks` — trigger-action patterns the host wires up
  - `interceptors` — HTTP interceptor rules (e.g. auto-inject auth headers)

## Host (`host/web`)

**Tech:** Angular 17 (NgModule), TypeScript 5.2, Webpack Module Federation via `@angular-architects/module-federation` v17, SCSS, `ngx-build-plus`

**Startup sequence:**
1. `src/main.ts` → dynamic import of `bootstrap.ts` (required for Module Federation)
2. `bootstrap.ts` → `platformBrowserDynamic().bootstrapModule(AppModule)`
3. `AppModule` creates event bus, pushes `ADD_REMOTES`
4. `AppComponent` reacts to bus lifecycle: loads remotes → fetches configs → auth → navigate to `/home`

**Key services:**
- `DynamicLoaderService` — loads remote webpack containers at runtime
- `RemoteConfigService` — fetches `remote.json` and wires interceptors
- `BusEventStoreService` — in-memory event deduplication store
- `ChromeMessagingService` — cross-browser extension messaging
- `RouteTrackerService` — persists route to sessionStorage

**Browser Extension:** Build output doubles as Chrome/Firefox/Safari extension. Background worker polls FAQ backend for unanswered tickets.

**Commands:**
```bash
cd web && npm start     # dev server on :4222
cd web && npm run build # builds to dist/web-host (also extension dist)
```

## GUI (`gui/web`)

**Purpose:** Shared UI component library. Provides form elements as **native Web Components** so other MFEs can consume them without tight Angular coupling.

**Exposed via Module Federation:**
- `./GuiModule` — registers all 7 web components
- `./Component` — standalone component with event bus providers
- `./Exposed` — `GuiDirectiveBody` class, `defineCustomElement`, `getService`

**Web components registered:**
`gui-button`, `gui-input`, `gui-input-color`, `gui-number`, `gui-select`, `gui-toggle`, `gui-dropdown`

**Key file:** `src/app/gui/_exposed/gui-directive-body.ts` — the class that consuming MFEs instantiate to render remote UI elements.

**Commands:**
```bash
cd web && npm start     # dev server on :4209
cd web && npm run build # builds to dist/gui
```

## Note (`note/web`)

**Purpose:** Keywords (colored tags) management — CRUD operations and sharing/access control (Read, Write, Admin, Owner levels).

**Exposed via Module Federation:**
- `./Component` → `NoteComponent`
- `./NoteModule` → full feature module with routes

**Key files:**
- `src/app/note/components/keyword/keyword.service.ts` — HTTP service, backend on port 3216
- `src/app/note/components/_remote/web-component-wrapper/gui.directive.ts` — `[gui]` directive for rendering remote UI elements
- `src/assets/configs/remote.json` — declares backend URL and auth header interceptors

**Backend API** (separate service, port 3216): POST endpoints at `/keywords/list`, `/keywords/create`, `/keywords/update`, `/keywords/delete`, `/keywords/share`, `/keywords/unshare`, `/keywords/users/list`

**Commands:**
```bash
cd web && npm start     # dev server on :4206
cd web && npm run build # builds to dist/note
```

## Key Conventions

- **Logging:** use `dd()` (debug utility), not `console.log`
- **Naming:** files kebab-case, types PascalCase, DB columns snake_case
- **Event bus identity:** `projectId@namespace` format (e.g. `note@web`, `gui@web-host`)
- **Dev ports:** host=4222, gui=4209, note=4206, doro=4201, au=4204, tik=4219
- **Shared deps (singletons):** `@angular/core`, `@angular/common`, `@angular/router`, `rxjs`, `typlib`
- **No tests** currently in host, note, or gui
