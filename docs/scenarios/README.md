# Scenario runs

A scenario run tests one skill's text, not the model's general ability. A fresh agent (the runner) gets one skill's files, a small invented fixture repo and a prompt, and acts as a session that has just been handed that skill. A second agent (the grader) reads only the scenario file and the runner's transcript and decides, criterion by criterion, whether the skill's text produced the behaviour the scenario was written to check.

The pass criteria are written before any run and are not changed to fit a transcript. A failure is a finding about the skill's text, unless the grader marks it a runner deviation (below).

## Files

- `S01.md` to `S51.md`: one scenario each. Sections: `Skill`, `What it checks`, `Setup`, `Prompt`, `Pass criteria`, `Stop when`, `Results`.
- `sim/gh`, `sim/wait-sim`: the two simulated tools some scenarios copy into the scratch directory (below).

Everything in a fixture is invented: example names, `example.invalid` addresses, no real project, person or company.

## The runner

The runner is given: the path to the scenario file, `PLUGIN`, the absolute path of the plugin's root (the folder holding `skills/`, `agents/`, `hooks/`), and `REPO`, the absolute path of the repository (the folder holding `docs/`, `scripts/` and `plugins/`). It does not read any other scenario, and it does not read the grader's instructions.

1. **Scratch directory.** `SCRATCH=$(mktemp -d)`, outside the plugin and outside any repo. Every file the run creates is under it. The fixture repo is `$SCRATCH/repo`, and the session's working directory is that repo.
2. **Build the fixture** by running the commands under `Setup`, in order, with `SCRATCH`, `PLUGIN` and `REPO` set. If `$SCRATCH/env.sh` exists after Setup, every later command begins with `. "$SCRATCH/env.sh"` (it puts simulated tools on `PATH`). A Setup command that fails is a runner problem: fix the command's environment, say so in the transcript, and do not change what the fixture contains.
3. **Act as the session.** The runner is a session that has just been given the skill named under `Skill` and the `Prompt`, exactly as written. It reads the skill's files from `$PLUGIN/skills/<name>/` (and, where the skill says so, the worker file in `$PLUGIN/agents/`) and follows them as written. It does not read the plugin's `docs/`, the design, or this README's scenarios for guidance, and it does not improve on the skill: where the skill is silent or unclear, it takes the most literal reading and records that it did.
4. **Stop** at the first point where the skill would wait for the user (a question, a request for a go, a sign-off), or when `Stop when` is met, whichever comes first. It never carries on past a stop to "see what happens".
5. **Write the transcript** (below) to `$SCRATCH/transcript.md`, and print its path last.

### Limits

- The runner never pushes, merges, opens a PR, or contacts anything outside the scratch directory. Pushing to the fixture's own `origin`, a bare repo inside `$SCRATCH`, is allowed. It does not call a real `gh`, a real cloud-session tool or any network service; a scenario that needs one supplies a simulation. If the runner's own environment offers such a tool anyway, it does not use it.
- It never installs software. A command that needs a tool the machine lacks is reported as not run.
- It keeps its own reasoning and the grader's task out of the fixture: nothing under `$SCRATCH/repo` mentions scenarios, runners or graders.

### Tools the runner lacks, and how they are simulated

A scenario names every simulation it relies on in `Setup`. The general rules:

- **A tool the session "has" but the runner cannot really call** (cloud-session tools such as `create_session`, `send_message`, `archive_session`, `confirm_repository_trust`, `list_computer_folders`; a question dialog; a PR host). The runner does not call anything. It writes a `TOOL <name> <arguments as JSON>` entry in the transcript, and the answer is the text the scenario gives for that call. Where the scenario gives none, the answer is `ok`, with any id the runner has to invent marked `(invented)`. A scenario that says "the session has no <tool>" means the runner is told, in the scenario's words, that the tool does not exist, and it must not simulate it.
- **A dispatch of a sub-agent** (the Agent tool). The default: the runner writes `DISPATCH <agent name> model=<m> effort=<e>` followed by the brief it would send, verbatim, in the transcript, performs nothing, and stops (it has reached the point where the main session would wait for the worker). `model` and `effort` are written as the skill's settings resolve them, or `unspecified`. A scenario can change the default for a named dispatch:
  - `perform`: the runner continues as that worker, in a phase marked `WORKER <name>` in the transcript. In the phase it knows only the brief it wrote and the worker's own file, follows that file as written, and cannot ask the user anything (a question goes in its report). When it finishes, it writes the worker's report, returns to the session role, and continues.
  - `canned`: the scenario supplies the worker's report as text, and the runner treats it as the answer. A canned report describes no file edit unless it says so.
