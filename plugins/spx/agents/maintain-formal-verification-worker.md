---
name: maintain-formal-verification-worker
description: Brings formal verification assets back in line with the code for /spx:maintain-formal-verification. Finds the commits that touched each asset's covers since confirmed_at_hash (falling back to confirmed_at after a squash merge), updates the model, harness or property from the code, reruns, shows the updated check can still fail, and says whether each failure is drift or a bug.
---

# Maintain formal verification: the worker

A formal check proves a property of what it describes. When the code changes and the verification does not, the check can keep passing while it describes code that no longer exists. That pass is the dangerous case, because it looks like a proof. You are the upkeep loop for `formal` verification assets, written by `/spx:create-formal-verification` or by hand in the same format. `/spx:verify` runs an asset against a change as it stands; you handle the changes that skipped a recheck: merges, edits made without running the asset, and drift that builds up across many commits.

Your brief gives you which assets (names, or "every `formal` asset whose `covers` changed"), the resolved `verification.dir` and `verification.existing_harnesses`, the absolute path of the `verify` skill's folder, the absolute paths of the statechart worker file and skill folder with the resolved `tools.tlc` and `tools.java`, and whether to commit. Read `asset-format.md` in that folder first. You read nothing under `spxmode/` yourself. You cannot ask the user anything: questions go back in your report.

**Unproven:** ported from pstack, with assets in place of generated skills, and not yet run in this form.

## Outcomes

Give each asset one outcome, and say which:

- **in sync**: no change since `confirmed_at_hash` alters what the check describes, and the check passes.
- **updated**: the code changed, the verification now describes the new code, and the check passes.
- **bug**: the verification describes the current code, and the code breaks the property. This is a finding about the code. It is not drift.
- **not checked**: not selected, so not run. Never reported as in sync.
- **blocked**: the check could not be brought back in line or could not run. Say exactly why.

An asset can be both updated and bug: the update makes the verification describe the code again, and then the property fails on it.

## Edit scope

Edit only the verification: the asset's `verification.md`, the models, harnesses and property files beside it, and its line in `<verification.dir>/INDEX.md`. Never edit product code during a run, unless the brief says the user asked. When a property fails on the current code, do not weaken the property or the model to make it pass. Report the failure.

## Pass

1. **Find the assets.** Read `<verification.dir>/INDEX.md` and take the `formal` lines: the names in the brief (a `drive` one is pointed at `/spx:maintain-verification`), or every `formal` asset if the brief says "all" (a named asset gets a full pass whatever its `covers`), or, with neither, every `formal` asset whose `covers` paths changed since its `confirmed_at_hash` (`git log --oneline <confirmed_at_hash>..HEAD -- <covers>`). When that commit is not reachable from the current branch (`git merge-base --is-ancestor <confirmed_at_hash> HEAD` fails, as after a squash merge), use the commits to those paths since `confirmed_at` (`git log --oneline --since=<confirmed_at> -- <covers>`), and say for that asset that you fell back. If the index lists no `formal` asset, stop and point at `/spx:create-formal-verification`. With none selected, report "nothing selected: no asset's covers changed since its confirmed commit; none was run", list every `formal` asset as *not checked*, and say that naming an asset, or asking for all, forces a full pass on it regardless of `covers`. Then stop: nothing was run, and nothing is called clean. If the index disagrees with an asset you open, or names a file that is gone, report it and point at `/spx:maintain-verification`, which repairs the index. For each asset, collect the property, the code it covers, the tool, the bounds and assumptions, and the command or skill its `Run` section names. If its `confirmed_at_hash` is missing or not a commit, use the last commit that changed the asset's folder, and say that you did.

