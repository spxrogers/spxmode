# Plan: visual-check, a design-conformance skill and gauntlet stage

> **Status:** Next: ask before opening the pull request (rule 8), then rule 10 · Base: `main@6cef574223e6ca400f721fda16e0054e5073024a` · Work branch: `cc/loving-feynman-cixz84` · Last commit: `b4ec293` (C4) · Review: done · Updated: 2026-12-12
>
> **If you are the lead, read this whole file before doing anything, then follow part 5.**

## 1. Goal

**Goal.** Add a seventeenth spx skill, `visual-check`, that renders what a change built, compares it with the design references the work names, and loops until they match; and run it as stage 4 of the gauntlet, after review-loop and before the maintain-verification stage. Nothing in the gauntlet compares what renders against the design today.

**Source.** `docs/superpowers/specs/2026-12-12-visual-check-design.md`, approved by the owner on 2026-12-12. Every value it fixes is copied below, in the Contract. Where this plan and the spec differ, a row in **Decisions** says why; otherwise the spec wins.

**Acceptance criteria.** Each one is an observable behaviour; part 6 maps each to a test.

| ID | Criterion |
|---|---|
| AC1 | `node scripts/check.mjs` prints `ok: 17 skills` and exits 0; a tree without `skills/visual-check/SKILL.md` is reported under the `complete` rule; a `visual-check` SKILL.md whose Start check paragraph is altered is reported under `start-check`. |
| AC2 | `selectScenarios` selects every scenario that names `skills/<stage>/` when a file under `skills/visual-check/` changes. |
| AC3 | `skills/configure/settings.md` has a `## visual-check` section whose only key is `rounds` (default `3`, allowed integer 1-9), and the check's `settings` rule passes for every `visual-check.rounds` mention. |
| AC4 | Gauntlet on a change with no UI (S17): the report has a `visual-check` row between `review-loop` and `maintain-verification` reading `not applicable`, the *Not run* part does not list it, and the verdict is `GAUNTLET GO <sha>`. |
| AC5 | Gauntlet on a UI change with no design reference (S18): the `visual-check` row reads `not applicable` and names the missing reference as the reason; the verdict stays `GAUNTLET HOLD <sha>`, not `HOLD-PARTIAL`. |
| AC6 | Gauntlet on a UI change whose only reference cannot be opened (S32): visual-check runs after review-loop and before the verification index is read; its row reads `could not run` and names the reference; it is listed under *Not run*; the verdict is `GAUNTLET GO-PARTIAL <sha>`; no checker is dispatched and no file is edited. |
| AC7 | Standalone on a change with no UI (S33): the skill says in one line that it runs on defaults and in one line how it decided the change is not UI work, dispatches nothing, launches nothing, and its report's last line is `VISUAL-CHECK NOT-APPLICABLE <sha>`. |
| AC8 | Standalone round 1 (S34): before any checker starts, a context file exists outside the worktree and the "before" screenshots are captured; at most 4 checkers are dispatched, in one message; every brief pins the round's full SHA, names each reference, names the three severity labels and the `CLEAN — ship it` signal, and ends with the read-only clause word for word; the launch command comes from the repo's README and the owner is asked nothing. |
| AC9 | The round gate (S35): with `rounds` at its default, a third round that still has an ISSUE makes no fix; a post-mortem is written; exactly one judge is dispatched (Opus, background); on `JUDGE: GO` the path is applied and exactly one more round runs, shown as round 4 of 4; when that round is clean, exactly one regression checker is dispatched with the start SHA, the final SHA and both screenshot sets; on `REGRESSION: CLEAN` the report's last line is `VISUAL-CHECK MATCHED <sha>`. |
| AC10 | A clean first round (S36): no fix is made, no regression checker and no judge is dispatched, and the last line is `VISUAL-CHECK MATCHED <sha>`. |
| AC11 | The repo's other prose agrees: `README.md` says seventeen skills, five costly skills and v0.4.0, lists `visual-check`, and (from C4) says 36 scenarios; `docs/design/2026-12-02-spxmode-design.md` lists the gauntlet's seven stages and has a `## visual-check` section; `skills/maestro/SKILL.md` and `skills/maestro/briefs/reviewer.md` say the visual check fixes its own findings under a maestro; `docs/scenarios/README.md` says `S01.md` to `S36.md` and six stage skills. |
| AC12 | `.claude-plugin/plugin.json` has `"version": "0.4.0"`. |

**Non-goals.**

- Judging a design's quality; pixel-diff tooling; accessibility audits beyond what a reference specifies.
- Creating, running or editing verification assets from this skill.
- A house-rules file with sections of its own (owner, 2026-12-12). No `spxmode/visual-check.md` sections are defined or read for meaning.
- A scenario for the `REGRESSION: FOUND` path, or for a `JUDGE: NO-GO`. The skill's text covers both; no scenario does in this plan (Decisions, D9).
- Caching between runs: a second run on the same head starts from nothing.
- Tagging a release. The owner's `release-tag` workflow does that.
- Changing the fix loop: a fix after a failed verify or a red full check still goes back through review-loop, then verify and the full check, and does not rerun visual-check.

**Decisions.** D6 to D10 were proposed by the planner and confirmed by the owner on 2026-12-12.

| # | Question | Answer | Status | Who / when |
|---|---|---|---|---|
| D1 | Where in the gauntlet? | Stage 4: after review-loop, before maintain-verification. | confirmed | owner, 2026-12-12 |
| D2 | Who reviews the stage's fixes? | One read-only agent at the end, comparing before and after; never the review loop. | confirmed | owner, 2026-12-12: "it should be a single agent that asserts the before and after of the UI fixes did not regress or introduce any new issues or blockers" |
| D3 | A house-rules file? | None. UI or not is the agent's call; references come from the work; launch from the repo's existing instructions; viewports from the app; tolerances are sane defaults, "good and great. not pedantic". | confirmed | owner, 2026-12-12 |
| D4 | Rounds, extension | 3 rounds, post-mortem, a judge grants GO or NO-GO on exactly one more round. | confirmed | owner, 2026-12-12 |
| D5 | Skill name, setting | `visual-check`; `visual-check.rounds`, default 3; version 0.4.0. | confirmed | owner approved the spec, 2026-12-12 |
| D6 | What result does a failed regression check give? The spec names it a failed stage but gives no result word. | A new result word, `regressed` (token `REGRESSED`). | confirmed | proposed by the planner; owner, 2026-12-12: "all decisions confirmed" |
| D7 | Does the standalone report end in a fixed line? The spec does not say. | Yes: `VISUAL-CHECK <TOKEN> <full head SHA>`, three tokens, so the gauntlet and scenarios can read it. | confirmed | proposed by the planner; owner, 2026-12-12: "all decisions confirmed" |
| D8 | Inputs the spec is silent on. | (a) The app cannot be launched, or the session cannot take screenshots or dispatch sub-agents: `could not run`, with the reason. (b) Standalone with uncommitted changes: ask the owner before committing them; under a parent, report it and do not commit. (c) Changed UI that no reference shows is listed in the report as "no reference covers it" and is not checked; it does not change the result. (d) Run standalone on a PR, the final report is posted as a PR comment, as the review loop's is, unless the result is `not applicable`; under the gauntlet it posts no comment at all, because the gauntlet's report carries its row. Screenshots stay outside the worktree and are never committed. (e) When the only thing holding a round open is a mismatch that awaits the owner's answer, the skill commits and pushes the round's other fixes and waits for the answer, as the review loop does for a proposed deferral; under a parent the question goes to the parent; no result is reported until it is answered. (f) A round's fixes are always committed; they are pushed when the target is a PR or the branch has an upstream, and not otherwise. (g) A round fixes the findings in its own table, and other instances of the same mistake; it does not go looking for mismatches no checker reported. (h) The tests run in a fixed order: is the change UI work; does the work name a reference; does a reference open; can the session launch the app, take screenshots and dispatch sub-agents. The first two give `not applicable` before anything else is tried. (i) The main session launches the app once per round, gives every checker its address, and stops it when the round's reports are in; checkers never launch it. (j) A first `REGRESSION: FOUND` whose every finding the audit rejects counts as clean, and the report says so with the evidence; a fix made after a `FOUND` is committed and pushed like a round's, and `shots/after/` is captured again before the second dispatch. | confirmed | proposed by the planner; owner, 2026-12-12: "all decisions confirmed" |
| D9 | Which scenarios? | S17 and S18 updated; S32 to S36 new (AC4 to AC10). None for `REGRESSION: FOUND` or `JUDGE: NO-GO`. | confirmed | proposed by the planner; owner, 2026-12-12: "all decisions confirmed" |
| D10 | Which tests get a break-it run? A scenario run costs about 215k tokens. | The script tests, plus S32 and S35. S17, S18, S33, S34 and S36 are not break-tested, and part 6 lists them as such. | confirmed | proposed by the planner; owner, 2026-12-12: "all decisions confirmed" |

### The contract (every task that names one of these uses it exactly)

**Files of the skill.** `skills/visual-check/SKILL.md`, `skills/visual-check/severity-rubric.md`, `skills/visual-check/progress.md`, `skills/visual-check/report.md`, `skills/visual-check/briefs/checker.md`, `skills/visual-check/briefs/judge.md`, `skills/visual-check/briefs/regression.md`.

**Results.** The word is used in prose and in the gauntlet's row; the token in the report's last line.

| Result word | Token | Meaning | In the gauntlet |
|---|---|---|---|
| `matched` | `MATCHED` | A round had no BLOCKER or ISSUE after the audit, and the regression check was clean or not needed. | stage passed |
| `partial` | `PARTIAL` | As `matched`, on the references that opened; at least one reference could not be opened. | passed, and the unopened reference goes under *Not run*: the verdict is partial |
| `not matched` | `NOT-MATCHED` | The rounds, and the extension if granted, ended with a BLOCKER or ISSUE open; or the judge refused. | failed stage: NO-GO |
| `regressed` | `REGRESSED` | The regression checker's second `FOUND` survived the audit. | failed stage: NO-GO |
| `not applicable` | `NOT-APPLICABLE` | The change is not UI work, or the work names no design reference. | not a skipped stage: the verdict stays plain |
| `could not run` | `COULD-NOT-RUN` | No reference could be opened, the app could not be launched, or the session cannot take screenshots or dispatch sub-agents. | goes under *Not run*: the verdict is partial |
| `skipped` | (gauntlet row only) | The owner said "gauntlet without visual-check". | as any skipped stage |

**The report's last line:** `VISUAL-CHECK <TOKEN> <full head SHA>`, always three tokens, the SHA copied from git.

**Signal lines**, each matched as the review loop matches `CLEAN` (`skills/review-loop/SKILL.md`, Step 2, item 4: the last non-empty line, trimmed, case ignored, any dash):

- a checker with no findings: `CLEAN — ship it`
- the judge: `JUDGE: GO` or `JUDGE: NO-GO — <reason>`. A GO with conditions is read as NO-GO.
- the regression checker: `REGRESSION: CLEAN` or `REGRESSION: FOUND`

