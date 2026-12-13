---
name: gauntlet
description: Use to take a change (a pull request, a branch or the current diff) through every check the repo has, one stage after another, and end in a verdict (GO, HOLD or NO-GO, or a partial GO or HOLD when a stage was skipped) on a named commit. Its stages are other spx skills (comment-adjudicator, review-loop, visual-check, the two maintain-verification skills, verify) between the repo's fast and full check commands. Use when the owner says "run this through the gauntlet", optionally "merge on GO" or "without <stage>", or when a maestro's reviewer brief tells its reviewer to read this skill's file and follow it.
---

# gauntlet

**House rules.** If the repo has `spxmode/spxmode.toml`, read it, and read `spxmode/gauntlet.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

**Start check.** Start this skill only on a clear ask, because it is costly or it changes things. A clear ask is one of: the user asks for it by name, as `/spx:gauntlet` or in plain words; a parent session's brief names it; another spx skill runs it as one of its steps. A plain-words ask is as good as the slash command: never tell the user to type the command instead. If you are here for any other reason (the description seemed to fit, or the ask could mean something smaller), ask the operator once whether this skill is what they want, name the cheaper option if there is one, and wait for the answer. The operator is the user, or the parent session when there is one.

**Usual asks.** "Run this through the gauntlet", "gauntlet PR 12", "gauntlet it, merge on GO", a maestro's reviewer brief. A by-name ask always starts, whatever the change's size. In doubt: an ask that does not name the gauntlet, such as "is this ready?" or "check this", especially when the change is tiny or docs-only. For those, ask, and offer the repo's fast check or a single review pass as the cheaper option.

**Unproven:** new in this form.

`/spx:gauntlet [target]` takes a change through everything needed for confidence to merge, and ends in one report and one verdict line. The target is a PR, a branch, or the current diff; with none named, the current branch's PR, else the current branch. The verdict names a commit, so the current diff must be committed on a branch first: if it has uncommitted changes, ask the owner before committing them. Under a parent session (a maestro, or any session that started this run) the target is always a PR: never commit an uncommitted diff there, since there is no owner to ask; report it to that session instead.

It runs in the main session and orchestrates; each stage is another skill. To run a stage, read that skill's `SKILL.md` in this plugin's `skills/<stage>/` folder and follow it, with the target, the base commit (the merge base with the target's base branch) and anything the stage needs below. Following an invoker's `SKILL.md` means dispatching its worker as it says. A gauntlet run is the clear ask each stage's start check wants: no stage asks before starting. A skill invocation that fails never makes a stage "could not run": read the file and follow it. Each stage reads its own house-rules file; this skill does not pass them on.

**Commit and push each stage's edits.** After a stage that edits files (stage 2, stage 5, and each fix in the fix loop), commit those edits on the target's branch before the next stage starts, one commit per stage with a message naming the stage, and push it when the target is a PR. review-loop and visual-check commit and push their own fixes, visual-check pushing by this same rule. The verdict's SHA is the head the stages ran on, pushed when the target is a PR.

Settings: `gauntlet.fast_check`, `gauntlet.full_check`, `gauntlet.on_go`, `gauntlet.pr_check_wait_minutes`. Holds come from this repo's `spxmode/gauntlet.md` (*Holds*, below).

## Stages, in order

1. **Fast check.** Run `gauntlet.fast_check`: a quick command, such as a lint, so cheap failures surface before the slow stages. The repo's full suite does not run here.
2. **comment-adjudicator, scoped to the diff.** Invoke `/spx:comment-adjudicator` with `scope: diff`, the base commit, and the commit the stage starts from (the head before this stage's edits), which its proof compares against. It runs first on purpose: stale or conflicting comments stall reviews, and tidy comments save review rounds. In this mode its scope is the hunks the diff changed and their enclosing functions, plus any comment elsewhere in those files that the change made false. It still proves that only comments and strings changed; its own independent review and its own full check are skipped, because stages 3 and 7 cover them.
3. **review-loop**, to convergence: `/spx:review-loop` on the target. A run that ends without converging (a report to the owner instead) is a failed stage, under a parent session too: the run ends NO-GO and the loop's report goes up with it, so the question of more rounds reaches the owner through the parent. A gauntlet run is the explicit invocation of the review loop and its mandate: do not ask before starting it, and do not offer an alternative to it (such as a single pass for a non-code PR). Pass as the mandate the gauntlet's target and the request that started this gauntlet run, in the words of the user or the parent session.
4. **visual-check**, until what the change renders matches its design references: `/spx:visual-check` on the target, passing the target, the base commit and the request that started this gauntlet run, in the words of the user or the parent session. A gauntlet run is its clear ask: do not ask before starting it, and do not offer a cheaper option. The stage decides for itself whether it applies. `not applicable` (the change is not UI work, or the work names no design reference) is not a failure and not a skipped stage: the row gives the reason and the verdict stays plain. `could not run`, and `partial` (a clean run on the references that opened, with at least one that did not), go under *Not run* and make the verdict a partial one, because a plain GO would promise a comparison that did not happen. `not matched` and `regressed` are a failed stage, under a parent session too: the run ends NO-GO and the stage's report goes up with it. The stage fixes its own findings and commits them, pushing when the target is a PR, under a parent session too. It posts no PR comment of its own under the gauntlet, because the gauntlet's report carries its row. Keep the folder where it saved its report and screenshots; the row names it and holds show it. A run that ended `not applicable`, or `could not run` before it made a folder, saved nothing, and the row's reason stands there.
5. **maintain-verification and maintain-formal-verification**, for the verification assets whose `covers` match the diff. Read the index (`INDEX.md` in the folder `verification.dir` names) to find them and to find the coverage gaps (below). Each maintain skill brings its assets back in line and says, for each failure, whether the asset drifted or the code has a bug.
6. **verify**, for those same assets, `drive` and `formal`: `/spx:verify <names>`. Keep where it saved its evidence (screenshots, video, model-checker output); holds show it.
7. **Full check.** Run `gauntlet.full_check`, the repo's whole suite, once, on the final commit. It runs again only through the fix loop (*Stops*), on that loop's new head.

An unset `gauntlet.fast_check` or `gauntlet.full_check` does nothing. Never infer a command from the repo (a Makefile, a `package.json` script, a CI file, or an instruction file such as `CLAUDE.md` or `AGENTS.md`): the stage's report row reads `not set`, so a GO never implies a suite ran when none did. An unset check is not a skipped stage.

No asset covering the diff is not a failure either: stages 5 and 6 report that nothing matched, and the changed areas go under coverage gaps.

## Stops

- A stage that fails ends the run as **NO-GO**, naming the stage and the evidence, except a failure the fix loop below repairs.
- A maintain pass that concludes "the asset did not drift, the code has a bug" is a **NO-GO**, standalone or under a parent: the pass's job is the asset, and it found the code wrong, which is the product code's author's fix, not this run's.
- **The fix loop, when the owner ran the gauntlet.** A fix made after the review, for a failed verification or a red full check (this session makes it, on the target's branch), goes back through `/spx:review-loop` as a review of that fix, then stage 6 and stage 7 again. The fix loop does not rerun visual-check (stage 4): the fix answers a failed verification or a red full check, and the review loop is its review. The loop exists so a small slip does not cost a whole rerun. There are at most two loops: if verify or the full check still fails after the second, the run ends as NO-GO, with what each loop tried.
- **No fix loop under a parent session.** There a failed verification or a red full check ends the run as NO-GO with the failure, and the parent sends it back to the builder: the session that reviews does not write the product code. review-loop (stage 3) and visual-check (stage 4) still fix their own findings under a parent.

## Coverage gaps

A gap is a changed non-test source path that no verification asset's `covers` matches; test files do not count as changed areas. Each gap is listed in the report, with an offer to run `/spx:create-verification` for it. The gauntlet never creates an asset itself, and a gap does not change the verdict.

## Holds

A repo lists its holds in `spxmode/gauntlet.md`, as a table:

| hold | paths | show the owner |
|---|---|---|
| A label, such as `ui` | The paths or globs that trigger it | The evidence to show, such as the screenshots and video the `drive` verifications captured, the visual check's screenshots and report, or the migration and what reads the changed columns |

A hold whose paths match a changed file applies. A hold never stops a stage from running. It changes a clean result from GO to **HOLD**, and the report shows the evidence its `show the owner` column names, until the owner signs off in the conversation. A NO-GO stays a NO-GO.

## The PR's own checks

Some repos gate pull requests with hosted CI; others run their suite in the session as `gauntlet.full_check`. So read the checks on the PR's head commit as well. The report always carries a `PR checks` row, whatever `gauntlet.on_go` is: `green`, `running`, `failed: <names>`, `none` (the PR has no checks configured), or `no PR` (the target is a branch or the current diff). With `no PR` nothing is ever merged: a GO reports "ready". The row does not change the verdict; it decides whether a merge may happen. When no merge is due, read the checks once, at the end, and do not wait.

Before any merge:

- **Any check running:** wait for it. Subscribe to the PR's activity where the session can; otherwise read them again at intervals: start from how long these checks usually take, if the host shows it; otherwise read every few minutes; never more often than once a minute. Give up after `gauntlet.pr_check_wait_minutes`: merge nothing, stop waiting, and report in plain words that the PR's checks were still running after that many minutes, naming each one still running.
- **All green, or the PR has none (`none`):** merge.
- **Any check failed:** do not merge. Report which checks failed, and ask the owner what to do.

**Hard rule:** never merge over a running or failed check.

## Verdict and merge

Write the report in the format of [report.md](report.md): one row per stage, the `PR checks` row, coverage gaps, holds with their evidence, then the verdict line, exactly:

```text
GAUNTLET <GO|HOLD|NO-GO|GO-PARTIAL|HOLD-PARTIAL> <full head SHA>
```

Always exactly three tokens, the SHA last: the full SHA of the head the stages ran on, pushed when the target is a PR, copied from git. A maestro reads this line and checks its SHA against the PR's head. `GO`: every stage ran and passed and no hold applies. A plain GO promises that every verification asset that covers the diff actually ran and passed. `HOLD`: the same, with a hold applying. `NO-GO`: a stage failed. `GO-PARTIAL` and `HOLD-PARTIAL`: as `GO` and `HOLD`, but a stage, or a verification asset that covers the diff, was skipped or could not run, or visual-check ended `partial` (below). The report's prose may say "GO (partial)" or "HOLD (partial)"; the verdict line uses the tokens.

**Skipped stages.** The owner can skip or narrow a stage at invocation ("gauntlet without review-loop", "verify only the checkout asset"). The report names each stage that did not run, or ran narrowed, and why. A visual-check that reads `not applicable` is not a skipped stage and is not named there, because nothing it could have checked went unchecked. A stage that could not run at all is named the same way, with the reason, and so is a verification asset that covers the diff and could not run (a missing secret, no emulator), and a design reference a `partial` visual-check could not open: a GO would promise it ran. With any such stage, a NO-GO stays NO-GO, a run with a hold applying is `HOLD-PARTIAL`, and any other is `GO-PARTIAL`. A maestro does not take a partial verdict as a GO by itself: its gate says when a passed device check or the owner's sign-off lets a `GO-PARTIAL` through, and a sign-off never opens it for `HOLD-PARTIAL`.

**Hard rule:** never report a stage that did not run as passed. A part a stage could not verify is written as unverified in its row.

One unverified part leaves a GO plain: comment-adjudicator's proof done by eye because no comparer ships for that language. Its row reads `pass (unverified: <language>)`, and the run can still be `GO`, because the review loop and the full check run after it and would catch a slip.

**What a GO does.** With `gauntlet.on_go` set to `report`, a GO reports "ready" and merges nothing. With `merge`, only the exact verdict `GO` merges, through *The PR's own checks* above, with the method the repo's host settings allow (squash where there is a choice), passing the full head SHA as the expected head so the host refuses the merge if the head moved. Never merge on `HOLD`, `GO-PARTIAL`, `HOLD-PARTIAL` or `NO-GO`, and never with `no PR`; a `HOLD` the owner signs off is merged only if the owner then asks for it, through the same checks.

**Hard rule:** never merge when another session started the run (a maestro or any parent session), whatever `gauntlet.on_go` says: report the verdict line to that session, which is the merger.
