# Hard rules

- **Shared singletons must stay singletons:** `@angular/*`, `rxjs`,
  `typlib` are `singleton: true` in webpack.config.js — never introduce a
  second copy (rxjs dual-type bug: `incidents/26-07-14_rxjs-dual-type.md`).
- **Every new gui element must be registered twice:** in
  `GuiModule._componentsToElements` AND in
  `_exposed/define-custom-element.ts` `componentsToElements` (the two
  registration paths), plus an `ElementsMap` key if it should be
  form-renderable. Tag naming is mechanical: strip `Component`,
  camel→kebab, prefix `gui-`.
- **`./Exposed` export surface is a public API:** host and remotes import
  `directive`, `getCustomElement`, `isRemoteLoaded`, `buildCustomElName`,
  `waitForWebComponent`, `ElementsMap`, `defineCustomElements`,
  `GuiUtils` via MF — never remove/rename without checking consumers.
- **MF identity is load-bearing:** MF name `gui`, `remoteEntry4209.js`,
  port 4209, `chunkLoadingGlobal 'webpackJsonp_gui'` — renaming any of
  them requires the host's registry to change too.
