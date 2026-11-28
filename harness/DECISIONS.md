# DECISIONS — gui

<!-- harness/DECISIONS.md is the LIVE session log (plan → result per
     session, newest first). Layered knowledge lives in harness/core/,
     harness/features/, harness/incidents/ — see harness/INDEX.md. -->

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