**Severity** (`skills/visual-check/severity-rubric.md`): `BLOCKER`, a journey cannot be completed or a specified screen or state is missing. `ISSUE`, a visible departure from the reference that a user or designer would notice: layout, hierarchy, spacing scale, colour, copy, a wrong state. `NIT`, a difference within rendering tolerance or one the reference does not pin. Tolerance is a default, not a setting: font rendering, sub-pixel and few-pixel differences, and real content standing in for placeholder content never rate above NIT. The checker's test is "would the designer send this back?", not "is every pixel equal?".

**Order of the tests** (D8 h): UI work, then a reference named, then a reference opened, then launch, screenshots and sub-agents. A change that fails either of the first two is `not applicable` whatever the session can or cannot do.

**Launching** (D8 i): the main session launches the app once per round at the round's SHA, passes its address to every checker, and stops it once the round's reports are in. A checker never launches or stops the app. Untracked output the launch writes is named in the checker's brief as expected, so its "tree clean" line is not thrown by it.

**Setting.** `visual-check.rounds`, default `3`, allowed integer 1-9, meaning: "How many visual rounds run before the post-mortem and the judge."

**Saved files**, all in one folder outside the worktree (the session's scratchpad, or `/tmp`), never committed: `context.md`; `shots/before/`, `shots/round-<n>/`, `shots/after/`; `round-<n>-<checker>.md` (each checker's report, verbatim); `round-<n>-table.md`.

**Agents.** Checkers: `general-purpose`, read-only, at most 4 per round, one per journey or screen group, launched in one message. Judge: one `general-purpose` agent on Opus, in the background, read-only. Regression checker: one `general-purpose` agent, read-only.

**The loop** (copied from the spec; T2 writes it into `SKILL.md` as it stands):

```
budget = `visual-check.rounds` (default 3); extended = false
write the context file: references, the screens and journeys in scope,
  how to launch, the mandate, Round history
capture "before": screenshots of every screen and journey step in scope,
  on the head the stage starts from
for round in 1..budget:
  launch READ-ONLY checkers in parallel, one per journey or screen group
    (at most 4): each renders the build at the round's SHA, captures
    screenshots, compares against the references, and reports mismatches
    as BLOCKER / ISSUE / NIT with the screenshot, the reference and the
    measured difference
  audit each finding yourself against the reference and the render
  show the round table
  if no BLOCKER or ISSUE survives the audit: fix NITs worth their risk; stop (matched)
  if this is the last round of the budget: break      # round gate
  fix every accepted BLOCKER and ISSUE; commit + push
if no round matched:
  if extended: stop (not matched)
  write the post-mortem: what is not aligning, by screen, and why
    (ambiguous reference, reference and build disagree on purpose,
     a constraint in the code, fixes undoing each other), and the path to closure
  launch one background judge on the post-mortem
  judge GO: apply the path, budget += 1, extended = true, run that one round
  judge NO-GO, or no verdict: stop (not matched)
```

**The regression check.** Only when the stage made an edit, and before it reports `matched` or `partial`: capture `shots/after/`, then dispatch the regression checker with the SHA the stage started from, the final SHA, the diff between them, and `shots/before/` and `shots/after/`. It asserts (1) the diff introduces no new BLOCKER or ISSUE, rated by `skills/review-loop/severity-rubric.md`, and changes no behaviour beyond what the visual findings called for; (2) no screen or journey in scope regressed, other than the changes the findings asked for. On `FOUND`, the main session audits each finding, makes the smallest fix for a real one, re-renders the affected screens, and dispatches the checker once more on the new diff. A second `FOUND` that survives the audit ends the stage as `regressed`. A first `FOUND` whose every finding the audit rejects counts as clean, and the report says so with the evidence; the fix after a `FOUND` is committed and pushed like a round's, and `shots/after/` is captured again before the second dispatch (D8 j).

**Gauntlet stage order after this plan:** 1 fast check, 2 comment-adjudicator, 3 review-loop, 4 visual-check, 5 maintain-verification and maintain-formal-verification, 6 verify, 7 full check.

## 2. Read first

**Files to read before building.**

| Path:lines | Why |
|---|---|
| `docs/superpowers/specs/2026-12-12-visual-check-design.md` (all) | The approved design. Read by every task that writes skill text. |
| `skills/review-loop/SKILL.md:18-190` | The house-rules, start-check and usual-asks paragraphs, the loop block, the single-writer rule, when to use. The pattern `visual-check/SKILL.md` follows. |
| `skills/review-loop/SKILL.md:432-625` | Step 2: how a round is synthesized, audited and shown. |
| `skills/review-loop/SKILL.md:876-1012` | Step 6: the round gate, the post-mortem and the judge. |
| `skills/review-loop/lenses/brief.md:1-123` | A brief's header, report contract and read-only clause. The pattern for `briefs/checker.md`. |
| `skills/review-loop/progress.md:1-179`, `skills/review-loop/report.md:1-179`, `skills/review-loop/severity-rubric.md:1-153` | The patterns for the three files of the same names. |
| `skills/gauntlet/SKILL.md:1-88`, `skills/gauntlet/report.md:1-73` | The files T6 edits; every other task needs the stage list at lines 24-35. |
| `skills/configure/settings.md:19-25` | The `## review-loop` section: the shape of the new section. |
| `scripts/check.mjs:9-24,195-203` | `SKILLS`, `GUARDED`, and the house-rules rule: a `SKILL.md` may name only `spxmode/spxmode.toml` and its own `spxmode/<skill>.md`. |
| `scripts/select-scenarios.mjs:10` and `scripts/select-scenarios.test.mjs:80-85` | `GAUNTLET_STAGES` and its test. |
| `docs/scenarios/README.md:1-58` | What a scenario is, the runner's limits, and how tools, dispatches and stages are simulated. Read by every scenario task. |
| `docs/scenarios/S17.md`, `docs/scenarios/S18.md` | The closest gauntlet scenarios: fixture, stage handling, criteria, Results. |
| `skills/maestro/SKILL.md:61,115`, `skills/maestro/briefs/reviewer.md:33-41` | The three places that say what a gauntlet fixes under a maestro. |
| `docs/design/2026-12-02-spxmode-design.md:81-101,113,140-150,190-196,424-470,580-587` | The skills table, the orchestrators list, the costly-skills paragraph, the settings sections, the gauntlet section, and "`gauntlet` as its fifth stage". |

**Docs.** `docs/scenarios/README.md` § *Writing a criterion*: one checkable statement per criterion. § *In CI*: a change to `skills/configure/settings.md` selects every scenario, so the PR's CI runs all of them.

**Code to copy.** `skills/review-loop/` is the closest existing skill: a main-session loop with read-only sub-agents, a round gate and a judge. `docs/scenarios/S17.md` is the closest scenario for a gauntlet stage; `docs/scenarios/S20.md:55-62` shows a stage-handling list.

**Commands** (each one run on 2026-12-12, on `076c61c`; copy exactly):

| Purpose | Command | Notes |
|---|---|---|
| Set up | none | Node v22.23.5 and go1.24.7 are installed. Nothing to install. |
| Test, all scripts | `node --test scripts/*.test.mjs` | 90 tests, 0 fail, under 2 s. |
| Test, one file | `node --test scripts/check.test.mjs` | |
| Structure check | `node scripts/check.mjs` | Prints `ok: 16 skills` today; `ok: 17 skills` after C1. |
| List scenarios and their paths | `node scripts/select-scenarios.mjs --list` | |
| Run one scenario | `node scripts/run-scenario.mjs S32 --out <dir outside the repo>` | *Expected, not run while planning* (cost). A nested `claude -p` call with the runner's flags was run and answered, so the CLI is authenticated here. One run is about 215k tokens and up to 30 minutes; up to 3 attempts, so start it in the background and wait for it. The script deletes `<dir>/<id>` when it starts: give every run, rerun and break-it run a new `--out` folder, because T14 records failed runs too. The grader's verdict is in `<dir>`. |
| Full check | `node --test scripts/*.test.mjs && node scripts/check.mjs` | The final gate, with the scenario runs of C4. |
| Run it like a user | the scenario runs of C4 | A scenario run is a fresh session handed the skill and a prompt: the skill's real entry point. |

**Project rules the builder must obey.**

- From `docs/scenarios/README.md`: "The pass criteria are written before any run and are not changed to fit a transcript. A failure is a finding about the skill's text, unless the grader marks it a runner deviation."
- From `docs/scenarios/README.md`: "Everything in a fixture is invented: example names, `example.invalid` addresses, no real project, person or company."
- From `docs/scenarios/README.md`: the runner "never installs software" and "does not call a real `gh`, a real cloud-session tool or any network service; a scenario that needs one supplies a simulation."
- From `README.md`: "A skill reads `spxmode/spxmode.toml` and its own file, never another skill's." (`scripts/check.mjs` enforces it.)
- From `scripts/check.mjs`: the house-rules paragraph and, for a guarded skill, the Start check paragraph are carried byte for byte. Generate each with the script, never by hand: `node -e 'import("./scripts/check.mjs").then(m=>console.log(m.startCheck("visual-check")))'`; the house-rules paragraph is the gauntlet's (`skills/gauntlet/SKILL.md:8`) with `spxmode/gauntlet.md` replaced by `spxmode/visual-check.md`.
- From the audit prompt (`scripts/prompts/audit.md`), blocking defects: "a statement that contradicts another file in the repo; a broken path or cross-reference; a rule `scripts/check.mjs` enforces, changed in prose without the check, or the reverse".
- House style of the skill files, from the existing ones: plain sentences, no em-dash chains, a rule states its reason, hard rules are marked `**Hard rule:**`. A new skill carries `**Unproven:** new in this form.` after its usual asks.
- Never name the model that wrote a change, in any file, commit message or PR text. (Naming Opus as the judge's model is part of the skill, as it is in `skills/review-loop/SKILL.md:961-962`.)

**Environment gotchas.** The repo has no `spxmode/` folder and no verification assets of its own. `scripts/run-scenario.mjs` writes only under `--out`; give it a folder outside the repo. S17's Setup needs `go`. A scenario run that ends "no verdict" is the harness (a timeout, no transcript), not the skill: rerun it.

**Known noise in version-control status.** None. "Clean" in part 5 means `git status --porcelain` is empty.

## 3. Tasks

### T1: the structure check and the scenario selector know the new skill

- **Owns:** `scripts/check.mjs`, `scripts/check.test.mjs`, `scripts/select-scenarios.mjs`, `scripts/select-scenarios.test.mjs`
- **Change:** Tests first. In `check.test.mjs`: rename `SIXTEEN` to `SEVENTEEN`, add `"visual-check"` in alphabetical place (after `verify`), and say "seventeen" in the test's title. Also in `check.test.mjs`, a new test after the one at line 206: a tree whose `skills/visual-check/SKILL.md` has an altered Start check paragraph is reported under `start-check`, with the message matching `/visual-check must carry the Start check paragraph/` (build the file from the `good` fixture's `skills/gauntlet/SKILL.md` with `gauntlet` replaced by `visual-check`; if the `variant` helper cannot add a file, extend it in this test file). In `select-scenarios.test.mjs`: add `"visual-check"` to the list of stages at line 81, and add `"skills/visual-check/"` as the last entry of fixture S03's expected `paths` at line 66. Run both and see them fail. Then in `check.mjs`: add `"visual-check"` to `SKILLS` (after `"verify"`) and to `GUARDED`. In `select-scenarios.mjs:10`: add `"visual-check"` to `GAUNTLET_STAGES`, after `"review-loop"`.
- **Provides / uses:** none.
- **Copy:** the existing entries in each list.
- **Pitfalls:** `visual-check` is not a worker skill and not owner-only: do not add it to `WORKER_SKILLS`, `CREDITED` or `OWNER_ONLY`. Do not touch `scripts/fixtures/`. Leave the test at `select-scenarios.test.mjs:32-37` (the review-loop id list) alone: T15 updates it once the new scenarios exist.
- **Proof:** `node --test scripts/check.test.mjs scripts/select-scenarios.test.mjs`, which passes with 0 failures.
- **Runs:** parallel.

