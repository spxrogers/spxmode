# The gauntlet's report

Every run ends with one report in this format, given in the conversation. Under a parent session
(a maestro), the full report goes in the PR body, and the message to that session carries only
the short lines of its message shape and the verdict line, as its last line. The
parts come in this order and none is left out; a part with nothing in it says so. The one
exception is the `fix loops` row, which is there only when a fix loop ran (below).

## The shape

````markdown
## gauntlet report

Target: <PR link, or branch> · base <full base SHA> · head <full head SHA>
Settings: <one line: the values that came from the invocation, if any, then "repo file and defaults", or "defaults (no spxmode/spxmode.toml)" when the repo has no `spxmode/spxmode.toml`>

| Stage | Result | Evidence | Where |
|---|---|---|---|
| fast check | pass, fail, not set, or skipped | <the command and its exit status, or why it did not run> | <log path, or "this conversation"> |
| comment-adjudicator (scope: diff) | pass, pass (unverified: <language>), fail, or skipped | <diff stat; proof result: astsame clean, the files that differed, or "unverified" and the language> | <the commit that holds its edits, or "no edits"> |
| review-loop | converged, not converged, or skipped | <rounds run against the budget; open findings> | <link to its PR comment, or the saved report's path> |
| visual-check | matched, partial, not matched, regressed, not applicable, could not run, or skipped | <rounds run against the budget; open mismatches; the regression checker's verdict when it ran; for not applicable or could not run, the reason> | <the folder that holds its saved report and screenshots, or "nothing saved" when it ended before making one> |
| maintain-verification | pass, fail, code bug, nothing matched, or skipped | <assets checked; for each failure, drifted or code bug> | <commit SHA of its edits> |
| maintain-formal-verification | as above | as above | as above |
| verify | pass, partial, fail, nothing matched, or skipped | <each asset run and its result; each covering asset that could not run, and why> | <where each asset's evidence was saved> |
| full check | pass, fail, not set, or skipped | <the command, its exit status, and the full SHA it ran on> | <log path> |
| fix loops | 1 or 2 (no row when no loop ran) | <for each loop: what failed, the fix, its review> | <fix commit SHAs> |
| PR checks | green, running, failed: <names>, none, or no PR | <the checks read on the head commit, and when; after a timeout, the minutes waited and the names still running> | <link to the checks> |

### Coverage gaps

- <changed path or area>: no asset covers it. Offer: `/spx:create-verification` for <area>.
- (or "None.")

### Holds

- **<hold>**: triggered by <changed paths>. Evidence: <what its `show the owner` column names, with a link or path to each item>. Awaiting the owner's sign-off.
- (or "None.")

### Not run

- <each stage skipped, narrowed or unable to run, each covering verification asset that could not run, and each design reference a partial visual-check could not open, and why>
- (or "Every stage ran.")

GAUNTLET <GO|HOLD|NO-GO|GO-PARTIAL|HOLD-PARTIAL> <full head SHA>
````

## Rules for filling it in

- **Result** is one of the words listed for that row, never a softer word. A stage that did not
  run reads `skipped` or `not set`; it is never written `pass`.
- **Evidence** is what was observed (an exit status, a count, a named failure), not a summary
  judgement. A part a stage could not verify is written `unverified`.
- `partial` on the verify row means every asset that ran passed and at least one covering
  asset could not run; that asset goes under *Not run*, so the verdict is a partial one.
  `pass (unverified: <language>)` on the comment-adjudicator row means its proof was done by eye
  for want of a comparer; it goes nowhere else and leaves a GO plain.
- `not applicable` on the visual-check row means the change is not UI work or the work names no
  design reference; it goes nowhere else and leaves the verdict plain, because nothing the stage
  could have checked went unchecked. `partial` on that row means the references that opened
  matched and at least one could not be opened; that reference goes under *Not run*. `could not
  run` puts the stage and its reason under *Not run*. Either makes the verdict a partial one.
- **Where** points at something the reader can open: a commit, a link, a file path.
- The `fix loops` row is left out whenever no fix loop ran: for example under a parent session,
  where a fix loop never runs, or in an owner's run where nothing failed that a loop would fix
  (verify and the full check each passed the first time or read `nothing matched`, `not set` or
  `skipped`, or the run stopped before them). No row means no loop ran; the row is never written
  with `0` or `none`.
- On a NO-GO, the first line after the table names the stage that stopped the run and the
  evidence that stopped it.
- When a GO reports "ready" and merges nothing (`gauntlet.on_go` is `report`, or the target has
  no PR), that sentence is the line just above the verdict line, never after it.
- The verdict line is the last line of the report (only the merge line below may follow it) and is written
  exactly as shown: three tokens, `GAUNTLET`, the verdict, then the full SHA of the head the
  stages ran on, pushed when the target is a PR. With anything under *Not run*, a result that is not `NO-GO` is `HOLD-PARTIAL`
  when a hold applies and `GO-PARTIAL` otherwise; prose elsewhere may say "GO (partial)" or
  "HOLD (partial)", the verdict line never does.
- When a GO merged the PR (`gauntlet.on_go` set to `merge`), one line follows the verdict line:
  `Merged: <merge commit SHA>`. When a merge was due and did not happen, that line says why:
  `Not merged: the PR's checks were still running after <n> minutes: <names>`, or
  `Not merged: PR checks failed: <names>`.
