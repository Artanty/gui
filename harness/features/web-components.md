# Web components (the gui library, web/)

## What

Shared UI form elements exposed as native web components
(`@angular/elements`), so consuming MFEs render them with zero Angular
coupling. Registered set (7):

| Tag | Source (`web/src/app/gui/components/_remotes/`) | ElementsMap keys |
|---|---|---|
| `gui-select` | `select/select.component.ts` | `SELECT__SELECT_ONE` |
| `gui-toggle` | `toggle/toggle.component.ts` | `INPUT__RADIO` |
| `gui-input` | `input/input.component.ts` | `INPUT__TEXT`, `INPUT__PASSWORD` |
| `gui-button` | `button/button.component.ts` | `BUTTON__SUBMIT`, `BUTTON__BUTTON` |
| `gui-input-color` | `input-color/input-color.component.ts` | `INPUT__COLOR` |
| `gui-input-number` | `input-number/input-number.component.ts` | `INPUT__NUMBER` |
| `gui-dropdown` | `dropdown/dropdown.component.ts` | `DIV__DROPDOWN` (obs$ support added 2026-01-31) |

`product-card/product-card.component.ts` exists in `_remotes` but is NOT
registered as an element. The map also references cross-remote elements
defined by the au remote: `DIV__USER_AVATAR` → `au-user-avatar`,
`DIV__USER_ACCESS_LIST` → `au-user-access-list`, `DIV__USER_SELECTOR` →
`au-user-selector`.

## Two registration paths (both must be kept in sync — hard-rules.md)

1. `GuiModule` constructor (`gui.module.ts`): on import, registers all 7
   via `createCustomElement` + `customElements.define` (no dedup check).
2. `_exposed/define-custom-element.ts` → `defineCustomElements(injector)`:
   idempotent (`customElements.get` check), exported via `./Exposed` for
   hosts/consumers.

Both create a child injector providing `'componentName'` (PascalCase
class name, consumed by the components) and derive the tag name
mechanically: strip `Component` suffix → camel→kebab → prefix `gui-`.

## How consumers get elements

- The consumption protocol (resource request → `GuiDirectiveBody` →
  `ElementsMap` → `customElements.get`) lives in
  `core/bus-protocol.md`.
- Host has a declarative `[gui]` directive (`<input gui type="text">`
  becomes `gui-input`); note carries its own wrapper under
  `components/_remote/web-component-wrapper/gui.directive.ts`.

## Decisions behind it

- Defining elements happens via the exposed module because the main
  module needs to use the components directly (root README).
- The directive-body flow was moved INTO this remote
  (`b759092`, 2025-09-27 "move gui-directive to gui remote mvp done") —
  gui owns the rendering logic instead of the host.
