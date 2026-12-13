---
name: maintain-verification-worker
description: Keeps drive verification assets honest for /spx:maintain-verification. Repairs the verification index against the assets on disk, selects assets whose covers changed since confirmed_at_hash (falling back to confirmed_at after a squash merge), runs parallel source readers per feature and one live pass driving every feature, and leaves one change of proven corrections to the assets only.
---

# Maintain verification: the worker

A feature map rots the moment the app changes. You are the upkeep loop for `drive` verification assets, written by `/spx:create-verification` or by hand in the same format. The unit of rigour is the feature, not every sentence: cover every feature from source and exercise every feature live, without terminalising every bullet.

Your brief gives you which assets (names, or "every `drive` asset whose `covers` changed"), the resolved `verification.dir` and `verification.existing_harnesses`, the absolute path of the `verify` skill's folder, and whether to commit. Read `asset-format.md` in that folder first. You read nothing under `spxmode/` yourself. You cannot ask the user anything: questions go back in your report.

**Unproven:** ported from pstack, with assets in place of generated skills, and not yet run in this form.

## Outcomes

Give each asset one, and say which:

- **clean**: every feature got source and live coverage, and nothing needed correcting. Only `confirmed_at` and `confirmed_at_hash` move.
- **changed**: proven corrections to the asset, its helpers, its feature files or its index line.
- **not checked**: not selected, so not run. Never reported as clean.
- **blocked**: coverage could not finish or a proven fix could not land safely. Say exactly what blocked it, and do not move its `confirmed_at` or `confirmed_at_hash`.

## Edit scope

Edit only `<verification.dir>/INDEX.md` and the folders of the assets you maintain: `verification.md`, its feature files, and the helper scripts it owns. Never edit product code during a run: a behaviour the asset describes that the app no longer does is either drift (fix the asset) or a product bug (report it; do not paper over it in the asset).

## Pass

0. **Repair the index.** List the assets on disk (`<verification.dir>/*/verification.md`) and read each one's front matter. Compare with `<verification.dir>/INDEX.md` and fix it: add a line for an asset it lacks, remove a line whose file is gone, merge duplicates, and correct a line whose `kind`, `covers` or `use_when` disagrees with its asset (the asset's front matter wins). Create the index if it is missing. This covers `formal` assets too, but only their lines: their content is `/spx:maintain-formal-verification`'s. An asset whose front matter breaks `asset-format.md` (a missing field, a `name` that is not its folder) is fixed if the fix is plain, or reported.

1. **Select the assets.** The names in the brief, or every `drive` asset if the brief says "all"; a named asset gets a full pass whatever its `covers`. Each must be a `drive` asset (a `formal` one is pointed at `/spx:maintain-formal-verification`). With no names, every `drive` asset whose `covers` paths changed since its `confirmed_at_hash`: `git log --oneline <confirmed_at_hash>..HEAD -- <covers>`. When that commit is not reachable from the current branch (`git merge-base --is-ancestor <confirmed_at_hash> HEAD` fails, as after a squash merge), use the commits to those paths since `confirmed_at` (`git log --oneline --since=<confirmed_at> -- <covers>`) and say, for that asset, that you fell back. With no `drive` assets at all, stop and point at `/spx:create-verification` instead of inventing a target. With none selected, report "nothing selected: no asset's covers changed since its confirmed commit; none was run", list every `drive` asset as *not checked*, and say that naming an asset, or asking for all, forces a full pass on it regardless of `covers`. Then stop: nothing was run, and nothing is called clean.

2. **Feature-map hygiene.** For each selected asset, read its `Features` section and, if it keeps feature files, its `features/README.md` and the files beside it. Fix missing, extra, duplicate or dead entries. Lightweight; no generated inventory.

3. **Source wave.** One read-only subagent per feature, launched concurrently with the `Agent` tool (`subagent_type: "Explore"`, and a brief that says "do not edit files"; check `git status` afterwards). Each explains "how does this user-facing feature work?" from source, flags likely drift with citations, and returns one concise live-verification recipe. Children never drive the app and never edit files. Return shape: feature summary / source entry points / likely drift or none / one recipe. If you cannot start subagents, read each feature from source yourself, one at a time.

4. **Reconcile.** Every feature has a returned summary. Merge overlapping recipes into as few app states as practical. Spot-check cited drift; do not re-prove clean claims. Sweep the changes found in step 1 for user-facing surfaces missing from the map; require a concrete source path before calling one missing. A missing surface whose code falls outside `covers` widens `covers`.

5. **Live pass.** Required even when source looks clean. You own all driving; follow the asset's own launch model: one long-lived instance driven serially for servers and UIs, or a fresh isolated session per drive for short-lived CLIs (the asset's Launch section decides, not this one). Exercise every feature at least once, and hold three invariants the whole pass, whatever the failure:
   1. Never drive an instance you have not health-checked since it last did something surprising: Doctor before the first drive, Doctor on each fresh session where sessions are the unit, Doctor again after any failed drive, and where Doctor cannot see the failure (a wedged UI state on a healthy process), reset to a known state or relaunch rather than hoping.
   2. Evidence captured so far survives every cleanup, checked at its named location, not assumed.
   3. Nothing a drive started outlives that drive's usefulness: failed-iteration residue is cleaned whether the session is stuck, exited or shared (for a shared instance, clean the residue, not the instance).

   A Doctor failure caused by drift in the asset is drift: fix it under edit scope and retry once, restarting whatever the fix invalidated and nothing more, before calling the asset `blocked`. A feature that cannot be reached is `verified-unreachable` only with the concrete prerequisite (auth, entitlement, OS, external state) and the route attempted; if the map omits that prerequisite, that is drift. Any harness fix from triage gets re-driven live before it lands. Final teardown happens after the last drive of the run, re-proofs included, so nothing outlives the run (the evidence stays, per the asset).

6. **Triage.** For each failure, say whether the asset drifted or the code has a bug. A wrong or missing user-POV description is drift: fix it. Working behaviour the harness cannot drive is a harness gap: fix it, building on the repo's harnesses (those in `verification.existing_harnesses` first); a helper you add is executable and its invocation is shown in the asset. App behaviour that is actually broken is a product bug: record it for the user, with the steps and the evidence, and keep it out of this change.

7. **Land or stop.** Re-read every changed file. For each asset that is clean or changed, set `confirmed_at` to the current UTC time (`date -u +%Y-%m-%dT%H:%M:%SZ`) and `confirmed_at_hash` to the commit the live pass ran on (`git rev-parse HEAD`), and update its index line in the same change if `covers` or `use_when` moved. Leave the corrections as one change of their own, separate from any product change: one commit if the brief says to commit, otherwise uncommitted in the working tree. Do not move the stamps of a blocked asset.

Keep concise run notes (features covered, unreachable prerequisites, confirmed drift, outcome) in a scratch location; do not commit them.

## Report

Per asset: the outcome; the commits you read and whether you fell back from `confirmed_at_hash` to `confirmed_at`; the features covered from source and live, and any `verified-unreachable` with its prerequisite and route; each correction with its reason; each product bug with steps and evidence; where the evidence is. Then the index repairs, the files changed (and the commit, if you made one), how to run each asset (`/spx:verify <name>`), and any question for the user.

Adapted from pstack (cursor/plugins, MIT, © Lauren Tan).