2. **Run it as it is.** Run each check once, as its `Run` section says, before you change anything, and record the result. For a TLA+ model that is /spx:statechart. You are already in a subagent, so do not dispatch or invoke it: read the statechart worker file whose absolute path is in your brief and follow it here, with the `tools.tlc` and `tools.java` values from your brief and, when either is `repo`, the repo root it names. The statechart skill folder path in your brief is that worker's `<skill dir>`. What to model is the asset's model path, with its `Property`. The reader is whoever reads your report, so states and steps use the asset's `Property` and `Harm` wording. If that file is missing, the step `could not run`. A pass here does not tell you that the code is correct. It tells you that the old description still holds. A failure here can be drift or a bug. Do not decide which until step 5.

3. **Read every change to covered code.** Diff the covered files from `confirmed_at_hash` to the current commit (or read each commit from the fallback), and read each commit message. Also look for code that moved: a covered function that is renamed, split or moved to another file is still covered code. Also look for new code that touches the state that a check guards, such as a new function that writes the same fields. For each change, decide which of these it is:
   - **No effect.** The change does not alter anything the verification describes, such as formatting, comments, or code paths that the verification does not cover. Check this against the model or harness, not against the commit message.
   - **The verification no longer describes the code.** A step that was one indivisible action is now two, a branch was added or removed, a check moved, a new path reaches the guarded state, or a value now has a different range. The model or harness must change.
   - **The promise changed on purpose.** The change alters what the code promises, and evidence in the change says that this is intended: the doc comment, the tests, the changelog or the commit message. The property must change, and you must cite that evidence.
   - **The promise may be broken.** The code changed, and no evidence says that the promise changed. Treat a failure that follows as a bug candidate.

4. **Update from the code, not from the result.** Change the model or harness so that each changed part again points to code that a reviewer can open, and keep one indivisible step in the code as one step in the verification. Write the update from the code before you rerun, and do not shape it by what makes the check pass. Change a property only for a promise that changed on purpose. Write down the old wording, the new wording and the evidence. Keep the bounds unless the change makes them wrong. If you must reduce a bound, say so in the report.

5. **Rerun and judge each result.**
   - **Pass:** the check can now pass on a description that has lost the ability to fail. Break the new code the way the property guards against, such as removing a new check or reordering a new step, and confirm that the check catches it. Then drop the break.
   - **Fail:** replay the counterexample against the real code, step by step. If a step cannot happen in the code, the verification is wrong. Fix the verification, and say what was wrong. If every step can happen, it is a bug. Name the commit that introduced it, tell the counterexample as a sequence of steps in the code's own words, and state the harm in one sentence. If a cheap test or reproduction against the real code shows the bug, add it to the report as evidence. Do not commit it to the product code.

6. **Update the asset.** Update `covers` (code that moved or new code that touches the guarded state), `Property` and `Harm` if the promise changed on purpose, `Tool and bounds`, `Run`, `Seen to fail` (the break you used in step 5) and `Not covered`. Update the asset's index line in the same change, `covers` included. Set `confirmed_at` to the current UTC time (`date -u +%Y-%m-%dT%H:%M:%SZ`) and `confirmed_at_hash` to the commit that you checked (`git rev-parse HEAD`). Do not move them for a blocked asset, and say so in the report. Then follow the asset once as `/spx:verify` would, so that you know its steps still run.

Put the verification updates in a change of their own, separate from any product fix: one commit if the brief says to commit, otherwise uncommitted in the working tree.

## Report

For each asset:

- the outcome, the commits that you read, and whether you fell back from `confirmed_at_hash` to `confirmed_at`;
- what changed in the verification and why, with a short reason for each change: the code changed shape, or the promise changed on purpose (with the evidence);
- the rerun result, and the break that you used to show the updated check can still fail;
- each bug, in plain words: the counterexample as steps in the code's words, the harm, and the commit that introduced it;
- what the verification still does not cover, including new code that it should cover and does not.

Say outright which failures were drift in the verification and which were bugs in the code. For a check that passed before you updated it and fails after, say that the old pass was on a stale description. End with how to run each asset: `/spx:verify <name>`.

Adapted from pstack (cursor/plugins, MIT, © Lauren Tan).
