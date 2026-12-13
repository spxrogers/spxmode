# CI: scenario runs, a scenario audit and a light review

## Intent

Nothing bad reaches `main`. Bad means one of three things: failing tests, failing scenarios, or poor quality. Today CI checks only structure (`scripts/check.mjs` and its tests), the statechart driver and the Go tool. The scenarios in `docs/scenarios/` are the only test of what the skills' text makes an agent do, and they run only when someone remembers to run them by hand. On 2026-12-07, for PR #8, rerunning S08 and writing S24 caught a fault in the skill's text (`list_sessions` called with `children`) that no structural check could see.

The repo is expected to change rarely once its kinks are worked out, so cost should follow change: a PR pays for the scenarios it touches, and the full suite runs only at the points where it matters.

## Goals

- A PR cannot merge into `main` unless:
  - the scenarios its change touches pass on its head commit;
  - an audit finds no missing or stale scenario;
  - a light review finds no blocking defect.
- A release cannot be tagged unless the full scenario suite passes on the commit being tagged.
- Anyone can run the full suite by hand.
- A failure says what failed and where to read why: the grader's lines, the transcript, the audit's or review's finding.

## Non-goals

- Running the full suite on every push, or on a schedule. There is no nightly run.
- Committing results to a PR branch. CI reports; recording a run in a scenario file's `Results` section stays a person's (or an agent's) job, as today.
- Replacing `/spx:gauntlet` or `/spx:review-loop`. CI is the backstop for any merge path, not the main review.

## Anti-goals

These would make it a failure even if it technically worked:

- **A check people learn to ignore.** Random model failures that turn CI red without a real fault train everyone to override it. Flakiness is handled (below), and the review blocks only on clear defects.
- **A review as harsh as `/spx:review-loop`.** That review has historically been too harsh on changes that cannot be verified by running code, like most of this repo's prose. The CI review must not block a change for being unverifiable, for its wording, or for lacking a test that prose cannot have.
- **Cost that grows with pushes rather than with change.**

## Constraints

- **Model.** Every agent run uses Claude Code headless (`claude -p`) with `--model opus --effort medium`.
- **Auth.** A long-lived OAuth token from the owner's Claude subscription, in the repo secret `CLAUDE_CODE_OAUTH_TOKEN`. The owner makes it on their own machine and adds it:

  ```bash
  claude setup-token
  gh secret set CLAUDE_CODE_OAUTH_TOKEN --repo spxrogers/spxmode
  ```

  (`gh` prompts for the value, so it stays out of shell history.) No job may also set `ANTHROPIC_API_KEY`, because the CLI prefers an API key over the token. *(Owner, 2026-12-07: this replaced the API key the first runs used, after one day of runs crossed the API spend alert.)*
- **Forks.** Runs use the `pull_request` event, never `pull_request_target`, so a PR from a fork gets no secret, and fork code never runs with the token. Same-repo PRs are the owner's or his agents', and are trusted. On a fork PR the `scenarios` and `audit` gates **fail**, never skip, because GitHub counts a skipped required check as passed. The failure says to push the branch into this repo after reading it, which runs the checks there. *(Builder's call, 2026-12-07.)*
- **Enforcement needs branch protection.** The owner makes the new gate jobs required checks on `main` (named below). CI alone cannot stop a merge.
- **Branches must be up to date before merging** (set on `main` by the owner, 2026-12-07). A PR that falls behind main merges main in, which reruns its selected scenarios on the new head, so a verdict is never stale against main.
- **The scenario rules stay the source of truth.** The runner and grader follow `docs/scenarios/README.md` exactly as a person running a scenario does today. CI wraps that process and does not restate it.

## Approaches

| Approach | Trade-off |
|---|---|
| A. Every scenario on every push | Most coverage, simplest. About 5M tokens and 20 to 40 minutes per push. With 48 model runs per push, random failures become near certain, so people learn to ignore red. |
| B. Only the touched scenarios, plus an audit, as required checks | Cost follows the change, about 1M tokens for a typical PR. Misses drift between skills that a file mapping cannot see. |
| **C. B, plus the full suite as a gate on `release-tag` and on a manual trigger** | B's cost, plus a full run only at release. The release gate catches cross-skill drift before a version ships. |

**Picked: C** (owner, 2026-12-07); **changed to B plus a manual full run** (owner, 2026-12-13): `release-tag` no longer runs the full suite, because the PR gate already runs what a change touches and a full run per release cost more than the drift it could catch. `scenarios-full` is still run by hand. The release-gate text below is left as first written. The owner then added a light-touch review to the audit job, with no nightly run and the model set to Opus at medium effort.

## Design

### Changes made while planning (2026-12-07)

These change the design below; the text below is left as first written.

- The extra-scenario agent runs in the `scenarios` workflow, as a small read-only step before the matrix, not in the audit, so a label rerun never touches the scenario result.
- There are two sticky PR comments (`<!-- spx-ci:scenarios -->` and `<!-- spx-ci:audit -->`) instead of one, because two workflows writing one comment would race.
- A label event re-judges the stored audit output for the same head sha (artifact `audit-output-<sha>`) with the current labels. This replaces "exits at once", which GitHub cannot do (any finished run replaces the check result). With nothing usable stored, the agent runs.
- The harness files `scripts/run-scenario.mjs`, `scripts/prompts/runner.md` and `scripts/prompts/grader.md` are shared files too.
- The workflows were proven live on a throwaway probe PR based on the work branch before the main PR's full run.
- `release-tag` gained a `resolve` job that validates and resolves the commit to a full sha, which both the scenario gate and the tag use.

### Triggers

Two PR workflows, so that adding a label never reruns or replaces the scenario result. A skipped required job on the same commit would count as passed. *(Builder's call, 2026-12-07.)*

- **`scenarios` workflow:** `pull_request` on `opened`, `synchronize`, `reopened` and `ready_for_review`.
- **`audit` workflow:** the same events, plus `labeled` and `unlabeled` for the two override labels only. A run for any other label exits at once without replacing the earlier result.
- **For both workflows:**
  - Draft PRs are skipped.
  - Each has one concurrency group per PR, with `cancel-in-progress`, so a new push cancels the stale run. The gate is always on the current head.
- **Full suite:** a reusable workflow, run in two ways:
  - from `release-tag`, as a job that must pass before the tag job runs, on the commit being tagged;
  - by hand (`workflow_dispatch`, input: a ref, default `main`).

### Choosing scenarios for a PR

A script in `scripts/` (Node, like `check.mjs`, with tests) prints the scenarios to run. It is deterministic, and the audit can add to its list but never remove from it.

1. **By path.** It reads each scenario's `Skill` section and collects every `$PLUGIN/...` path it names (for example `skills/maestro/`, `agents/statechart-worker.md`). For each `skills/<name>/` folder, it also collects the `skills/<other>/` folders that skill's own files reference by path.
2. **Direct hits.** A scenario is selected when the PR changes any file under one of its collected paths, or changes the scenario's own file.
3. **Gauntlet stages.** The gauntlet names its stages by a template (`skills/<stage>/`), so a literal scan finds nothing. The script expands it from the gauntlet's stage list (comment-adjudicator, review-loop, maintain-verification, maintain-formal-verification, verify). A change to any stage skill then selects the gauntlet scenarios that run stages. *(Builder's call, 2026-12-07.)*
4. **Shared files select every scenario:** `skills/configure/settings.md` (every skill reads it), `docs/scenarios/README.md` and `docs/scenarios/sim/`.
5. **Nothing else selects one.** A change to `.github/`, `scripts/`, `README.md` or `docs/design/` alone selects no scenario. The audit still runs and can ask for some.

### Running a scenario

Each selected scenario is one matrix job:

1. **Runner.** A `claude -p` run with a prompt equivalent to the one used by hand on 2026-12-07. It is given the scenario path and `PLUGIN` (the checkout), is pointed at the README's runner section, and returns the transcript path.
2. **Grader.** A second `claude -p` run, allowed only the Read tool, given the README's grader section, the scenario file and the transcript. It prints the per-criterion lines and a `Verdict:` line.
3. **Result.** The job passes on `Verdict: PASS`.
4. **Flakiness.**
   - A `Verdict: FAIL`, or a grader line marked `runner deviation`, gets one rerun with a fresh runner and a fresh grader.
   - The job fails only if the rerun also fails.
   - Both runs' grader output is kept.
   - **No override.** There is no label that clears a scenario failure. A scenario that fails twice, or ends with no verdict, blocks the PR until it passes, or until the owner bypasses branch protection as admin. It is rare, and the owner wants to know each time (owner, 2026-12-07):
     - the PR comment mentions the owner (`@spxrogers`) on that failure;
     - the job opens an issue labelled `scenario-failure` for that scenario, or comments on the open one, with the PR, the head, both grader outputs and the run link, so a scenario that keeps failing shows up as a pattern.
   - **No verdict.** A run that ends with no `Verdict:` line (an API error, the turn limit, a provider refusal) is an infrastructure failure, not a FAIL. It is retried once more, and if it still has no verdict the job fails and says "no verdict", naming the cause it saw. *(Builder's call, 2026-12-07.)*
5. **Outputs.** Transcripts are uploaded as artifacts. The grader's lines go in the job summary.

A gate job, **`scenarios`**, depends on the matrix and is green only when every selected scenario passed. With no scenario selected, it is green and says so. This is the required check.

### The audit and the light review

One job, **`audit`**, also a required check. It is a single `claude -p` run given the PR's diff, the list of scenarios with their `What it checks` lines, and the selected list. It answers three things:

1. **Would a new scenario help?** Suggested when the diff adds or changes a main behaviour a skill tells an agent to perform, and no scenario's `What it checks` covers it; at most 3. The suggestion names the behaviour and the skill. Suggestions are posted and never block. *(Owner, 2026-12-07: "I nearly never want to be in the business of manually adding PR labels." A blocking version asked for a different set of scenarios on each run of one PR.)*
2. **Do existing scenarios need updating?** Yes when a scenario's Setup, simulated tools or pass criteria no longer match the skill's text after the diff. The finding names the scenario and what no longer matches. It may also add scenarios to run that the path rule missed. Those run in the same PR, as extra matrix entries, through a second stage of the `scenarios` gate.
3. **The light review:** one pass, blocking only on clear defects.
   - **Blocking:**
     - a statement that contradicts another file in the repo;
     - a broken path or cross-reference;
     - a rule `scripts/check.mjs` enforces, changed in prose without the check, or the reverse;
     - a factual error about what code or a tool does;
     - a scenario whose criteria the diff makes wrong.
   - **Never blocking:** wording, style, length, "could be clearer", a claim that cannot be verified by running code, or a missing test for prose.
   - When in doubt, a finding is not blocking. Non-blocking findings are posted, never block, and are capped at a handful.

A finding under 1 or 2 is satisfied when the same PR adds or changes the scenario it names. The audit runs on the full diff, so a scenario added in a later push clears it.

**Overrides.** A maintainer clears a finding with a label: `scenarios-ok` for findings under 2, `review-ok` for blocking review findings. Findings under 1 need no label. Both should be rare.

- Adding or removing one of the two labels re-runs only the `audit` workflow, which reads the labels.
- An override covers only the head it was granted on: on each new push (`synchronize`), the `audit` workflow removes both labels before it runs. *(Builder's call, 2026-12-07.)*
- An override is listed in the audit's report.

**Report.** One PR comment, updated in place on each run:

- the selected and added scenarios with each verdict;
- the audit's findings under 1 and 2;
- the review's blocking findings, then its non-blocking ones;
- any override in force.

The full report also goes in the job summary.

### The release gate

`release-tag` gains a first job that calls the full-suite workflow on the commit it would tag. The tag job `needs` it. The full suite runs all scenarios, with the same rerun rule, and fails on any failure. A manual full run reports the same way, in its job summary.

### Required checks the owner sets on `main`

`check`, `statechart` and `go` (as today), plus `scenarios` and `audit`.

## Left to the builder

- **Prompts.** The exact wording of the runner, grader and audit prompts. They must point at `docs/scenarios/README.md` rather than restate it, and must encode the review's blocking and never-blocking lists above word for word.
- **Installing Claude Code** in the workflow, and the CLI flags beyond `--model opus --effort medium`:
  - the tool permissions (the grader is Read-only);
  - `--max-turns`;
  - output format;
  - job timeouts.
- **How the audit passes added scenarios** to the second matrix stage.
- **Format and parsing.** The comment's format, and how the audit's machine-readable verdict is parsed (for example, a final JSON block).
- **Tests.** Tests for the selection script, in the style of `scripts/check.test.mjs`.
- **Docs.** Updating `docs/scenarios/README.md` to say scenarios also run in CI, and how its results relate to the `Results` sections.
