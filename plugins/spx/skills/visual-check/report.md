# The final report

Every run of `/spx:visual-check` ends in one report, whatever its result, given in the
conversation. Standalone on a PR it is also posted as one new comment on the PR, never an edit
to the PR body or to an earlier report, unless the result is `not applicable`. Under the
gauntlet it posts no comment, because the gauntlet's report carries its row.

The report has a fixed first line and a fixed last line, so the gauntlet and a script can find
it and read how it ended. Everything between is for a person with none of the run's context.

## The shape

````markdown
## visual-check report

**Target:** PR #128 (`feature/billing-page`) · **Start:** `<full start SHA>` · **Head:** `<full head SHA>`

**References.** Used: <each reference, and what it is>. Could not open: <each one, and what is
needed to open it>, or "none".

**Checked.** <each screen and journey in scope, with its viewports>. No reference covers:
<changed UI that no reference shows, which was not checked>, or "none".

**Rounds.** <n> of a budget of <m>. <one line per round: its SHA, its tally, what was fixed>

**The judge.** <the verdict as the loop read it, the judge's line when the two differ, its
reasoning in two to four lines, and what followed>

**The regression check.** <`REGRESSION: CLEAN` or `REGRESSION: FOUND`, per dispatch; each
finding, the audit's verdict on it with the evidence, and the fix made>

**Open mismatches.** <each BLOCKER, ISSUE or NIT left open, with its screen, the reference, the
measured difference and why it is open>, or "none".

**Screenshots.** <the folder that holds this report as `report.md`, `shots/before/`,
`shots/round-<n>/` and `shots/after/` (and `shots/after-2/` after a second regression
dispatch), the checker reports and the round tables>

VISUAL-CHECK MATCHED <full head SHA>
````

- **The first line is exactly `## visual-check report`**, with nothing before it. Whatever the
  session's own rules add to a comment (an attribution footer) goes above the last line.
- **The parts come in this order**, each one present. **The judge** is left out when the run
  never reached the round gate, and **The regression check** when the stage made no edit or
  ended `not matched` (the check runs only before a pass): a missing part then means "did not
  run", and a reader does not have to wonder. `shots/after/` exists only when that check ran. When
  a run ends `regressed` with no verdict from the checker, this part gives the error and the
  commits the stage made in its place.
- **Rounds** are copied from the saved `round-<n>-table.md` files, and severities carry their
  colours ([`progress.md`](progress.md)).
- **A result with no rounds** (`not applicable`, `could not run`) keeps the heading, the
  target line and the last line, and says in one or two lines which test of the order failed
  and how that was decided: the change is not UI work, the work names no reference, no
  reference opened, or the app, the screenshots or the sub-agents were out of reach.
- **Open mismatches** includes one awaiting the owner's answer, with the question, and every
  NIT not fixed at the exit. An unopened reference is never described as matched.
- **Screenshots** are named by folder. They stay outside the worktree and are never committed,
  so the report says where they are and does not embed or link them as repo files.

## The results

The word is used in the report's prose and in the gauntlet's row; the token in the last line.

| Result word | Token | Meaning | In the gauntlet |
|---|---|---|---|
| `matched` | `MATCHED` | A round had no BLOCKER or ISSUE after the audit, and the regression check was clean or not needed. | stage passed |
| `partial` | `PARTIAL` | As `matched`, on the references that opened; at least one reference could not be opened. | passed, and the unopened reference goes under *Not run*: the verdict is partial |
| `not matched` | `NOT-MATCHED` | The rounds, and the extension if granted, ended with a BLOCKER or ISSUE open; or the judge refused. | failed stage: NO-GO |
| `regressed` | `REGRESSED` | The regression checker's second `FOUND` survived the audit; or, once the stage had edited, it could not finish checking its own fixes (a launch one repair did not restore, or screenshots or sub-agents lost). | failed stage: NO-GO |
| `not applicable` | `NOT-APPLICABLE` | The change is not UI work, or the work names no design reference. | not a skipped stage: the verdict stays plain |
| `could not run` | `COULD-NOT-RUN` | No reference could be opened, the app could not be launched, or the session cannot take screenshots or dispatch sub-agents. | goes under *Not run*: the verdict is partial |
| `skipped` | (gauntlet row only) | The owner said "gauntlet without visual-check". | as any skipped stage |

A first `REGRESSION: FOUND` whose every finding the audit rejected counts as clean. The report
then says so under **The regression check**, with the evidence for each rejection, because a
reader who sees `FOUND` beside `matched` needs to know why both are true.

## The last line

**`VISUAL-CHECK <TOKEN> <full head SHA>`**, always three tokens, as the last non-empty line of
the report and of the PR comment. The token is one of the six in the table. The SHA is the full
head the report describes, copied from git and never typed from memory, so a reader or a script knows
which build the result describes. The gauntlet takes the result word for its row and does not
compare this SHA with its own verdict's: that one names the head the gauntlet ended on, which is
a later commit whenever a later stage commits.
