# DECISIONS — gui

<!-- harness/DECISIONS.md is the LIVE session log (plan → result per
     session, newest first). Layered knowledge lives in harness/core/,
     harness/features/, harness/incidents/ — see harness/INDEX.md. -->

## Fix Randomize no-op + commit layout changes (2026-11-28)

User: "1. commit changes. 2. i click on 'randomize' and nothing happens".

### Progress (done)
1. Committed `eae0083` — web-new full-width builder + responsive showcase
   columns + harness session notes.
2. Randomize bug → `incidents/26-11-28_randomize-no-op-neutral.md`: the
   old `buildRandomHue` only re-hued token strings; on the chroma-0
   NEUTRAL palette that is visually a no-op (proved live: tokens changed
   to `oklch(0.922 0 206)`, same gray). Fix: `randomize()` now uses
   `tintedPreset` (exported from presets.ts); deleted `buildRandomHue`.
   Verified: click yields `oklch(0.75 0.14 315)`. User's theme state
   restored to NEUTRAL dark after testing. Fix uncommitted.

## web-new builder: full width + responsive showcase columns (2026-11-28)

User: "make builder full width, also display more 'column' on wide screens".

### Planned steps
1. `web-new/src/app/app.html`: drop `mx-auto max-w-6xl` from header/main/
   footer containers (keep side padding, bump on md/xl); convert the
   `<app-showcase>` host from `flex flex-col gap-8` to a responsive grid.

### Progress (done)
1. Containers → `px-4 md:px-6 xl:px-8` (no max-width); showcase host →
   `grid grid-cols-1 gap-8 items-start md:grid-cols-2 xl:grid-cols-3
   2xl:grid-cols-4` (`items-start` = natural card heights).
2. Verified in the in-app browser: main `max-width: none`; 4 cols at
   1720px, 3 cols at 1366px, 1 col restored at 549px; theme configurator
   column unchanged (340px, sticky). Uncommitted.

## Commits + pull + run web-new (2026-11-28)

User: "1. commit local changes 2. make git pull and resolve conflicts 3. run web-new app".

### Planned steps
1. Commit the working tree (two concerns → two commits): web/ zoneless
   migration, web-new @angular/cdk dependency.
2. `git pull origin master`, resolve conflicts if any.
3. `npm install` + `npm start` in web-new; verify it serves.

### Progress (done)
1. `7ef34f9` migrate web to zoneless change detection; add http tick
   interceptor (angular.json polyfills emptied, zone.js dropped from
   package.json, `platformBrowserDynamic`→`platformBrowser`,
   `provideZonelessChangeDetection()` + `zoneless-http-tick.interceptor.ts`
   wired as HTTP_INTERCEPTORS entry). `1afcbd7` add @angular/cdk
   dependency to web-new.
2. Pull: "Already up to date" — no conflicts; local branch is ahead by 3
   commits (push not requested).
3. web-new: `npm install` clean (0 vulnerabilities), `ng serve` — bundle
   128.54 kB, serves HTTP 200. Port 4200 was busy → Angular auto-bumped
   to **4210** (http://localhost:4210/).
4. Distilled the zoneless fact into core/architecture.md + a rendering
   gotcha in core/gotchas.md.

## Convert knowledge base to harness v2 (2026-11-28)

User: "implement harness v2 (from ../know) in gui project."

### Planned steps
1. Distill the root knowledge (pre-harness AGENTS.md, root README,
   web/README, git history) into `harness/core/` + `harness/features/` +
   `harness/incidents/`, verifying every fact against the code (the old
   AGENTS.md predates the Angular 22 upgrade).
2. `harness/INDEX.md` listing every file; empty `tasks/` created.
3. Replace root AGENTS.md with the `rules:` block delegating to
   `../know/entries/rules.md` + `harness/INDEX.md` (nothing
   project-specific).
4. Commit the reorg as its own commit (checklist step 5).

### Progress (done)
1. `core/` (5): architecture.md, bus-protocol.md, conventions.md,
   gotchas.md, hard-rules.md. `features/` (2): web-components.md,
   web-new-ui-kit.md. `incidents/` (1): 26-07-14_rxjs-dual-type.md (from
   commit b5fa44d). No data-model.md — no DB in this repo.
2. Verified against code: Angular 22.3.0 (old AGENTS.md said 17); MF
   exposes/ports/webpack config; ElementsMap; both element-registration
   paths; ThemeService/tokens in web-new.
3. Corrections vs the old AGENTS.md: the tag is `gui-input-number` (it
   said `gui-number`; ElementsMap + the naming rule say gui-input-number);
   `EVENT_BUS_LISTENER`/`EVENT_BUS_PUSHER` are LOCAL tokens defined in
   GuiComponent, not typlib exports; the test-api module is currently NOT
   imported by AppModule; product-card exists but is not registered as an
   element.
4. Open question: role of web-new/ vs web/ (replacement or parallel
   design system) is not recorded anywhere — decide when it matters.
5. Root README.md left in place (its content distilled into
   core/bus-protocol.md); no root DECISIONS.md existed.
