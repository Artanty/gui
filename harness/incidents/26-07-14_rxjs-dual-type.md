# rxjs dual-type issue (fixed 2026-07-14)

**Symptom:** dual-type errors — rxjs values/types from the gui remote
didn't match the host's (two physical rxjs copies end up in the MF build;
identity checks like `instanceof` fail across copies).

**Root cause:** `web/` resolved `rxjs` from its own `node_modules` while
the rest of the platform resolved the shared workspace copy → two copies
of what must be an MF singleton.

**Fix:** commit `b5fa44d` — `web/tsconfig.json` `paths` redirect
`rxjs` / `rxjs/*` to `../../shared/web/node_modules/rxjs`, so everything
compiles against one physical copy. The redirect must stay as long as
rxjs is a shared MF singleton (`core/hard-rules.md`).