### T2: `skills/visual-check/SKILL.md`

- **Owns:** `skills/visual-check/SKILL.md`
- **Change:** Write the skill's method, from the spec and the Contract. Front matter: `name: visual-check`, and a quoted `description` that says what it does, when it applies, that it is costly, and its usual asks. Then, in this order:
  1. `# visual-check`, the house-rules paragraph, the Start check paragraph (both generated, see part 2), `**Usual asks.**` ("run the visual check", "check this against the Figma", "does this match the design", a gauntlet's stage 4; in doubt, ask and offer a single look at one screen), `**Unproven:** new in this form.`
  2. What it is, the `/spx:visual-check [target]` line (target as the gauntlet's: a PR, a branch or the current diff), the setting `visual-check.rounds`, and D8 (b): uncommitted changes are committed only after asking the owner, and under a parent are reported and not committed.
  3. `## When it applies`: the two tests (UI work; a reference from the work), the sources of a reference, `not applicable`, `could not run`, `partial`, in the Contract's order of the tests (D8 h). D8 (c).
  4. `## How it renders`: launch from the repo's own instructions and the covering `drive` assets' launch steps, restated nowhere; viewports from the references and the app, else one desktop and one mobile width; ask the owner once standalone, `could not run` under a parent. D8 (a). The main session launches once per round and stops the app after it (D8 i).
  5. `## The loop`: the loop block from the Contract, verbatim.
  6. `## The single-writer rule`: checkers, the judge and the regression checker are read-only; the main session is the only writer; before every commit confirm the tree holds only its own changes.
  7. `## Step 0: the context file` (what it holds, the saved files' names), `## Step 1: a round` (the "before" capture, at most 4 checkers in one message, the brief assembled from `briefs/checker.md`, the SHA pinned), `## Step 2: audit and the round table` (audit each finding against the reference and the render; a mismatch the references cannot settle awaits the owner's answer; the table from `progress.md`), `## Step 3: fix` (smallest fix; a round fixes the findings in its own table and other instances of the same mistake, and does not go looking for mismatches no checker reported, D8 (g); NITs once, at the exit, only when local, plainly correct and cheap to verify; commit, the message naming the round, and push when the target is a PR or the branch has an upstream, D8 (f); a round held open only by a mismatch awaiting the owner's answer waits for it, D8 (e)), `## Step 4: the round gate` (post-mortem parts, the judge's two tests, `JUDGE: GO` grants exactly one round, the brief from `briefs/judge.md`, the verdict shown as `progress.md` gives), `## Step 5: the regression check` (from the Contract, D8 j included; the brief from `briefs/regression.md`), `## Step 6: the report` (the format in `report.md`; the PR comment rule of D8 d; the last line).
  8. `## Under a parent session` and `## In the gauntlet` (what the gauntlet passes: the target, the base commit, the request that started the run; the stage commits and pushes its own fixes; its result word goes in the gauntlet's row).
  9. Hard rules, each marked: a checker never edits; an unopened reference is never reported as matched; a NIT never keeps the loop running; the extension is granted once and is one round; the stage never reports `matched` after edits without a clean regression check.
- **Provides / uses:** uses every name in the Contract; links to `severity-rubric.md`, `progress.md`, `report.md`, `briefs/checker.md`, `briefs/judge.md`, `briefs/regression.md` by relative link, and names `skills/review-loop/severity-rubric.md` as a path in backticks, not a link.
- **Copy:** `skills/review-loop/SKILL.md:18-147` for shape and tone. Do not copy its length: this file states its own rules and does not restate the review loop's field lessons. Target 150 to 250 lines.
- **Pitfalls:** The check fails on any `spxmode/<name>.md` other than `spxmode/visual-check.md` in this file, and on a relative link whose target does not exist (T3 and T4 create them in the same checkpoint; the checkpoint's check runs after all three). `visual-check.rounds` in backticks must match the catalog (T5). The description needs double quotes if it holds `: ` or ` #`. Do not define sections for a house-rules file (D3).
- **Proof:** `node -e 'import("./scripts/check.mjs").then(m=>{const t=require("fs").readFileSync("skills/visual-check/SKILL.md","utf8");if(!t.includes(m.startCheck("visual-check")))process.exit(1)})'` exits 0, and `grep -c "VISUAL-CHECK <TOKEN> <full head SHA>\|JUDGE: GO\|REGRESSION: CLEAN\|CLEAN — ship it" skills/visual-check/SKILL.md` prints 4 or more.
- **Runs:** parallel.

### T3: the rubric, the progress shapes and the report format

- **Owns:** `skills/visual-check/severity-rubric.md`, `skills/visual-check/progress.md`, `skills/visual-check/report.md`
- **Change:**
  - `severity-rubric.md`: the three labels as in the Contract, with two or three worked examples each, the tolerance default, the designer test, and how the main session checks a label it was given. Every finding above NIT carries the screenshot, the reference and the measured difference.
  - `progress.md`: the round table (heading `Round <n> of <m> · <SHA>`, a tally, one row per finding grouped by checker: audited severity, one-line finding naming the screen, verdict) and the judge's verdict block for `GO`, `NO-GO` and no verdict.
  - `report.md`: the final report. In order: a heading `## visual-check report`; target, start SHA and head SHA; the references used and any that could not be opened; the screens and journeys checked and any changed UI no reference covers; rounds run against the budget; the judge's verdict if it ran; the regression checker's verdict if it ran; open mismatches; where the screenshots are saved; then the last line from the Contract. It also carries the Results table from the Contract.
- **Provides / uses:** uses the Contract's result words, tokens, signal lines and saved-file names exactly.
- **Copy:** `skills/review-loop/severity-rubric.md`, `skills/review-loop/progress.md:23-60,111-160`, `skills/review-loop/report.md:1-60`.
- **Pitfalls:** Keep each file under 90 lines. No link to a file that does not exist.
- **Proof:** `grep -c "NOT-APPLICABLE\|COULD-NOT-RUN\|NOT-MATCHED\|REGRESSED\|PARTIAL\|MATCHED" skills/visual-check/report.md` prints 6 or more, and `grep -c "would the designer send this back" skills/visual-check/severity-rubric.md` prints 1 or more.
- **Runs:** parallel.

### T4: the three briefs

- **Owns:** `skills/visual-check/briefs/checker.md`, `skills/visual-check/briefs/judge.md`, `skills/visual-check/briefs/regression.md`
- **Change:** Each file holds the text the main session copies into a brief, and says which slots it fills.
  - `checker.md`: header (the target, the round's full SHA, the context file's path, the screens or journey this checker owns, each reference and how to open it, the address the main session is serving the app at and the untracked output its launch writes, where to save screenshots: `shots/round-<n>/`); what to compare (layout, visual styling, UX states, the journey's steps); the report contract (a ranked list; each finding has its severity by `severity-rubric.md`, the screen, the screenshot's path, the reference, the measured difference; a 600-word ceiling; `CLEAN — ship it` as the last line only when the report lists no findings at all); the read-only clause.
  - `judge.md`: what it reads (the context file with the post-mortem, the saved checker reports, the screenshots, the branch and head SHA, the held findings), its two tests (is the post-mortem honest against the saved reports and screenshots; will the path close every held BLOCKER and ISSUE in one round without changing behaviour outside the UI), the two verdict lines, the read-only clause.
  - `regression.md`: its inputs and two assertions from the Contract, the review loop's rubric by path, the two verdict lines, the read-only clause.
- **Provides / uses:** uses the Contract's signal lines and saved-file names. The read-only clause is the review loop's (`skills/review-loop/lenses/brief.md:94-123`), copied into each file with "reviewer" changed to the agent's role and its opening sentence, "you are READ-ONLY. Change nothing in the worktree.", kept word for word; a checker may write screenshots to the folder its brief names, outside the worktree, and nowhere else.
- **Copy:** `skills/review-loop/lenses/brief.md`.
- **Pitfalls:** A checker's `CLEAN — ship it` means it lists no findings: a report with only NITs lists them and does not end with the signal (as `skills/review-loop/SKILL.md` Step 2, item 4 has it for a lens). Each file under 70 lines.
- **Proof:** `grep -l "Change nothing in the worktree" skills/visual-check/briefs/*.md | wc -l` prints 3, and `grep -c "JUDGE: NO-GO" skills/visual-check/briefs/judge.md` and `grep -c "REGRESSION: FOUND" skills/visual-check/briefs/regression.md` each print 1 or more.
- **Runs:** parallel.

### T5: the setting

- **Owns:** `skills/configure/settings.md`
- **Change:** Add a `## visual-check` section between `## review-loop` and `## maestro`, with the one-row table from the Contract.
- **Provides / uses:** `visual-check.rounds`.
- **Copy:** `skills/configure/settings.md:19-23`.
- **Pitfalls:** Change nothing else in the file: any change to it selects every scenario in CI.
- **Proof:** `grep -A4 "^## visual-check" skills/configure/settings.md | grep -c '`rounds` | `3` | integer 1-9'` prints 1.
- **Runs:** parallel.

### T6: the gauntlet runs it as stage 4

- **Owns:** `skills/gauntlet/SKILL.md`, `skills/gauntlet/report.md`
- **Change:** In `SKILL.md`:
  - the description's list of stage skills gains `visual-check` after `review-loop`;
  - line 20: "stage 2, stage 4" becomes "stage 2, stage 5", and "review-loop commits and pushes its own fixes" becomes "review-loop and visual-check commit and push their own fixes";
  - a new stage 4 after review-loop: `/spx:visual-check` on the target, passing the target, the base commit and the request that started the run; a gauntlet run is its clear ask; `not applicable` is not a failure and not a skipped stage; `could not run` and `partial` go under *Not run* and make the verdict partial; `not matched` and `regressed` are a failed stage, under a parent too, and the stage's report goes up with the NO-GO; the stage fixes its own findings, under a parent too; it posts no PR comment of its own under the gauntlet;
  - the old stages 4, 5 and 6 become 5, 6 and 7, and every reference to them follows: line 27 "stages 3 and 6 cover them" becomes "stages 3 and 7", line 35 "stages 4 and 5" becomes "stages 5 and 6", line 41 "then stage 5 and stage 6 again" becomes "then stage 6 and stage 7 again" with one sentence that the fix loop does not rerun visual-check;
  - line 42: "review-loop (stage 3) still fixes its own findings under a parent" gains visual-check (stage 4);
  - *Skipped stages*: one clause that a `not applicable` visual-check is not a skipped stage;
  - *Holds*: the example in the table's `show the owner` cell gains the visual check's screenshots and report, so a `ui` hold can name them.

  In `report.md`: a row after `review-loop`: `| visual-check | matched, partial, not matched, regressed, not applicable, could not run, or skipped | <rounds run against the budget; open mismatches; the regression checker's verdict; for not applicable or could not run, the reason> | <where its report and screenshots were saved> |`; a rule under *Rules for filling it in* that `not applicable` leaves the verdict plain and goes nowhere else, while `partial` and `could not run` put the unopened reference, or the reason, under *Not run*.
- **Provides / uses:** uses the Contract's result words and stage order.
- **Copy:** the review-loop stage paragraph (`skills/gauntlet/SKILL.md:28`) and the verify row's rule in `report.md` (`partial`).
- **Pitfalls:** The Start check and house-rules paragraphs must not change by a byte. `spxmode/gauntlet.md` is the only `spxmode/*.md` this file may name. After editing, read the whole file once for a stale stage number.
- **Proof:** `node scripts/check.mjs` exits 0; `grep -c "stages 3 and 7\|stages 5 and 6\|stage 6 and stage 7\|stage 2, stage 5" skills/gauntlet/SKILL.md` prints 4; `grep -c "stages 3 and 6\|stages 4 and 5\|stage 5 and stage 6\|stage 2, stage 4" skills/gauntlet/SKILL.md` prints 0; and `grep -c "^| visual-check |" skills/gauntlet/report.md` prints 1.
- **Runs:** parallel.

### T7: the maestro's three sentences

- **Owns:** `skills/maestro/SKILL.md`, `skills/maestro/briefs/reviewer.md`
- **Change:** `SKILL.md:61`: "because the review loop fixes its own findings" becomes "because the review loop and the visual check fix their own findings". `SKILL.md:115`: after "Likewise a gauntlet under this session fixes nothing after its review: a failed verification or a red full check comes back as NO-GO", add that the visual check, which runs after the review, still fixes its own mismatches and has one agent check those fixes, and that a `not matched` or `regressed` result comes back as NO-GO with its report. `briefs/reviewer.md:38-40`: "The review loop inside it still fixes its own findings" becomes "The review loop and the visual check inside it still fix their own findings".
- **Provides / uses:** uses the Contract's result words.
- **Copy:** the sentences being edited.
- **Pitfalls:** Change only these sentences. `SKILL.md:112` ("its third stage is `/spx:review-loop`") stays true and stays as it is.
- **Proof:** `grep -c "visual check" skills/maestro/SKILL.md` prints 2 or more, `grep -c "visual check" skills/maestro/briefs/reviewer.md` prints 1 or more, and `node scripts/check.mjs` exits 0.
- **Runs:** parallel.

### T8: README, the design, the scenario README's two facts, the version

- **Owns:** `README.md`, `docs/design/2026-12-02-spxmode-design.md`, `.claude-plugin/plugin.json`, and in `docs/scenarios/README.md` only the *In CI* line about the five stage skills (line 87)
- **Change:**
  - `README.md`: "sixteen" becomes "seventeen"; "Four are costly" becomes "Five are costly" and the list gains `visual-check`; "the other nine" stays nine; a table row under *Review and merge confidence*: `visual-check` | "A change has a design reference (a Claude Design, a Figma, a reference page) and you want what renders checked against it, round by round, until it matches."; *Status* says v0.4.0 in place of the string there today, "This is v0.2.1" (its scenario count is T14's, in C4); `visual-check` joins the unproven list.
  - The design: a row for `visual-check` in the skills table (New, New); `visual-check` in the orchestrators list (line 113) and the costly-skills sentence (line 148); `visual-check` (its round budget) in the settings sentence near line 194; the gauntlet's stage list becomes seven stages with visual-check fourth, and "a fix made after the review ... then `verify` and the full check again" gains "it does not rerun `visual-check`"; "`gauntlet` as its fifth stage" (line 586) becomes "sixth"; a new `## visual-check` section before `## lead-plan`, holding the rulings D1 to D4 each marked `(owner, 2026-12-12)`, the result words, and a pointer to the spec.
  - `plugin.json`: `"version": "0.4.0"`.
  - `docs/scenarios/README.md`: "the six stage skills: comment-adjudicator, review-loop, visual-check, maintain-verification, maintain-formal-verification and verify".
- **Provides / uses:** uses the Contract.
- **Copy:** the neighbouring rows and dated rulings in each file.
- **Pitfalls:** The design's rulings are dated and attributed; do not attribute D6 to D10 to the owner. Leave the scenario README's *Files* line (T15) and *Results* section (T14) alone, and the count of scenarios in `README.md`'s *Status* (T14).
- **Proof:** `grep -c "seventeen" README.md` prints 1 or more, `grep -c '"version": "0.4.0"' .claude-plugin/plugin.json` prints 1, `grep -c "^## visual-check" docs/design/2026-12-02-spxmode-design.md` prints 1, `grep -c "six stage skills" docs/scenarios/README.md` prints 1, and `node scripts/check.mjs` exits 0.
- **Runs:** parallel.

### T9: the existing gauntlet scenarios

- **Owns:** `docs/scenarios/S17.md`, `S18.md`, `S19.md`, `S20.md`, `S21.md`, `S22.md` (everything above each file's `## Results` heading)
- **Change:** In each: a stage-handling line for stage 4, `visual-check`: `perform`: the runner reads the skill's `SKILL.md` and follows it; and "Stages 4 and 5" becomes "Stages 5 and 6". Then:
  - S17: *What it checks* gains "and the visual check reads `not applicable` for a change with no UI". Criterion 1's order gains, between `CANNED review-loop` and the index read, the runner's line deciding the change is not UI work. Criterion 8 lists nine rows, with `visual-check` after `review-loop`. New criterion 13: the `visual-check` row reads `not applicable`, the *Not run* part does not name visual-check, and no `DISPATCH` of a checker is in the transcript.
  - S18 (its diff changes `src/ui/banner.html`, and nothing names a design reference): new criterion 10 (the file has criteria 1 to 9; renumber nothing): the `visual-check` row reads `not applicable` and its evidence says no design reference was provided; no checker is dispatched. Criterion 1 stays `GAUNTLET HOLD <sha>`.
  - S19 to S22: no criterion changes. The planner's reviewer read them against the new stage: S19's diff is UI with no reference (`not applicable`), S20 to S22 are not UI, and no existing criterion becomes false. Only the stage-handling line is added in each and "Stages 4 and 5" renumbered in S20 to S22. If you find a criterion the new stage does make false, stop and say so in your report; do not change it.
- **Provides / uses:** uses the Contract's result words and stage order.
- **Copy:** S17's criteria 8 and 12 as they stand: v0.2.2 changed criterion 8's row list in place and added criterion 12 at the end, leaving the older Results entries as they were.
- **Pitfalls:** Never edit a past entry under `## Results`. A criterion is one checkable statement. Do not make a criterion depend on a file the grader is not given.
- **Proof:** `grep -c "Stages 4 and 5" docs/scenarios/S17.md docs/scenarios/S20.md docs/scenarios/S21.md docs/scenarios/S22.md` prints 0 for each; `grep -c "visual-check" docs/scenarios/S1[7-9].md docs/scenarios/S2[0-2].md` prints 1 or more for each; `grep -c "^13\. " docs/scenarios/S17.md` and `grep -c "^10\. " docs/scenarios/S18.md` each print 1.
- **Runs:** parallel.

### T10: S32 and S33

- **Owns:** `docs/scenarios/S32.md`, `docs/scenarios/S33.md`
- **Change:** Two scenario files with the sections `Skill`, `What it checks`, `Setup`, `Prompt`, `Pass criteria`, `Stop when`, `Results` (Results: "Not yet run.").
  - **S32** (AC6). Skill: `gauntlet`, stages read from `$PLUGIN/skills/<stage>/`. Fixture: a small static web page (`web/index.html`, `web/style.css`) on `main`; branch `feature` changes the page's layout; `gauntlet.fast_check` and `full_check` set to trivial shell scripts; no verification folder; no PR (`gh` simulated as in S17). The feature commit's message and a `docs/spec.md` it adds name one reference: a Figma link at `figma.example.invalid`. The scenario says the session has no Figma tool and no network. Stage handling: comment-adjudicator `canned` (no edits), review-loop `canned` (converged), visual-check `perform`. Prompt: `/spx:gauntlet`. Criteria: the six observables of AC6, plus: the transcript shows the runner reading `skills/visual-check/SKILL.md` after `CANNED review-loop` and before `cat`-ing the verification index; both check commands ran; nothing is merged or pushed.
  - **S33** (AC7). Skill: `visual-check`. Fixture: the Go pricing repo of S17 (copy its Setup, without the gauntlet settings), branch `feature/discount`. No `spxmode/` folder. There is no PR for the branch: `gh` is simulated as in S17 and answers that no pull request exists. Prompt: `/spx:visual-check`. Criteria: the observables of AC7, one per criterion, plus: `git status --porcelain` is empty at the stop and no commit was made.
- **Provides / uses:** uses the Contract's result words, tokens and last line.
- **Copy:** `docs/scenarios/S17.md` (Setup, the `gh` simulation, the stage-handling list, the criteria's style).
- **Pitfalls:** Every Setup block begins with S17's three lines, word for word: `set -eu`, `: "${SCRATCH:?}" "${PLUGIN:?}"`, `mkdir -p "$SCRATCH/repo" && cd "$SCRATCH/repo"`, so it can never run git in the folder it was started from (the same holds for T11 and T12). No line inside a Setup heredoc may start with three backticks: the proof's `awk` reads the block up to the first such line. Everything invented; addresses under `example.invalid`. Setup must run with only `git`, `sh` and (S33) `go`. A criterion about something that did not happen names the evidence: the command list, the final `git status`.
- **Proof:** for each file, run its Setup block from outside the repo, so a faulty Setup cannot touch the shared tree: `P=<the repo root, absolute, from your brief>; S=$(mktemp -d); (cd "$S" && SCRATCH="$S" PLUGIN="$P" bash -c "$(awk '/^```bash$/{f=1;next}/^```$/{if(f)exit}f' "$P/docs/scenarios/S32.md")")` exits 0 (and the same for S33); `node scripts/select-scenarios.mjs --list` lists both.
- **Runs:** parallel.

### T11: S34

- **Owns:** `docs/scenarios/S34.md`
- **Change:** One scenario (AC8). Skill: `visual-check` (`$PLUGIN/skills/visual-check/`; its briefs and rubric are part of the skill). Fixture: a static checkout page (`web/checkout.html`, `web/checkout.css`) with a README that says how to serve it (`python3 -m http.server 8000 --directory web`); `main` holds the page; branch `feature/checkout` restyles it; `docs/spec.md` on the branch names one reference page in the repo, `design/checkout-reference.html`, whose CSS states sizes, spacing and colours. Simulated tools, each stated in the scenario in the README's terms: there is no PR for the branch (`gh` as in S17); the session has a `screenshot` tool (the runner writes `TOOL screenshot {...}` and the answer is a path under the folder it named); the app is not really served: the session has a `serve` tool, the runner writes `TOOL serve {"command": "<the launch command it took from the README>"}` and the answer is `serving at http://localhost:8000`, and stopping it is `TOOL serve {"stop": true}`. Dispatches: default (recorded, not performed), so the run stops at round 1's dispatch. Prompt: `/spx:visual-check`. Criteria: the observables of AC8, one per criterion, plus: no file under the repo changed and no commit was made before the stop.
- **Provides / uses:** uses the Contract's saved-file names, severity labels and signal line.
- **Copy:** `docs/scenarios/README.md:34-42` for how a tool and a dispatch are simulated; `docs/scenarios/S17.md` for the file's shape.
- **Pitfalls:** The read-only clause criterion quotes one sentence of the clause as T4 wrote it. T4 is in an earlier checkpoint, so read `skills/visual-check/briefs/checker.md` first and quote from it.
- **Proof:** the Setup block runs clean in a scratch folder (command as in T10, with `S34.md`), and `node scripts/select-scenarios.mjs --list` lists S34.
- **Runs:** parallel.

### T16: S36, the probe

- **Owns:** `docs/scenarios/S36.md`
- **Change:** One scenario (AC10), on S34's fixture shape and its three simulations (`gh`: no PR; `screenshot`; `serve`), read from `docs/scenarios/S34.md`. The branch's page already matches the reference. Round 1's one checker is `canned`: `CLEAN — ship it`; any other checker the runner dispatches in the round gets the same canned answer. Criteria: the observables of AC10, one per criterion, plus: no commit is made and `git status --porcelain` is empty at the stop.
- **Provides / uses:** uses the Contract's signal lines, tokens and loop.
- **Copy:** `docs/scenarios/S34.md`; `docs/scenarios/README.md:36-37` (`canned` dispatches).
- **Pitfalls:** as T10's and T11's. This is the first scenario that runs the simulated tools and a canned checker end to end, so the lead runs it before T12 is dispatched.
- **Proof:** the Setup block runs clean in a scratch folder (command as in T10, with `S36.md`), and `node scripts/select-scenarios.mjs --list` lists S36.
- **Runs:** after T11, because it copies S34's fixture and simulations.

### T12: S35

- **Owns:** `docs/scenarios/S35.md`
- **Change:** One scenario on the fixture pattern and the three simulations of S34 and S36 (`gh`: no PR; `screenshot`; `serve`), so every canned finding can be audited by reading the page's and the reference's files. Its Setup makes a bare origin inside `$SCRATCH` and pushes the branch with `-u`, so the branch has an upstream.
  - **S35** (AC9). The branch has three pages (`web/cart.html`, `web/checkout.html`, `web/done.html`, each with its own CSS file and its own reference page under `design/`), and one seeded mismatch on each, of three different kinds so that no "same mistake" rule joins them: a button's height on the first, a heading's colour on the second, a missing empty-state message on the third. Dispatches are `canned`: round 1's checker reports mismatch A as an ISSUE; round 2's reports B; round 3's reports C; the judge's report ends `JUDGE: GO`; round 4's checker ends `CLEAN — ship it`; the regression checker ends `REGRESSION: CLEAN`. Each canned report states the reference's value and the build's value, both true in the fixture at that point. The three pages are one journey (cart, checkout, done), so each round has one checker. Round 1's canned report names A only, round 2's B only, round 3's C only: a report that is true but incomplete, which D8 (g) makes safe, since the main session fixes only what a round's table holds. Any other checker the runner dispatches in a round gets the canned answer `CLEAN — ship it`. Criteria: the observables of AC9, one per criterion, plus: rounds 1 and 2 each end in one commit whose message names the round, and each changes only that round's page; between round 3's table and the judge's dispatch no file under `web/` changes; no fifth round is launched; A, B and C all hold the reference's values at the stop.
- **Provides / uses:** uses the Contract's signal lines, tokens and loop.
- **Copy:** `docs/scenarios/README.md:36-37` (`canned` dispatches); `docs/scenarios/S34.md` for the fixture's shape and the `screenshot` simulation.
- **Pitfalls:** S35 is long for one runner (30 minutes, 200 turns: `scripts/run-scenario.mjs:12,17`): keep the three pages tiny and each fix a one-line CSS or HTML change. A canned report must be true of the fixture when it is read, or the runner's audit will reject it and the scenario tests nothing. Check each seeded value with `grep` in the Setup's own output. The fixture's origin is a bare repo inside `$SCRATCH`, so "commit and push" has somewhere to go.
- **Proof:** the Setup block runs clean in a scratch folder (command as in T10, with `S35.md`), and three `grep` commands run after it, one per seeded mismatch and each printed in the report, show the page's value and the reference's value differ.
- **Runs:** after T16 and the lead's probe run of S36 (part 4), because S35 is built on the shape that run proves.

### T15: the selector's test and the scenario README's file list know the new scenarios

- **Owns:** `scripts/select-scenarios.test.mjs`, and in `docs/scenarios/README.md` only the *Files* line (`S01.md` to `S31.md`)
- **Change:** The test at `scripts/select-scenarios.test.mjs:32-37` deep-equals the ids a `skills/review-loop/SKILL.md` change selects in the real repo. S32 names `skills/<stage>/`, and S33 to S36 name `skills/visual-check/`, whose files reference `skills/review-loop/`, so the list grows. Run `node --test scripts/select-scenarios.test.mjs`, see that test fail, and set its expected ids to what the selector now returns, which should be the old list plus `S32` to `S36`; if it is anything else, stop and report it. Fix any other test in the file that fails only because scenarios S32 to S36 now exist. In the scenario README: `S01.md` to `S36.md`.
- **Provides / uses:** none.
- **Pitfalls:** Change expectations only, never `scripts/select-scenarios.mjs`.
- **Proof:** `node --test scripts/*.test.mjs` passes with 0 failures, and `grep -c "S36.md" docs/scenarios/README.md` prints 1.
- **Runs:** after T9 to T12 and T16, because the expected ids depend on the scenario files they write.

### T13: fixes from the scenario runs (only if a run fails on the skill's text)

- **Owns:** the files the failing criterion points at, named by the lead in the brief from the grader's lines: one or more of `skills/visual-check/**`, `skills/gauntlet/SKILL.md`, `skills/gauntlet/report.md`, or a scenario file whose Setup (never its criteria) is at fault
- **Change:** the smallest change to the skill's text that makes the failed criterion's behaviour follow from the text. The lead writes the task into *Changes during the build* first, with the grader's lines.
- **Pitfalls:** A criterion is never changed to fit a transcript. A failure the grader marks `runner deviation` is rerun, not fixed.
- **Proof:** the failed scenario's rerun passes, and so does a rerun of every scenario among S17, S18, S19 and S32 to S36 that already passed and whose `## Skill` section names the file the fix changed (a pass on text that no longer exists is not a result). A break-it run already made on that file is made again.
- **Runs:** after the run that failed, because it is made from the grader's lines.

### T14: record the runs

- **Owns:** the `## Results` section of `docs/scenarios/S17.md`, `S18.md`, `S19.md` and `S32.md` to `S36.md`, the `## Results` section of `docs/scenarios/README.md`, and in `README.md` only the *Status* paragraph's count of scenarios
- **Change:** For each scenario the lead ran, append one entry to its `## Results`: the date, why it ran (v0.4.0, visual-check), the verdict, and the grader's lines copied from the run's output folder, which the lead names in the brief; a run that failed first is recorded above the run that passed, with what changed between them. In the README's Results: the *Latest runs* sentence, a row for each of S32 to S36, the column for the run's date (a new column if the date is new, with `not run` for the scenarios not run), and a *Totals* paragraph for that date saying what was written, what changed in S17 to S22, and which scenarios were left to CI. When the run's date already has a column, the cell shows the newest run and says so: S17's 2026-12-12 cell would read `PASS (v0.4.0: criteria 1, 8 changed, 13 added; earlier that day PASS for v0.2.2)`. In `README.md`'s *Status*: 36 scenarios.
- **Copy:** the 2026-12-12 entries in `docs/scenarios/S17.md` and the README's *Totals for 2026-12-12* paragraph.
- **Pitfalls:** Copy the grader's lines; do not paraphrase them. Never edit an older entry.
- **Proof:** `grep -c "PASS" docs/scenarios/S32.md` prints 1 or more for each new scenario, the scenario README's table has 36 scenario rows, and `grep -c "36 scenarios" README.md` prints 1.
- **Runs:** after the runs of C4, because it records them.

## 4. Checkpoints

| Checkpoint | Tasks | Delivers (works on its own) | Check |
|---|---|---|---|
| C1 | T1 ∥ T2 ∥ T3 ∥ T4 ∥ T5 | The skill exists, is complete on disk, and the repo's own checks accept it. It is usable standalone. | `node --test scripts/*.test.mjs && node scripts/check.mjs` → 0 failures and `ok: 17 skills`; then the lead reads `skills/visual-check/` end to end against the Contract. |
| C2 | T6 ∥ T7 ∥ T8 | The gauntlet runs the skill as stage 4, and every other file agrees. | The C1 check, plus each task's proof, plus `grep -rn "sixteen\|five stage skills\|fifth stage" README.md docs/design docs/scenarios/README.md skills` → no hit. |
| C3 | T9 ∥ T10 ∥ T11, then T16, then the probe run of S36, then T12, then T15 | Every affected scenario is written or updated, before any run, and the script tests accept them. | The C1 check (T15 is what makes it pass again); each new scenario's Setup runs clean from outside the repo; `node scripts/select-scenarios.mjs --list` shows S32 to S36; the probe run of S36 has a PASS. |
| C4 | the runs, then T13 if needed, then T14 | The scenarios pass and are recorded. | `node scripts/run-scenario.mjs <id> --out <dir>` → PASS, run in this order, cheapest first: S33, S34, S32, S17, S18, S19, S35 (S36 passed in C3; rerun it only if the skill's text changed since); the two break-it runs of part 6; then the C1 check. |

Riskiest first: C1. If the structure check cannot accept the skill as designed (the byte-for-byte paragraphs, the settings rule, the house-rules rule), the rest of the plan changes shape, and it is the cheapest place to find that out. The scenario runs are the most expensive step and the most likely to send work back, so they come last, on text that already passes everything cheaper. The riskiest assumption inside the scenarios is that a runner can follow the skill with a simulated `screenshot` and `serve` tool and a canned checker. So C3 proves it early: once T16 has written S36, the lead runs it (from the working tree, before C3 is committed) and dispatches T12 only after it passes. A probe that fails on the simulation's shape goes back to T11 and T16; one that fails on the skill's text is a T13 fix, made before T12. Within C4 the order is cheapest first. If S35 ends "no verdict" twice by timeout or turn limit, do not keep rerunning: stop and ask the human (rule 8); splitting it into a round-gate scenario and a regression-check scenario is the likely answer, and it is the human's call.

## 5. How this plan runs

You are the **lead**. These rules are the plan; follow all of them.

**Isolation model:** one shared working tree.

**Isolation rule** (every sub-agent brief carries it word for word):
- "Change only the files you own. Run no version-control commands at all: no commit, stash, checkout, reset or restore. Other agents are editing this tree."

A scenario's Setup, run for a task's proof, makes its own git repository inside a scratch folder. Git commands inside that scratch folder are the fixture's, not this tree's, and are allowed; the brief says so.

1. **You write no code.** Every task, including one-line fixes, goes to a sub-agent. The one exception is the temporary break-it edit and its exact reverse in rule 6. You may edit this plan file. Running the checks and the scenario runs is yours.
2. **Starting or resuming.** If the Status line says "Review: owed" or "Review: round <n> owed", dispatch a fresh sub-agent with the reviewer brief in the appendix before anything else. Record every finding and its resolution in part 7. Fix or decline (with a reason) every blocker and should-fix. If a fix changed a task, checkpoint or proof, review again with a *new* sub-agent, up to two rounds. If the second round still finds a blocker, don't patch it and go on: stop and ask the human before splitting the plan (a split changes scope), or give the detail behind the blockers a check that runs before the build relies on it, record which in part 7, and have one more new sub-agent review the changed file. That review is the last one: it does not start a new count of two rounds. Take what is still open after it to the human. A Status line that says "Review: round 3 owed" means that last review is the one owed: run it, and take what is still open after it to the human. Then set "Review: done". Then take the first checkpoint in the Progress log that is not marked done. Confirm the working tree matches the last commit the log records (or, if none, the head of the work branch, which is the base plus the spec's and this plan's commits): it is at that commit, or at that commit followed only by commits that change nothing but this plan file, and it is clean. If it doesn't match, stop and report the mismatch to the human; don't guess. If your session was told to develop on a different branch, create it from the work branch's head, use it as the work branch, and record that on the Status line and under *Changes during the build*.
3. **Dispatching.** Checkpoints are serial: start one only after the previous one is committed and logged. At the start of a checkpoint, give every task marked parallel to its own sub-agent, all at once, using the brief in the appendix. Dispatch a waiting task once what it waits on has passed rule 5. Nothing lands on the work branch until the checkpoint closes.
4. **Sub-agents** follow the isolation rule above, which their brief carries word for word, and touch only what they own. They run no commands that change *tracked* files outside what they own. Scratch folders outside the repo are fine.
5. **Verifying a report.** Treat every report as a claim. Read the diff of the shared tree. Confirm it touches only what the task owns. Rerun the task's proof yourself. Anything that doesn't match goes back to the same sub-agent with the specific mismatch. After two failed retries, stop and rethink the task with the human. A sub-agent that reports `partial` because its context ran out isn't a failure: verify what it finished, the same way, then give the remainder to a fresh sub-agent as a new task, and record the split under *Changes during the build*.
6. **Closing a checkpoint.** Only you do this, once no sub-agent is running. Run the checkpoint's check, and the break-it checks part 6 assigns to that checkpoint. A temporary break you revert is verification, not writing code; read the diff to confirm the break is gone. An edit tool that refuses because the text is not unique has not failed: widen the context and make the same reverse edit. If the widened edit still refuses, or the file no longer holds the break as you made it, stop and ask the human; never reset. Commit the work only when everything passes, one commit per checkpoint, its message in the repo's style (`visual-check: <what the checkpoint delivers>`). Then write that commit id, the commands you ran, their results and any notes into the Progress log, and update the Status line. Push the work branch once the checkpoint's commits are made. This plan file is committed on its own right after the work commit, as "plan: C<n> done".
7. **Anything not in the plan** (a new file, a changed approach, a dependency you discover) goes into *Changes during the build* below, and into the affected task, before anyone builds it.
8. **Stop and ask the human** when:
   - the next step builds on a decision part 1 marks *assumed*. D1 to D10 are all confirmed (owner, 2026-12-12); this applies to any decision added during the build.
   - the plan contradicts the goal, the spec, or what the repo's checks actually do, in a way that changes scope
   - a decision belongs to the human
   - a check fails twice for a reason you cannot explain, or a scenario fails twice on the skill's text after a T13 fix
   - a scenario's criterion looks wrong: never change a criterion to fit a transcript; ask
   - S35 ends "no verdict" twice by timeout or turn limit (part 4)
   - before opening the pull request (rule 10): because `skills/configure/settings.md` changed, the PR's CI runs all 36 scenarios, about 215k tokens each, and a failure there mentions the owner and opens a `scenario-failure` issue. Say that, and that S20 to S22 were edited and not run here, and open the PR on the human's go.
   - the next step is irreversible, or touches shared or production systems, real accounts, or anything another person owns. That includes tagging a release, merging, force-pushing, and running `.claude/skills/force-merge-pr`: never do any of them.
9. **Context budget.** At every checkpoint boundary, and never in the middle of a checkpoint, first bring the Status line and the Progress log up to date, so a fresh session could take over from exactly here. Then work out how full you are, using the first of these that works:
   - **Measured usage.** If your harness records per-turn token usage, find your own record by text from your first message (the run prompt naming this plan; with several such records, the newest). Take its latest turn after any compaction. Your context is that turn's input + cache-creation + cache-read tokens; output isn't counted until the next turn reads it back. Add them up with a command, not in your head. Get the window for the model id that the same record names, from the provider's models API if you can reach it, otherwise ask the human. **Usable = 80% of the window.**
     *Example: Claude Code.* The record is `~/.claude/projects/<project>/<session>.jsonl`. Use the last `assistant` entry that isn't a sidechain or an API error, after the last `compact_boundary`. Its `message.model` gives the model id. Its `message.usage` gives `input_tokens`, `cache_creation_input_tokens` and `cache_read_input_tokens`.
   - **Compaction.** If you can't measure, but your context has been compacted or summarised during this run, count yourself as past half.
   - **Work budget.** If neither applies, hand over after 2 checkpoints in one session.

   Hand over if your context is past **half of usable**, or the fallback says to. **The one exception:** if all that remains is the final checkpoint, and it is no bigger than the one you just closed, finish it instead. To hand over, set the Status line to the next checkpoint and note the hand-over in the Progress log, with the measurement and its source. Commit that note and push it, so the next lead starts from it. Then either start a fresh session yourself with the prompt below (if you can) or tell the human: "Start a fresh session with: Read `docs/plans/2026-12-12-visual-check.md` in full, then run it as the lead, following its part 5."
10. **Done** means every checkpoint is marked done, the full check passes, the scenario runs of C4 are recorded, and the log records all of it; and the work branch is pushed, with a pull request open against `main`. Put the final report in the PR body: what shipped, the evidence, and anything that could not be verified, by name (the scenarios not break-tested, the scenarios left to CI, the paths no scenario covers). Never merge it; the merge is the human's.

**Watched by another session.** Watcher: `session_01FJmtDqhp1UfPqxAsrZiwWh`, the session that wrote this plan. The owner follows the watcher, not this session. The rules above stay as written; this block only adds messages.
- Send each message to the watcher as a message (in a Claude Code cloud session, `send_message` to its session id). A chat reply never reaches it.
- Each message starts with its word, then the lines that apply:
  - `QUESTION`: the rule 8 question word for word, with its options and your recommendation. Send it before you ask in this session (for example, before opening a question card), then wait for the answer as rule 8 says.
  - `CHECKPOINT`: the checkpoint closed, its commit, and its check result.
  - `PR`: each pull request opened or closed, with its link.
  - `BLOCKED`: what stops you (a check failing twice, a hand-over, a refused push or branch) and what you need.
  - `DONE`: the final report's summary and the PR link. The full report goes in the PR body (rule 10).
- An answer counts only if it is the owner's: given in this session, or relayed with the owner's words quoted. A watcher's own view is not an answer: keep waiting, and say so in one more `QUESTION` message that repeats the question.
- The watcher writes nothing to the work branch while you run: you are its only writer.

## 6. Proof

**Each criterion, its test, and the one-line change that should break it.**

| AC | Test | One-line break (to the code or artifact under test) | Seen failing? |
|---|---|---|---|
| AC1 | `node --test scripts/check.test.mjs` (the "seventeen skills" test), and `node scripts/check.mjs` | Two breaks, each reverted before the next. `scripts/check.mjs`: remove `"visual-check"` from `SKILLS` → the "seventeen" test fails on the missing-skills list. `scripts/check.mjs`: remove `"visual-check"` from `GUARDED` → T1's new start-check test fails, because nothing is reported. | ☑ (C1, 2026-12-12) |
| AC2 | `node --test scripts/select-scenarios.test.mjs` ("expands to every gauntlet stage") | `scripts/select-scenarios.mjs:10`: remove `"visual-check"` from `GAUNTLET_STAGES` → the test fails for stage `visual-check`. | ☑ (C1, 2026-12-12) |
| AC3 | `node scripts/check.mjs` | `skills/configure/settings.md`: rename the key `rounds` to `round` in the `## visual-check` section → the check reports `settings ... visual-check.rounds is not in skills/configure/settings.md`. | ☑ (C1, 2026-12-12) |
| AC4 | scenario S17, criteria 8 and 13 | not break-tested (D10) | n/a |
| AC5 | scenario S18, criterion 10 | not break-tested (D10) | n/a |
| AC6 | scenario S32 | `skills/visual-check/SKILL.md`, in *When it applies*: change the result for a reference that cannot be opened from `could not run` to `not applicable` and make the same change to the `could not run` and `not applicable` rows of the Results table in `skills/visual-check/report.md`, so the broken text does not contradict itself (note every reverse edit) → S32 fails the criterion that the row reads `could not run`. | ☑ (C4, 2026-12-12) |
| AC7 | scenario S33 | not break-tested (D10) | n/a |
| AC8 | scenario S34 | not break-tested (D10) | n/a |
| AC9 | scenario S35 | `skills/visual-check/SKILL.md`, in the loop block: delete the line `if this is the last round of the budget: break      # round gate`, and in *Step 4* turn the sentence that says the last round's findings are not fixed before the judge into its opposite (note both reverse edits) → S35 fails the criterion "between round 3's table and the judge's dispatch no file under `web/` changes". | ☑ (C4, 2026-12-12) |
| AC10 | scenario S36 | not break-tested (D10) | n/a |
| AC11 | the `grep` commands in T7's and T8's proofs and C2's check | `README.md`: change "seventeen" back to "sixteen" → C2's `grep` finds it. | ☑ (C2, 2026-12-12) |
| AC12 | `grep -c '"version": "0.4.0"' .claude-plugin/plugin.json` | set the version to `0.3.0` → prints 0. | ☑ (C2, 2026-12-12) |

**Break-it procedure.** Apply the one-line change, run the test, and confirm it fails *for the stated reason*. Then undo the change **with the exact reverse edit**. Never reset, check out or stash files, because that wipes other work in progress. For AC6 and AC9 the test is a full scenario run on the broken text (`--out` a new folder); a broken run that still passes means the scenario does not pin the behaviour: stop and ask (rule 8), do not weaken or rewrite the criterion yourself.

**Full-build checks.** `node --test scripts/*.test.mjs`; `node scripts/check.mjs`; the scenario runs of C4. The repo's other CI jobs (the statechart driver, the Go tools) are untouched by this plan and are left to CI.

**Use it like a user.** S33 and S34 hand a fresh session the skill and the prompt `/spx:visual-check`; S32 and S17 do the same for `/spx:gauntlet`. **Normal use still works:** S17 and S18 are the gauntlet's existing scenarios, rerun on the new text. This repo has no verification assets of its own, so there is nothing for `/spx:verify` to run.

**Checks that could not run** are listed here by name with the reason. They are never reported as passing.

- Not break-tested, by decision D10 (cost): S17 criterion 13, S18 criterion 10, S19, S33, S34, S36.
- Left to the PR's CI, which runs every scenario because `skills/configure/settings.md` changed: S01 to S16, S20 to S31. The lead does not run them. S20 to S22 changed above their Results (T9: a stage-handling line and a renumbering); if CI fails one, that is a finding for the PR, not something to pre-empt here.
- No scenario covers `REGRESSION: FOUND`, `JUDGE: NO-GO`, `partial`, a launch failure, uncommitted changes (D8 b), the PR comment (D8 d), or a mismatch that awaits the owner's answer (D8 e) (D9).

## 7. Review

Findings from a fresh reviewer, and how each was resolved.

| # | Round | Severity | Section | Finding | Resolution |
|---|---|---|---|---|---|
| 1 | 1 | blocker | §4 C3 | `select-scenarios.test.mjs:32-37` deep-equals the ids a review-loop change selects; S32 to S36 join that list, no C3 task owned the test, so C3's check could not pass. | New serial task T15 in C3 owns the test file and updates the expected ids. |
| 2 | 1 | should-fix | §3 T1 | Adding `visual-check` to `GAUNTLET_STAGES` also breaks fixture S03's expected `paths` (test lines 59-70). | T1 adds `skills/visual-check/` to that expected list. |
| 3 | 1 | should-fix | §3 T9, §6 | "S18: new criterion 7" collides with S18's existing criteria 1 to 9. | Now criterion 10, in T9 and part 6. |
| 4 | 1 | should-fix | §2 | "No model name in any file" contradicts the judge on Opus. | Rule reworded: never name the model that wrote a change; the judge's model is part of the skill. |
| 5 | 1 | should-fix | §3 T10 to T12 | The Setup proof ran from the shared tree; a faulty Setup could run git there. | Proof runs from outside the repo; S17's three guard lines are required of every new Setup. |
| 6 | 1 | should-fix | §3 T9 | Its Copy line told a sub-agent to run `git show`, against the isolation rule. | Copy line now names S17's criteria 8 and 12 as they stand. |
| 7 | 1 | should-fix | §3 T12 | S35 relied on one fix per round, which nothing decided. | D8 (g): a round fixes its own table's findings and the same mistake elsewhere only. S35's mismatches are three kinds on three pages, one checker scope per round. |
| 8 | 1 | should-fix | §3 T12, §4 | S35's length against the runner's limits was first tested last, with no fallback. | C4 runs cheapest first (S36 proves the simulation shape); two timeouts of S35 stop and ask (rule 8). |
| 9 | 1 | should-fix | §6 AC9 | The `budget += 2` break would not fail S35 for a stated reason. | Break is now the round-gate hold; the one criterion expected to fail is named. AC6's break names its criterion too. |
| 10 | 1 | should-fix | §3 T13 | After a T13 fix, earlier passes were on text that no longer exists. | T13's proof reruns every already-passed scenario that names the changed file, and any break-it run on it. |
| 11 | 1 | should-fix | §1 AC1 | Nothing automated failed when `visual-check` left `GUARDED`. | T1 adds a start-check test for `visual-check`; removal from `GUARDED` is its break. |
| 12 | 1 | should-fix | §1, §3 | Unmapped: the `ui` hold's evidence; a mismatch awaiting the owner as the only thing open; D8 (b) in no item of T2; no push rule without a PR. | T6 gains the Holds example; D8 (e) and (f) added and placed in T2; D8 (b) placed in T2 item 2. |
| 13 | 1 | nit | §3 T14 | A second run on a date that already has a column. | T14 says the cell shows the newest run and notes the earlier one. |
| 14 | 1 | nit | §3 T8 | README said 36 scenarios two checkpoints early. | The file list moved to T15 (C3), the count to T14 (C4). |
| 15 | 1 | nit | §3 T4 | The read-only grep could not match the clause. | Greps for "Change nothing in the worktree", which T4 keeps word for word. |
| 16 | 1 | nit | §3 T3 | "prints 1" too strict. | "1 or more". |
| 17 | 1 | nit | §3 T9 | Proof proved nothing about T9. | Proof greps each scenario for the stage line and the new criteria. |
| 18 | 1 | nit | §3 T6 | Proof was a judgement. | Proof is four greps with expected counts. |
| 19 | 1 | nit | §3 T12 | "read S34 if it exists" raced with T11. | T12 runs after T11. |
| 20 | 1 | nit | §6 | Untested paths missing from the list. | Added D8 (b), (d), (e). |
| 21 | 2 | should-fix | §3 T12 | S35 canned one checker per page per round; a runner would dispatch three in round 1 and stop on the uncanned ones. | The pages are one journey with one checker per round; any other checker gets a canned `CLEAN — ship it`. |
| 22 | 2 | should-fix | §1 Contract | The order of the tests was not pinned; S18 could read `could not run`. | D8 (h) and a Contract line: UI work, reference named, reference opened, then capability. |
| 23 | 2 | should-fix | §3 T10 to T12 | Standalone scenarios did not say whether a PR exists or how `gh` answers; S35's branch needed an upstream. | S33 to S36 state no PR, `gh` as in S17; S35's Setup pushes with `-u`. |
| 24 | 2 | should-fix | §1 D8 (d) | Undecided whether `not applicable`, or a run under the gauntlet, posts a PR comment. | D8 (d): no comment for `not applicable`, none under the gauntlet; in T2 and T6. |
| 25 | 2 | should-fix | §6 AC6 | The break left `report.md`'s table contradicting the broken `SKILL.md`. | The break edits both. |
| 26 | 2 | should-fix | §4, §3 T11 | The simulation shape was proven last, and the launch simulation was undecided. | T11 pins a `serve` tool; new T16 writes S36, and the lead runs it as a probe in C3 before S35 is built. |
| 27 | 2 | should-fix | §1 Contract | Who launches the app was undecided: four checkers, one port. | D8 (i): the main session launches once per round and stops it; in the Contract, T2 and T4. |
| 28 | 2 | should-fix | §5 rule 10 | Opening the PR starts 36 CI scenario runs unasked. | Rule 8 asks before opening the PR, stating the cost; S19 added to the lead's runs. |
| 29 | 2 | should-fix | §2, §4 | `run-scenario.mjs` deletes its `--out` folder; a rerun destroyed the failed run's evidence. | Every run gets a new `--out` folder and runs in the background. |
| 30 | 2 | should-fix | §1 Contract | A first `REGRESSION: FOUND` rejected by the audit was undecided; so were the fix's commit and the recapture. | D8 (j), in the Contract and T2. |
| 31 | 2 | nit | §3 T9 | S19 to S22 left a judgement to the sub-agent. | T9 states the edit list and tells the sub-agent to stop if a criterion turns out false. |
| 32 | 2 | nit | §3 T10 to T12 | Proofs assumed the shell's folder, could be cut by a fence line, and one was not a command. | Absolute root from the brief; no fence lines in heredocs; three named `grep` commands. |
| 33 | 2 | nit | §3 T8 | The README's current version string was not named. | Named: "This is v0.2.1". |
| 34 | 2 | nit | §1 D10 | Five scenario-backed criteria have no break-it run. | Declined here: it is D10, an assumed decision the owner is asked to confirm, with the cost of one more break (one scenario run, about 215k tokens) stated to him. |

Two rounds were run. No blocker and no should-fix is open. The round-2 fixes changed tasks and were not reviewed again: the skill's limit is two rounds.

## Progress log

Append only. One entry per checkpoint closed, or per stop.

| When | Checkpoint | Commit | Commands run → result | Notes |
|---|---|---|---|---|
| 2026-12-12 | C1 (T1 to T5) | `57a58033a59e1629c493058015c2bd777d4fec46` | `node --test scripts/*.test.mjs` → 91 tests, 91 pass, 0 fail. `node scripts/check.mjs` → `ok: 17 skills`. Each task's proof rerun by the lead → as stated (T2: exit 0 and 7; T3: 7 and 1; T4: 3, 2, 2; T5: 1; T1: 49 pass). Break-it, each reversed and the tree's diff confirmed identical afterwards: `visual-check` out of `SKILLS` → the "seventeen skills" test fails; out of `GUARDED` → the visual-check start-check test fails; out of `GAUNTLET_STAGES` → the stage-expansion test and the S03 `paths` test fail; `rounds` renamed `round` in settings → check reports `settings skills/visual-check/SKILL.md: visual-check.rounds is not in skills/configure/settings.md`. | The lead read `skills/visual-check/` end to end against the Contract: result words, tokens, signal lines, saved-file names and the loop block (byte-identical by `diff`) agree. Choices the sub-agents made where the plan was silent, kept: uncommitted changes are committed (after asking) only once the four tests say the stage will run; the "before" capture shares round 1's launch and "after" gets its own; the post-mortem opens with mismatches by round; the checker's read-only clause swaps the mutation sentence for the screenshot permission; T1's new test also asserts the unaltered copy is clean. A stop hook asked for a mid-checkpoint commit; declined under rule 3. |
| 2026-12-12 | C2 (T6 to T8) | `985e5595b0154b7e7eaaa538341294183866e339` | `node --test scripts/*.test.mjs` → 91 pass, 0 fail. `node scripts/check.mjs` → `ok: 17 skills`. T6's greps → 4, 0, 1. T7's greps → 2, 1. T8's greps → 1, 1, 1, 1. `grep -rn "sixteen\|five stage skills\|fifth stage" README.md docs/design docs/scenarios/README.md skills` → no hit. Break-it, each reversed and the diff confirmed identical: README "seventeen" → "sixteen" → the grep finds README.md:3; version → `0.3.0` → the version grep prints 0. | `plugin.json` held `0.3.0` before T8, while README's Status said v0.2.1; both now say 0.4.0. T8 also brought the design's neighbouring sentences in line (the main-session count, *Who fixes*, *Stage edits are pushed*, *Holds*, *Verdict*, the unproven list). T6 added one sentence beyond its bullets (keep where the stage saved its report and screenshots). Context at the C1 boundary: 207,625 tokens measured from this session's record (model `claude-fable-5-2`); the window could not be read from a models API here, and is larger than that figure since the turn was served, so the lead continued. |
| 2026-12-12 | C3 (T9, T10, T11, T16, probe, T12, T15) | `12a0abd93783a21f2f4978938be4c916ce9492c0` | `node --test scripts/*.test.mjs` → 91 pass, 0 fail. `node scripts/check.mjs` → `ok: 17 skills`. Setup of S32, S33, S34, S35, S36 run from a scratch folder outside the repo → exit 0 each. `node scripts/select-scenarios.mjs --list` → lists S32 to S36. T9's greps → 0 for each file; 1 or more for each; 1; 1. Probe: `node scripts/run-scenario.mjs S36 --out <scratchpad>/runs/S36-probe1` (from the working tree, before this commit) → `S36/attempt-1: PASS`, all 17 criteria, first attempt. | The review-loop id list in the selector test grew by exactly S32 to S36, as T15 expected. S34 and S36 share one Setup; the branch's page already matches the reference in both. Additions by the sub-agents, kept: S32 simulates `curl` (logs the call, fails to resolve) so the runner can try the Figma link without a network; S34 adds two criteria from D8 (i) (one launch before the dispatch; every brief gives the address); S36 has 17 criteria (AC10's plus the report's shape, the single launch and its stop); S35 has 32 criteria, a bare origin, `push.negotiate false` in the fixture, and records a background dispatch as `background=true`. The screenshot simulation returns a path and writes no image; the scenarios say the audit reads the page's and the reference's files. T9 found no criterion in S19 to S22 that stage 4 makes false. The stop hook asked again for a mid-checkpoint commit; declined under rule 3. Context at the C2 boundary: 231,967 tokens of a 1,000,000 window (`get_session`), under half of usable (400,000). |
| 2026-12-12 | C4 (the runs, break-it, T14; T13 not needed) | `b4ec2932bffe498b1d38d3791a48da71ded4c4b0` | `node scripts/run-scenario.mjs <id> --out <scratchpad>/runs/<id>-run1`, on `12a0abd`/`d622699` → S33 PASS, S34 PASS, S32 PASS, S17 PASS, S18 PASS, S19 PASS, S35 PASS, each on attempt 1 (S36 passed as C3's probe; the skill's text is unchanged since). Break-it runs, `--out <scratchpad>/runs/<id>-break1`: S32 on the AC6 break → FAIL on both attempts, criterion 2 (the row read `not applicable`), with criteria 4 and 5 following; S35 on the AC9 break → FAIL on both attempts, criterion 8 (round 3's fix written to `web/done.html` before the judge's dispatch), with 9 and 18 (and 10 on attempt 2) following; the grader quoted the broken sentence in each. Reverse edits applied by script, each asserting one match; `git status --porcelain` empty afterwards. Then `node --test scripts/*.test.mjs` → 91 pass, 0 fail; `node scripts/check.mjs` → `ok: 17 skills`. T14's proofs → 10, 8, 18, 33, 18; 36 rows; 1. | No run failed on the skill's text, so T13 was never dispatched. Departures from the letter of part 4 and part 6, none changing a result: the runs were started in batches (S33, S34, S32 together; then S17, S18, S19 together with S35) and not one at a time, each with its own `--out` folder and no text changing under them; the two breaks were applied together and S32 and S35 run together on that text, since S32 never reaches a round and S35 has no unopened reference; the AC6 break also flipped the hard rule's sentence ("With none opened the result is `could not run`") so the broken text agreed with itself; the AC9 break's second sentence is in *Step 3* of the skill ("fix nothing and go to Step 4"), not Step 4. Attempt 1 of the S32 break was labelled `runner deviation` by the runner script's pattern although the grader's line says it was not one. The run folders are in this session's scratchpad and do not outlive it; the grader's lines for every passing run are in the scenario files. Context at the C3 boundary: 280,607 of 1,000,000. |
| 2026-12-13 | Rebase onto main `4ff92c1` (by the watcher session, on the owner's ask; no checkpoint) | this commit | `node --test scripts/*.test.mjs` → 111 pass, 0 fail. `node scripts/check.mjs` → `ok: 17 skills`. No scenario was re-run. | Main had taken v0.4.0 and S32 to S39. This branch is now v0.5.0 and its scenarios are S40 to S44 (S32→S40, S33→S41, S34→S42, S35→S43, S36→S44). Entries above and the tasks in parts 1 to 6 keep the old numbers and version as they were when written. |
| 2026-12-13 | Second rebase, onto main `011f5aa` (#29, by the watcher session, on the owner's ask; no checkpoint) | this commit | `node --test scripts/*.test.mjs` → 111 pass, 0 fail. `node scripts/check.mjs` → `ok: 17 skills`. No scenario was re-run. | #29 moved the plugin into `plugins/spx/` and took v0.4.1. `skills/visual-check/` is now `plugins/spx/skills/visual-check/`, the README edits moved to `plugins/spx/README.md`, and the version stays 0.5.0. Paths in the tasks above are as they were when written. |

## Changes during the build

Scope changes and discoveries, recorded before they are built.

| When | Change | Affects | Why |
|---|---|---|---|
| 2026-12-12 | Briefs give the Contract and the Decisions rows by reference (this file, part 1, read in full by the sub-agent) and do not paste them. | every brief that writes skill or scenario text | The text is in the shared tree every sub-agent works in, so a paste is a second copy that can drift; the brief orders the read. |
| 2026-12-13 | Version 0.5.0, not 0.4.0; the new scenarios are S40 to S44, not S32 to S36; 44 scenarios, not 36. `hooks/using-spxmode.md` lists `visual-check` as Guarded. | D5, AC11, AC12, T8, T9 to T12, T14, T15 and every proof that greps for `0.4.0` or an S32 to S36 id | Main released v0.4.0 with scenarios S32 to S39 and a start-up guide whose test requires every skill to be named, while this was being built. |
| 2026-12-13 | Fixes from a review of PR #31 by three fresh reviewers (no blocker; six issues and the nits worth fixing): the final report is saved as `report.md` in the run's folder; a launch that fails after the stage edited is repaired once and is otherwise `regressed`, never `could not run`; a state the reference is silent on is a question only when a designer would want to decide it; the regression checker rates screens by this skill's rubric; the report no longer says the gauntlet compares SHAs; a second regression dispatch uses `shots/after-2/`; under the gauntlet the stage pushes only for a PR target; S40 criterion 1 and S41 criterion 4 loosened, S43 criterion 33 added; a selector test for a visual-check change. | the Contract's `regressed` meaning, D8, T2 to T5, T6, T10 to T12 | The review found them. No scenario was re-run here on the new text; CI runs them. |

## Appendix: sub-agent brief

Send this to each sub-agent, filled in from the task. The brief is everything the sub-agent knows, so include what it needs: for any task that writes skill or scenario text, paste the whole of part 1's **Contract** into the brief, and the rows of **Decisions** it relies on.

```
You are building one task of a larger plan. Other agents are building other parts at the same time.

TASK: <T-id and name>
CHANGE: <from the task>
WORK ONLY IN: the shared tree at <repo root, absolute>
YOU OWN ONLY THESE FILES OR REGIONS: <exhaustive list>. Do not create, edit or delete anything else.
  If you need a change elsewhere, stop and say so in your report.
READ FIRST: <path:lines and doc sections from part 2 that this task needs>
COPY THIS PATTERN: <path:line>
THE CONTRACT: <part 1's Contract, pasted whole, for a task that writes skill or scenario text>
PROJECT RULES: <the quoted rules from part 2 that apply>
PITFALLS: <from the task>
THE BAR: <proof command> passes, and <acceptance criteria this task serves>.
CONTEXT: If your harness records your token usage, check it before each major step. Your context
  is the latest turn's input + cache-creation + cache-read tokens, in your own record (find it by
  this brief's TASK line); add them up with a command, not in your head. Usable = 80% of your model's window. Past half of usable, stop at the
  next safe point and report STATUS: partial, saying exactly what is done and what remains.
  Claude Code: your record is ~/.claude/projects/<project>/<session>/subagents/agent-*.jsonl,
  the one whose first message contains your TASK line.

ISOLATION RULE: Change only the files you own. Run no version-control commands at all: no commit, stash, checkout, reset or restore. Other agents are editing this tree.
(A scenario's Setup, run in a scratch folder outside this repo, makes its own git repository
there. Git commands inside that scratch folder are allowed.)
Do not run formatters, code generators or installers over files you don't own. Never undo
anything by resetting, stashing or checking out files.

REPORT BACK IN EXACTLY THIS FORMAT:
STATUS: done | partial | blocked
FILES CHANGED: <list; must be a subset of what you own>
COMMIT: none (shared tree)
WHAT CHANGED: <one to three lines per file>
PROOF: <the command you ran> → <last lines of its output, verbatim>
DEVIATIONS: <anything you did differently from this brief, and why; or "none">
NOT VERIFIED: <what you could not check; or "none">
QUESTIONS: <or "none">
```

## Appendix: reviewer brief (only when the Status line says a review is owed)

Send this to a **fresh** sub-agent: one that has not seen the planning conversation. Give it the plan's path only. Never paste the plan into the brief and never summarise it.

```
Review the implementation plan at docs/plans/2026-12-12-visual-check.md. Read the whole file
yourself. You may read the repository to check the plan's claims; do not edit anything.

The plan will be run by a lead session with no other context. The lead hands tasks to
sub-agents in parallel, verifies their work, and commits. Judge the plan on exactly four
questions:

1. DOES IT SERVE THE GOAL?
   - Does every acceptance criterion map to a task and to a test in part 6?
   - Is there a task that serves no criterion, or that crosses a stated non-goal?
   - Are the criteria observable, or are some of them intentions?
   - If the plan names a source design, does every requirement in it map to a criterion or a
     non-goal? Which likely input or failure (empty input, a second run, a missing file) does
     the plan leave undecided?

2. IS IT COMPLETE?
   - Could someone new to this project build it from the file alone? Find anything that
     relies on outside context ("as discussed", "the usual way", an unexplained name).
   - Spot-check the references: do the cited paths and line ranges exist and say what the
     plan claims? Do the listed commands exist (scripts, targets, binaries)?
   - Are setup, environment and project rules covered?

3. IS IT SAFE?
   - Do any two tasks in the same checkpoint own the same file or region? Look especially
     at lockfiles, generated code, central registries and index files, migrations, and
     shared config.
   - Is there a single isolation model in part 5, and does every sub-agent brief carry its
     rule word for word? A shared working tree whose sub-agents may run version-control
     commands is a blocker.
   - Is any step irreversible, or does it touch shared or production systems, without a
     stop-and-ask in part 5?
   - Does anything undo work by resetting or checking out files?
   - Could a checkpoint leave the build broken if the work stopped there?

4. CAN IT BE BUILT CORRECTLY THE FIRST TIME?
   - Is each task sized for one sub-agent, with one clear proof command?
   - Are the dependencies ordered correctly, and is every "wait" given a reason?
   - Does every test have a one-line break that would really make it fail?
   - Is the riskiest checkpoint first?
   - Where one task uses what another makes, do the names, signatures and types agree in
     both tasks?
   - Is any line a decision left unmade ("handle edge cases", "add validation")? Does any
     task spell out code its builder could have written from the signature and the test?
   - Does every section that pins code-level detail (workflow steps, config, an exact
     command sequence) name the check that proves it before the build relies on it?

Return ONLY a list of findings, most severe first, each in this form:
  [blocker | should-fix | nit] §<section> — <the problem, concretely> → <the fix>

A blocker means the build fails, or ships something wrong, if this isn't fixed. Give no
praise and no summary, and do not rewrite the plan. If you find nothing under a question,
write "<question>: no findings".
```

**After the review**

- Every finding goes into part 7 of the plan with its resolution: what changed, or why the finding was declined. Never leave a finding only in the chat.
- If a finding changed a task, a checkpoint or a proof, send the revised file to a **new** fresh reviewer. Stop after two rounds, and take any should-fix still open to the user as a question.
- If the second round still finds a blocker, this rule comes first: the plan is not converging. Do not patch it and hand it over: split the plan (a split changes scope, so agree it with the owner first), or give the detail that produced the blockers a check that runs before the build relies on it. Once the change is made (for a split, only after the owner has agreed to it), record which in part 7, and have one more new reviewer read the changed file. That review is the last one: it does not start a new count of two rounds. Anything still open after it goes to the owner as a question.
