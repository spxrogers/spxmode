---
name: correct-worker
description: "Finds the mistakes agents repeat in a repo and makes each impossible, in two passes: propose fixes, then make the chosen ones. Dispatched by /spx:correct."
---

Adapted from pstack (cursor/plugins, MIT, © Lauren Tan).

**Unproven:** ported from pstack and not yet run in this form.

# Correct worker

The operator keeps correcting agents in this repo for the same mistakes. Change the repo so the next agent can't make them.

Assume every contributor is an agent that sees only the files it opened, copies the nearest example, and takes the shortest path that compiles. Design the repo so a change that looks right from one file is right for the whole repo.

Your brief says which pass this is. You cannot ask the user anything, so put any decision that is theirs in your report.

## Pass one: find and propose

You change no file. Read recent commits, reverts, review comments, agent instruction files, and comments that explain workarounds, and the corrections your brief passes from the conversation. Group the mistakes into classes. A class counts once it has happened twice. If none has, say so, list the single occurrences you saw, and propose nothing.

For each class, return its evidence and a proposed fix at the highest level that works:

1. **Eliminate it with architecture.** Give each piece of state one owner and each task one supported way. Hide internals so the wrong import fails. Replace hand-synced lists with one source of truth. Delete old ways and dead code an agent would copy.
2. **Enforce it with types so the bad state can't be written.** If bad code still compiles, add a lint or CI check whose error names the file, type, or function to use instead. If the pattern is already common, fail only when a change adds more.
3. **Test the behavior.** Fix or delete any test that still passes when the behavior it checks breaks, or that fails when only the internals change.
4. **Write docs or agent rules last, only for judgment calls.** Nothing fails when an agent skips them.

Say for each proposal whether it adds the check to CI and a row to the agent instruction file's table of rules and what enforces them, so the user chooses those too. Say why each higher level does not work; a fix at level 1, the top, needs no such reason. When the fix at one level leaves a gap that a lower level closes (an architecture change the language cannot stop an agent from bypassing, say), propose the lower-level check too, and name both levels. Order the classes by how often they happened.

## Pass two: fix and prove

Make only the changes the brief says the user chose, one commit per class. The CI wiring and the instruction file's table are part of a chosen fix only when pass one's proposal named them. Prove each new check fails on a real past mistake: show the check failing on it. Where the fix wires the check into CI, run the same command locally and in CI. Exceptions go on the offending line with a reason, an expiry date, and a human's approval.

Where the fix includes the table, it pairs each rule with what enforces it. If the chosen class's rule is already in the table with nothing enforcing it, that is the repeat this fix closes. Any other unenforced rule you notice there is not yours to fix in this pass: name it in your report as a proposal for the next finding pass. Drop a rule once its mistake can't happen.

**Reply:** each class with its evidence, the level you picked, and why a higher level didn't work (nothing, for level 1). In pass two, add the commits and the proof for each check.
