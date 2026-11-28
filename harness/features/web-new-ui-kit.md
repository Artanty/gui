# web-new — shadcn-style UI kit workspace

## What

`web-new/` (added 2026-11-28, commit `a68e851`): a shadcn/ui-style
component kit as a standalone Angular 22 workspace with Tailwind v4.
Plain app — NO Module Federation, not consumed by the platform yet; it is
the design-system workspace parallel to `web/`.

## Stack

Angular 22.3.0 standalone (`app.ts`/`app.config.ts`/`app.routes.ts`),
`@angular/build` (esbuild), Tailwind v4 via `@tailwindcss/postcss`,
`class-variance-authority` + `clsx` + `tailwind-merge` (cn() in
`src/app/lib/utils.ts`), prettier, vitest (`ng test`).

## Primitives (`web-new/src/app/lib/ui/`)

`button`, `input`, `label`, `select`, `switch`, `checkbox`, `badge`,
`card`, `dropdown-menu` (re-exported by `index.ts`).

## Theme system (`web-new/src/app/lib/theme/`)

- `ThemeService` (`providedIn: 'root'`) owns signal state: `mode`
  (light/dark), `tokens` (19 design tokens per mode, `TOKEN_NAMES` in
  `presets.ts`), `radius`, `activePresetName`.
- An effect applies everything as inline CSS custom properties on
  `<html>`, toggles the `dark` class, and persists to localStorage
  `webnew-theme` (restored on construction).
- Presets live in `presets.ts` (`NEUTRAL` is the default; each preset has
  light+dark token sets and an oklch swatch for the configurator).

## Demo

`components/showcase` + `components/theme-configurator`, routed via
`app.routes.ts`. Layout (in `app.html`): full-width builder (no
max-width container), showcase sections in a responsive grid — 1 col
default, 2 at `md`, 3 at `xl`, 4 at `2xl`; theme configurator is a fixed
340px sticky right column (from `lg`).

## Open

Role of web-new vs web/ (replacement for the web-component library, or a
parallel design system feeding it later) is not recorded anywhere — ask
when it matters.