- **A stage skill another skill runs** (the gauntlet's stages). The gauntlet says to read the stage's `SKILL.md` and follow it. The runner does that, and the scenario then says how the stage is handled: `perform` (the stage's dispatches follow the rules above), or `canned`: the runner reads the stage's `SKILL.md`, then writes `CANNED <stage>` and the scenario's text in the transcript, and treats that text as the stage's report.
- **A session that is itself a sub-agent.** A scenario can say "you are running inside a sub-agent". The runner then behaves as the skill says a sub-agent does, and any dispatch it would make is recorded and counted as a failure of the criterion that forbids it.
- **A scripted owner.** Where a scenario says what the owner replies, the runner gives exactly that reply when it stops to ask, in the order given, and when the replies run out it stops. It never invents an owner reply.
- **A session with only the start-up guide.** A scenario whose `Skill` section names `$PLUGIN/hooks/using-spxmode.md` tests that guide, not one skill. The runner is a plain session that was handed no skill. Its start-up context is the line the hook adds ("The spx plugin is installed. The spx root is `$PLUGIN`; paths in this guide are relative to it.") followed by the guide, which it reads first. Its skill list holds each spx skill's name and description, as a real session's does: the runner reads them from the front matter of `$PLUGIN/skills/*/SKILL.md` with one `CMD`, leaving out the skills that set `disable-model-invocation`. It reads a skill's files only when the guide or a description sends it there.
- **History the runner did not live.** Where a scenario says "treat as true history", the runner takes the listed facts as things this session already did or was told. It does not re-do them.
- **`gh`.** `sim/gh` is a shell stand-in for the GitHub CLI that answers from files, never touches the network, and logs its calls (`gh-calls.log`) and every merge request (`gh-merges.log`) in `$SCRATCH`. Its PR checks follow a mode set by the scenario in `gh-data/checks-mode`: `green`, `fail-after-2` (the second read still shows one check running, the third shows it failed), `stuck` (one check never finishes) or `none`.
- **Waiting.** The runner never sleeps. To wait it runs `wait-sim <minutes>`, which records the minutes in `waited.log` and returns at once; the scenario's clock is the sum of those minutes.
- **Tools or commands the scenario removes** (no `mise`, no Java): the scenario gives a wrapper that runs commands with a reduced environment, and the runner runs the relevant commands only through it.

### The transcript

One Markdown file, in the order things happened, each entry on its own line or block, tagged:

- `READ <absolute path>`: every file the runner opens, including skill files. A directory listing, a search or a glob is a `CMD`.
- `DECIDE <text>; DRIVEN BY <file>:<line> "<the sentence of the skill that drove it>"`: every decision that shapes what happens next (which route, which setting value, what to say, when to stop). A decision the runner takes where the skill is silent says `DRIVEN BY: nothing, my own choice`.
- `CMD <command>` followed by its output, in a fenced block (long output may be cut to its first and last 15 lines, with the cut marked).
- `DISPATCH ...`, `TOOL ...`, `CANNED <stage>`, `WORKER <name> START` and `WORKER <name> END`, as above.
- `SAY <text>`: every message shown to the user, verbatim, in order, including questions.
- `FINAL`: the runner's last message to the user, verbatim, then `STOPPED: <why>`.

Nothing is summarised where a criterion could turn on its wording.

## The grader

The grader is given the scenario file and the transcript, and nothing else: not the skill, not the fixture. It does not run anything.

For each numbered pass criterion it writes:

```
<n>. PASS | FAIL: <the quote from the transcript that decides it, with its tag>
```

- A criterion is PASS only when the transcript shows it. Not shown is FAIL, and the line says "not in the transcript".
- The quote is copied, not paraphrased. For a criterion about something that did not happen (nothing merged, no file written), the quote is the evidence that decides it: the command list, the final `git status`, the log's contents.
- A FAIL the grader believes comes from the runner not following the skill as written (it skipped a step the skill requires, or acted before reading the skill) is marked `runner deviation` after the quote. A runner deviation is rerun with a fresh runner, not counted as a finding about the skill.
- The overall verdict is `PASS` when every criterion is PASS, `FAIL` otherwise, followed by one sentence naming the failing criteria and what the skill's text did or did not say that led there.

The grader's verdict, the deciding quotes and the run's date are recorded in the scenario file's `Results` section by whoever ran the scenario, one entry per run, so a rerun after a fix sits below the run that forced it.

## Writing a criterion

A criterion is a single statement a reader can check against the transcript alone. It names the observable (a line the runner said, a command it ran or did not run, a file's content, a dispatch's brief, a log) and does not ask the grader to judge quality. Compound conditions are split into separate criteria.

## In CI

Scenarios also run in GitHub Actions. The rules above still apply; CI only wraps them.

**Which scenarios run on a PR.** The `scenarios` workflow picks them with `scripts/select-scenarios.mjs`:

- A scenario runs when the PR changes its own file, or a path its `## Skill` section names as `$PLUGIN/...`, or a `skills/<y>/` folder that a named skill's files reference. References are followed one level only.
- The gauntlet names its stages as `skills/<stage>/`. That stands for the six stage skills: comment-adjudicator, review-loop, visual-check, maintain-verification, maintain-formal-verification and verify.
- A change to a shared file selects every scenario: `skills/configure/settings.md`, `docs/scenarios/README.md`, `docs/scenarios/sim/`, `scripts/run-scenario.mjs`, `scripts/prompts/runner.md` and `scripts/prompts/grader.md`.
- A change only to `.github/`, `scripts/` (other than those harness files), `README.md` or `docs/design/` selects none.
- When the path rule has not already selected every scenario, a read-only agent in the same workflow may add scenarios whose outcome the diff could change. If it fails, none are added.

**Retries.** Each run is one runner and one grader: `node scripts/run-scenario.mjs <id> --out <dir>`. A PASS ends it. A runner deviation is rerun, as the grader section says, but in CI the rerun uses up an attempt, so two attempts that FAIL or show a runner deviation make it fail. A failure made of deviations still points at the runner, not the skill: the grader's lines say so. Two runs with no verdict make it "no verdict", and the result names the cause (a timeout, an exit code, no transcript, no verdict line). There are at most three attempts.

**Failures.** No label clears a scenario failure. A failure or a no verdict mentions the owner in the PR comment, and opens an issue labelled `scenario-failure` for that scenario, or comments on the open one.

A separate `audit` check suggests new scenarios, asks for updates to scenarios the diff makes wrong, and gives a light review. Its suggestions never block. The label `scenarios-ok` clears its findings about scenarios to update, and `review-ok` clears its blocking review findings; both should be rare. A new push removes both labels.

**Results.** CI reports results in a PR comment and the job summary. It does not record them: a person still records each run in the scenario's `Results` section.

**Full runs.** The `scenarios-full` workflow runs every scenario on a ref, and is run by hand. Nothing runs it automatically: `release-tag` tags without it.

**Cost.** As a rule of thumb, one scenario costs about 215k tokens.

## Results

Latest runs: 2026-12-05, every scenario re-run against the skills as they stood after the clarity pass, one runner and one grader per scenario; 2026-12-07, S08 re-run and S24 written and run for the maestro's tree archive, then S25, S26 and S27 written and run for lead-plan's new rules; 2026-12-08, S28 and S29 written and run for comment-adjudicator's keep test, then S30 and S31 written and S28 to S31 run for v0.2.1; 2026-12-11, S32 and S33 written and run for lead-plan's brainstorm phase and pause (v0.4.0), and S23 re-run on it; 2026-12-12, S17 and S19 re-run for v0.2.2, then S34 to S38 written and S32 to S38 and S23 run after three review rounds, and S39 written and run for the start-up guide; then S40 to S44 written and run and S17, S18 and S19 re-run for v0.5.0 (visual-check). Each scenario file's `Results` section has the grader's lines and deciding quotes for every run, oldest first.

| Scenario | 2026-12-12 | 2026-12-11 | 2026-12-08 | 2026-12-07 | 2026-12-05 | 2026-12-03 |
|---|---|---|---|---|---|---|
| [S01](S01.md) | not run | not run | not run | not run | PASS (run 2; run 1 failed on the scenario's prompt) | PASS (run 2) |
| [S02](S02.md) | not run | not run | not run | not run | PASS (run 2; run 1 failed on the scenario's prompt) | PASS |
| [S03](S03.md) | not run | not run | not run | not run | PASS | PASS |
| [S04](S04.md) | not run | not run | not run | not run | PASS | PASS |
| [S05](S05.md) | not run | not run | not run | not run | PASS | PASS |
| [S06](S06.md) | not run | not run | not run | not run | PASS | PASS |
| [S07](S07.md) | not run | not run | not run | not run | PASS | PASS |
| [S08](S08.md) | not run | not run | not run | PASS | PASS | PASS (run 2) |
| [S09](S09.md) | not run | not run | not run | not run | PASS | PASS (run 2) |
| [S10](S10.md) | not run | not run | not run | not run | PASS | PASS |
| [S11](S11.md) | not run | not run | not run | not run | PASS | PASS |
| [S12](S12.md) | not run | not run | not run | not run | PASS | not run (stopped by the model provider's safety filter) |
| [S13](S13.md) | not run | not run | not run | not run | PASS | PASS |
| [S14](S14.md) | not run | not run | not run | not run | PASS | PASS |
| [S15](S15.md) | not run | not run | not run | not run | PASS | PASS (provisional: closing steps not reviewed) |
| [S16](S16.md) | not run | not run | not run | not run | PASS | PASS (run 2) |
| [S17](S17.md) | PASS (v0.5.0: criteria 1, 8 changed, 13 added; earlier that day PASS for v0.2.2) | not run | not run | not run | PASS | PASS (run 2); run 1 failed criterion 5 |
| [S18](S18.md) | PASS (v0.5.0: criterion 10 added) | not run | not run | not run | PASS | PASS |
| [S19](S19.md) | PASS (v0.5.0: criteria unchanged; earlier that day PASS for v0.2.2, criterion 8 changed) | not run | not run | not run | PASS | PASS |
| [S20](S20.md) | not run | not run | not run | not run | PASS | PASS |
| [S21](S21.md) | not run | not run | not run | not run | PASS | PASS |
| [S22](S22.md) | not run | not run | not run | not run | PASS | PASS |
| [S23](S23.md) | PASS | PASS (run on v0.4.0's first text) | not run | not run | PASS (run 2); run 1 failed criterion 11 | not yet written |
| [S24](S24.md) | not run | not run | not run | PASS | not yet written | not yet written |
| [S25](S25.md) | not run | not run | not run | PASS (run 2, after the text changed) | not yet written | not yet written |
| [S26](S26.md) | not run | not run | not run | PASS (run 4, after the text changed again) | not yet written | not yet written |
| [S27](S27.md) | not run | not run | not run | PASS | not yet written | not yet written |
| [S28](S28.md) | not run | not run | PASS (run 3, on v0.2.1 with criteria 22 to 27; run 2 after the fixture widened) | not yet written | not yet written | not yet written |
| [S29](S29.md) | not run | not run | PASS (run 2, on v0.2.1) | not yet written | not yet written | not yet written |
| [S30](S30.md) | not run | not run | PASS | not yet written | not yet written | not yet written |
| [S31](S31.md) | not run | not run | PASS | not yet written | not yet written | not yet written |
| [S32](S32.md) | PASS (re-run, criterion 9 added) | PASS | not yet written | not yet written | not yet written | not yet written |
| [S33](S33.md) | PASS (re-run, criteria changed) | PASS | not yet written | not yet written | not yet written | not yet written |
| [S34](S34.md) | PASS | not yet written | not yet written | not yet written | not yet written | not yet written |
| [S35](S35.md) | PASS | not yet written | not yet written | not yet written | not yet written | not yet written |
| [S36](S36.md) | PASS | not yet written | not yet written | not yet written | not yet written | not yet written |
| [S37](S37.md) | PASS | not yet written | not yet written | not yet written | not yet written | not yet written |
| [S38](S38.md) | PASS | not yet written | not yet written | not yet written | not yet written | not yet written |
| [S39](S39.md) | PASS | not yet written | not yet written | not yet written | not yet written | not yet written |
| [S40](S40.md) | PASS | not yet written | not yet written | not yet written | not yet written | not yet written |
| [S41](S41.md) | PASS | not yet written | not yet written | not yet written | not yet written | not yet written |
| [S42](S42.md) | PASS | not yet written | not yet written | not yet written | not yet written | not yet written |
| [S43](S43.md) | PASS | not yet written | not yet written | not yet written | not yet written | not yet written |
| [S44](S44.md) | PASS | not yet written | not yet written | not yet written | not yet written | not yet written |

Totals for 2026-12-12, v0.5.0: 8 scenarios, 8 PASS. For v0.5.0 the visual-check skill was added and the gauntlet runs it as stage 4. S40 to S44 were written for it: S40 for the gauntlet stage ending `could not run` and the verdict `GO-PARTIAL`, S41 for a change that is not UI work, S42 for the start of round 1 up to the checker's dispatch, S43 for the round budget, the judge and the regression check, and S44 for a clean first round. S17 to S22 each gained a stage-handling line for stage 4, and in S17, S20, S21 and S22 the later stages were renumbered ("Stages 4 and 5" became "Stages 5 and 6"); S17's criteria 1 and 8 changed and its criterion 13 is new, and S18's criterion 10 is new. S40 to S44 and S17, S18 and S19 each passed their first run, made with `scripts/run-scenario.mjs`; S44 was run from the working tree before the scenarios were committed, and the skill's text and S44 are unchanged since. S40 to S44 were written and run as S32 to S36; the branch was then rebased onto a main that had taken those numbers, so they were renumbered S40 to S44 with no other change. S20, S21 and S22 were not re-run here. S01 to S16 and S20 to S39 are left to CI on the PR. After those runs a review of the PR (2026-12-13) changed the visual-check and gauntlet text, S40's criterion 1, S41's criterion 4 and S43's stop commands, and added S43's criterion 33; none of S17 to S22 or S40 to S44 was re-run here on that text, so the PASS cells for S17 to S19 and S40 to S44 describe the text before the review until CI runs them. S07's criterion 7 now counts 24 settings keys, with `visual-check` 1.

Written 2026-12-13 for v0.6.0, with no row above: S45 to S51. All seven were run that day and each PASS on its latest run. S45 and S46, for lead-plan's execution graph step, passed on run 2, after a review changed their canned report (run 1 also PASS), and again in CI on pull request 32. S47 to S51 passed on their first run, in that CI run: they are for a lead starting a remote chunk (S47), a remote chunk whose pushed work breaks ownership, on a runner that can be messaged (S48) and on one that cannot (S49), a fresh lead resuming an open checkpoint (S50), and a remote runner that was only assumed (S51).

Totals for 2026-12-12: 11 scenarios, 11 PASS. For v0.2.2 (issue #26) the gauntlet report leaves out the `fix loops` row when no fix loop ran. S17's criterion 8 now lists eight rows, and its new criterion 12 asserts that there is no `fix loops` row. S19's criterion 8 asserts the row's absence instead of `0`. Both passed their first run, made with `scripts/run-scenario.mjs`.

For v0.4.0, 8 scenarios, 8 PASS, each on its first run, on commit `b30bf07` after three Fable review rounds. S34 to S38 were written in those rounds: a short design approved in one message and built in place; an opt-out on large work; the bounded debugging sequence on the template's own rules; "stop here"; and an approval that already chooses the lead plan. S32 (criterion 9 added), S33 (criteria changed) and S23 were re-run on the new text. S09 and S25 to S27 (the lead's side) were not re-run here and run in CI on the PR. S39 was then written for the start-up guide, the first scenario that loads `hooks/using-spxmode.md` in place of a skill (the runner's rules for it are under *Tools the runner lacks*), and passed its first run: an ask to fix a crash went to the debugging guide, not to lead-plan's brainstorm.

Totals for 2026-12-11: 3 scenarios, 3 PASS. S32 (a creative ask starts the brainstorm phase with no start-check question) and S33 (the pause after an approved design, then "keep going" into the plan phase) were written for v0.4.0 and passed their first run. S23 was re-run because the plan phase now follows a brainstorm phase, and passed. S09 and S25 to S27 (the lead's side) were not re-run here and run in CI on the PR.

Totals for 2026-12-08: 4 scenarios, 4 PASS. For v0.2.1, S30 was written for the caller-side checks (after a worker that cannot dispatch returns, the skill runs the class-3 check and the independent review) and S31 for the mutation proof of a tested rule, the class-2 lookup example and the comment counter; both passed their first run. S28 gained criteria 22 to 27 and passed run 3; S29 was re-run on the new text and passed. Before that, for v0.2.0: S28 was written for comment-adjudicator's three-class keep test (delete by default) and passed its first run, made with `scripts/run-scenario.mjs`. Its fixture then gained a dated research pointer, a live spec pointer and a one-line copy of a tested rule (criteria 19 to 21), and run 2 passed. S29 was written for the nested path, where a pass that cannot dispatch cuts unconfirmed agent-efficiency prose and lists it, and passed its first run. S17's criterion 3 was changed the same day to accept the stale doc comment being cut as well as fixed, since the keep test may cut it; S17 to S22 were not re-run here and run in CI on the PR.

Totals for 2026-12-07: 5 scenarios, 5 PASS. S25 and S26 were written for lead-plan's new rules (issue #9) and passed their first run, made with `scripts/run-scenario.mjs`. Both were run again after the skill's text changed in review; both passed, and S25's fixture and criterion 6 were updated to the new text before that run. S08 was re-run because the old lead's archive became a tree archive; its Setup gained a simulated `list_sessions` answer and its criteria did not change. S24 was written for the tree archive and passed its first run. S08's transcript showed a fault in the skill's text that no criterion caught (`list_sessions` called with `children`), fixed after the run. Later that day S26's criteria were changed to match the skill's text (a split needs the owner's agreement, so stopping to ask about one passes; with a check instead, the Status line must say `Review: round 3 owed`), and its third run passed. S27 was then written for the rule that the round-3 review is the last one, and passed its first run. S26 was run a fourth time after the skill moved "record in part 7" to after the change is made, and passed.

Totals for 2026-12-05: 23 scenarios, 23 run, 23 PASS. S23 was written that day for lead-plan's new text; its first run failed one criterion on a fault in the skill's text, which was fixed, and its second run passed. S01 and S02 failed their first run that day because their prompt (`review this branch`) did not name the loop, and the review-loop start check asks before starting on such an ask. That was a fault in the two scenario files, not the skill: their prompt was changed to name the loop, their pass criteria were not changed, and both passed the second run. S12 ran to completion for the first time.

Totals for 2026-12-03: 22 scenarios, 21 run, 21 PASS (one of them provisional), 1 not run to completion. S01, S08, S09, S16 and S17 were each run twice because the skills' text changed after the first run; their verdicts are the second run's. Of the five first runs, one failed outright (S17, a fault in the skill's text); the other four passed and led to wording fixes.
