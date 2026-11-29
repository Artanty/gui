# web (kit) — shadcn-style UI kit workspace

> Renamed 2026-11-29: `web-new/` → `web/` (the old MF remote "gui" moved to
> `web-v1/`). Paths below use the current names.

## What

`web/` (added 2026-11-28 as `web-new/`, commit `a68e851`): a shadcn/ui-style
component kit as a standalone Angular 22 workspace with Tailwind v4.
Since 2026-11-29 it is ALSO a webpack MF remote: name `web`, port 4210,
`remoteEntry4210.js`, exposing `./StyleKit` — hex tokens + `ui-*` custom
elements for NON-Angular consumers (the drum /builder page consumes it via
vanilla-JS MF; see that repo's Tools/importer/builder_page.py).

## Stack

Angular 22.3.0 standalone (`app.ts`/`app.config.ts`/`app.routes.ts`),
`@angular-builders/custom-webpack:browser` (switched from esbuild
`@angular/build` for MF on 2026-11-29), Tailwind v4 via
`@tailwindcss/postcss`, `class-variance-authority` + `clsx` +
`tailwind-merge` (cn() in `src/app/lib/utils.ts`), prettier, vitest
(`ng test`), `@angular/elements`.

## Primitives (`web/src/app/lib/ui/`)

`button`, `input`, `label`, `select`, `switch`, `checkbox`, `badge`,
`card`, `dropdown-menu` (re-exported by `index.ts`).

## Theme system (`web/src/app/lib/theme/`)

- `ThemeService` (`providedIn: 'root'`) owns signal state: `mode`
  (light/dark), `tokens` (19 design tokens per mode, `TOKEN_NAMES` in
  `presets.ts`), `radius`, `activePresetName`.
- An effect applies everything as inline CSS custom properties on
  `<html>`, toggles the `dark` class, and persists to localStorage
  `webnew-theme` (restored on construction).
- Presets live in `presets.ts` (`NEUTRAL` is the default; each preset has
  light+dark token sets and an oklch swatch for the configurator).

## StyleKit expose (`web/src/app/style-kit/`)

- `theme.ts` — `getTheme()` (19 tokens both modes via the kit's own
  oklch→hex `toHex`, radius, fonts, spacing), `onThemeChange(cb)` (effect
  on the ThemeService signals), `applyPreset(encoded)` (the "Copy link"
  `?preset=` base64url payload — cross-origin localStorage can't be
  shared, so this is how a kit-tuned theme reaches a consumer),
  `setMode(mode)`. Uses `createApplication()` (headless bootstrap, no
  root component) so root services resolve inside a foreign page.
- `elements.ts` — thin `@Component` wrappers (content is input-driven,
  NOT ng-content: Angular Elements instantiates on createElement, so
  children appended later are never projected) → `createCustomElement` →
  `ui-button`, `ui-input`, `ui-label`, `ui-select`, `ui-switch`,
  `ui-checkbox`, `ui-badge`, `ui-card`, all idempotent.

## Demo

`components/showcase` + `components/theme-configurator`, routed via
`app.routes.ts`. Layout (in `app.html`): full-width builder (no
max-width container), showcase sections in a responsive grid — 1 col
default, 2 at `md`, 3 at `xl`, 4 at `2xl`; theme configurator is a fixed
340px sticky right column (from `lg`).

## Open

Role of web (kit) vs web-v1 (gui elements remote) — replacement for the
web-component library, or a parallel design system feeding it later — is
not recorded anywhere — ask when it matters.
