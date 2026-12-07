# The ledger

One ledger per run: the maestro's memory outside its own context. It is written as things happen, never reconstructed at the end. The backend is `maestro.ledger`, a repo default the owner can override for the run.

## Fields

The same fields in every backend, in this order.

**Header:** the run id, the repo, the date the run started, and the go as the owner gave it, verbatim.

**One line per child**, devices and sub-agents included:

| session | role | item | pr | head | state |
|---|---|---|---|---|---|
| the session's id or name (for a sub-agent, its label) | `builder`, `reviewer`, `investigator`, `planner`, `lead`, `device` | the item's number and outcome in a few words | the PR, or `none` | the full head SHA last checked, or `none` | one state, below |

States: `briefed`, `building`, `in review`, `asking` (a question is open), `blocked`, `at gate`, `held` (waiting on the owner's sign-off), `merged`, `relayed` (a report-only item, delivered), `archived`. The line also says, while true, `owns branch`: the session that is the branch's one writer right now. The line also keeps `last message`: the last message taken from that session, as its word, `pr:`, `head:`, `check:`, `needs:` and, for a `QUESTION`, its `question:` text, so a duplicate can be told from news ([messages.md](messages.md)). When the session is archived, the line also keeps `descendants`: the id of every session found under it (SKILL.md, *The loop*, step 6), each archived with it, or `none`; while a descendant blocks the archive, the line names it and says what it is still doing. A lead replaced at hand-over keeps the line; only `session` changes, and `last message` is cleared. It is also cleared when the maestro tells a lead to push before a hand-over.

**Open questions for the owner:** each question not yet answered, one per line, with the item it blocks.

**Rulings:** the owner's words, verbatim, each dated, with what they rule on. Typed words and picked options are kept apart ("picked: *Squash in order* (recommended)"; "typed: 'land the docs fix first, the rest can wait'"). A ruling that relaxes a hard rule for this run says so.

**Spend:** spend so far against `maestro.spend_ceiling`, as read, with when it was read; or `not readable: the owner is monitoring`.

## Backends

### `file`

For a run that should leave no trace. A Markdown file in the session's scratchpad directory, `maestro-ledger-<run id>.md`, never in the repo and never committed. The maestro rewrites it whole on every change. It does not survive the session's machine being replaced, so the maestro says so at kickoff.

### `issue`

For a quick look from a phone. One pinned issue per run, titled `maestro ledger: <run id>`. Where the session cannot pin an issue, the fallback is to give the owner its link at kickoff and in the first update. The body is the whole ledger, rewritten whole on each change, never appended to, so the issue always reads as the current state. Comments are not used.

On a public repo the issue is public, Rulings included. The maestro says so at kickoff and, if the owner still wants it, keeps anything private out of it.

### `artifact`

For dashboard check-ins on larger runs. A private artifact page whose rows live in the artifact's own database, so the maestro updates a row in place instead of republishing the page (in Claude Code, the `ArtifactData` tool, after the page declares the database capability). One collection per section: `children` (one document per child, carrying every field its line carries in the other backends: the six columns, `owns branch` while true, `last message`, and `descendants`), `questions`, `rulings`, `spend`, and a `run` document for the header. The page reads them and draws the four sections.

**Unproven:** the `artifact` ledger, including whether the page shows the rows as intended and whether a session on the owner's own computer can read it.

## Recovery

For all three backends: after a compaction, or on any doubt about where the run stands, the maestro re-reads the ledger before acting, not its own summary. Where the ledger and memory disagree, it trusts the ledger and git (the PR heads and main's history on the host) over memory, and corrects the ledger from git where git shows something newer. A report that repeats what a child's line already records is a duplicate and is ignored ([messages.md](messages.md)).
