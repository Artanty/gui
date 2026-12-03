# AGENTS.md

rules: /Users/artyomantoshkin/server/know/entries/rules.md

Project knowledge lives in the seer knowledge base (migrated from harness
files 2026-12-04): call MCP `seer_search` BEFORE work (goals tagged
`src:gui`), distill decisions/fixes via MCP `seer_save` after.

CRITICAL local rules: MF singletons (@angular/*, rxjs, typlib) never load
twice; new gui-* elements register in BOTH registration paths + ElementsMap;
./Exposed is a public API; dev server must run on port 4209.

seer MCP transport errors (ENOTFOUND/EAI_AGAIN/timeout) are transient
*.twc1.net DNS flakiness — retry up to 3x before concluding anything.
