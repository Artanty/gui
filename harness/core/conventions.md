# Conventions

- **Logging:** use `dd()` (shared debug utility), not `console.log`
  (legacy `console.log` remains in GuiModule's constructor).
- **Naming:** files kebab-case, types/classes PascalCase; DB columns
  snake_case (no DB in this repo).
- **Bus identity:** `projectId@namespace` (`note@web`, `gui@web-host`).
- **Env naming:** UPPER_SNAKE_CASE only — cross-project rule 0
  (../know/entries/rules.md).
- **Dev ports:** host 4222, gui 4209, note 4206, au 4204, doro 4201,
  tik 4219.
- **Shared singletons (never double-load):** `@angular/core`,
  `@angular/common`, `@angular/router`, `rxjs`, `typlib` (plus the other
  `@angular/*` pinned in webpack.config.js).
- **Custom element tags:** kebab-case `gui-*` (the hyphen is an HTML
  custom-element requirement; the bus derives the owning remote from the
  first segment of the tag).
- **Tests:** none in web-v1/ (jasmine/karma deps are legacy; `*.spec.ts`
  are excluded from compilation). web (the kit, ex-web-new) has vitest
  scaffolding (`ng test`).
