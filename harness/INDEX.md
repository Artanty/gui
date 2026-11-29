# harness/ — the working knowledge of this project

Four layers, load ONLY what a task needs (never read everything):

- `core/` — always-true facts: architecture, bus protocol, conventions,
  gotchas, hard rules. Read the relevant one when a task touches that
  area.
- `features/` — one file per feature: what it does, where the code lives,
  the decisions behind it. Read before changing that feature.
- `incidents/` — one file per field bug: symptom → root cause → fix.
- `tasks/` — queued tasks not yet started: one file per task; kept until
  the task is done, then it can be moved into DECISIONS/archives,
  `features/`, or `core/`.
  Filename = the keywords. Before ANY task: `ls tasks/ incidents/
  features/` and grep filenames for the task's keywords; read only the
  matches.

The live session log stays in harness/DECISIONS.md (plan → result per
session); old sessions distill into incidents/ when DECISIONS.md is
shrunk.

## core/
- `architecture.md` — layout, stack, MF contract, commands, ports, env,
  platform registry.
- `bus-protocol.md` — typlib event bus, event names, remote.json
  contract, GuiDirectiveBody flow.
- `conventions.md` — naming, logging, bus identity, ports, singletons,
  tests.
- `gotchas.md` — stale singleton versions, out-of-repo build deps, .env,
  hard-wired port 4209.
- `hard-rules.md` — the rules that must not be broken.

## features/
- `web-components.md` — the 7 `gui-*` elements, registration paths,
  ElementsMap, consumers.
- `web-new-ui-kit.md` — web-new shadcn-style kit: primitives, theme
  service, relation to web/.
- `lib-ports.md` — music-ui (:4211) / audio-ui (:4212) / vibe (:4213)
  clean-room Angular rewrites + workspace gotchas (Tailwind .postcssrc,
  viewChild ElementRef, svg-namespace hosts).

## incidents/
- `26-07-14_rxjs-dual-type.md`
- `26-11-28_randomize-no-op-neutral.md`

## Cross-project
Shared rules (DECISIONS workflow, git/commits, feat naming):
`/Users/artyomantoshkin/server/know/entries/rules.md`. Guides:
`/Users/artyomantoshkin/server/know/entries/`.

## DECISIONS.md
The LIVE session log (plan → result per session, newest first). Keep
small; distill old sessions into harness/ and shrink.
