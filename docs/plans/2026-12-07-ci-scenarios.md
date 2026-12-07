# Plan: scenario runs, an audit and a light review in CI

> **Status:** Done (all checkpoints) · Base: `cc/great-galileo-o5op40@962ba89` (main@582382e plus the three commits that add the design) · Work branch: `ci/scenarios` (from the newest commit that changes this plan: the head of `cc/great-galileo-o5op40` after the review commits; if your session's environment mandates another branch name, use it and record it in the Progress log) · Last commit: 6504c15 (C3) · Review: done · Updated: 2026-12-07
>
> **If you are the lead, read this whole file before doing anything, then follow part 5.**

## 1. Goal

**Goal.** Make CI stop a bad merge into `main`, where bad means failing tests, failing scenarios or poor quality.

- **On every non-draft PR:** run the scenarios the change touches, and an audit that asks for new or updated scenarios and gives a light-touch review. Both are required checks.
- **Before a release tag:** run all scenarios.

**Source.** `docs/superpowers/specs/2026-12-07-ci-scenarios-design.md`, approved by the owner on 2026-12-07. The lead may open it. Every value it fixes is copied below, word for word.

**Values fixed by the source** (copy these exactly):

- **The job summary.** The full report also goes in the job summary, for the scenarios gate and for the audit.

- **Agent calls.** Every agent call is `claude -p` with `--model opus --effort medium`.
- **Auth.** The repo secret `CLAUDE_CODE_OAUTH_TOKEN`, a subscription token from `claude setup-token`; it cannot be read from here, so the workflows check for it (T5's preflight). *(Changed after the build, 2026-12-07: the plan was built and first run with `ANTHROPIC_API_KEY`, which the owner replaced, as the spec's Auth constraint records.)*
- **Events.** Use `pull_request`, never `pull_request_target`.
- **Check names.** The required gate jobs are named exactly `scenarios` and `audit`.
- **Override labels:**
  - `scenarios-ok` clears audit findings of type new or stale scenario *(changed after the build, 2026-12-07: a new-scenario finding is now a suggestion that never blocks, so the label clears stale-scenario findings only)*;
  - `review-ok` clears blocking review findings;
  - no label clears a scenario failure.
- **Owner mention.** A scenario that ends failed or with no verdict mentions the owner (`@spxrogers`) in the PR comment.
- **Failure issue.** For that scenario, the job opens an issue labelled `scenario-failure`, or comments on the open one. It includes the PR, the head, both grader outputs and the run link.
- **Shared files.** These select every scenario: `skills/configure/settings.md`, `docs/scenarios/README.md`, `docs/scenarios/sim/`.
- **Changes that select nothing.** A change to `.github/`, `scripts/`, `README.md` or `docs/design/` alone selects no scenario.
- **The review's lists** (copy word for word into the audit prompt):
  - **Blocking:**
    - a statement that contradicts another file in the repo;
    - a broken path or cross-reference;
    - a rule `scripts/check.mjs` enforces, changed in prose without the check, or the reverse;
    - a factual error about what code or a tool does;
    - a scenario whose criteria the diff makes wrong.
  - **Never blocking:** wording, style, length, "could be clearer", a claim that cannot be verified by running code, or a missing test for prose.
  - "When in doubt, a finding is not blocking."

  These two lists and that sentence are the verbatim set (AC13). The spec's "non-blocking findings are posted, never block, and are capped at a handful" is implemented as a cap of 5, stated in the prompt in its own words; it is not part of the verbatim set.
- **Fork text** (exact): `This PR is from a fork, so CI has no credential to run scenarios or the audit. A maintainer reads the branch, pushes it into this repo, and the checks run there.` *(Changed after the build, 2026-12-07: built as "no key"; reworded with the workflows when CI moved to the subscription token.)*

**Acceptance criteria.**

| ID | Criterion |
|---|---|
| AC1 | `selectScenarios` on the real tree, given `["skills/maestro/ledger.md"]`, returns exactly the scenarios whose Skill section names `skills/maestro/`: S03, S04, S06, S08, S16 and S24. `all` is false. |
| AC2 | Given any one path in T1's `SHARED`, it returns every id `listScenarios` finds and `all: true`. The test lists the six shared paths as literals and does not loop over the exported `SHARED`. |
| AC3 | Given `["skills/review-loop/SKILL.md"]` on the real tree, it returns exactly S01, S02, S10 (the review-loop scenarios) and S17 to S22 (the gauntlet scenarios, whose skill runs stages). |
| AC4 | Given only `[".github/workflows/ci.yml", "README.md"]`, it returns no ids. |
| AC5 | `parseNameStatus` turns a rename line `R100\told\tnew` into both `old` and `new`, and a deletion line `D\tpath` into `path`. |
| AC6 | A scenario is selected by a change to its own file. A Skill section that names no `$PLUGIN/` path is selected only that way, or by a shared file. |
| AC7 | `parseVerdict` takes the last line starting `Verdict:`. The test's input holds a line that starts with `Verdict: PASS`, inside a quoted block, above a final `Verdict: FAIL`, and gives FAIL. With no such line, it gives NONE. |
| AC8 | `nextAction` returns the table's outcome for each sequence in T2. |
| AC8b | The filled grader prompt tells the grader to end with one line that is exactly `Verdict: PASS` or `Verdict: FAIL`, at the start of the line, with no markup. |
| AC9 | `runScenario`, run with the fake `claude`, gives `pass` after one attempt for `pass`; `fail` after two attempts for `fail,fail`; `pass` for `fail,pass`; and `no-verdict` for `crash,crash`, with a cause that contains `exit 3`. It never throws. |
| AC10 | `renderReport` mentions `@spxrogers` exactly when some outcome is `fail` or `no-verdict`, and lists those ids in `failed`. With nothing selected, it prints `No scenario touches this change.` |
| AC10b | `ci-github.mjs`, run against a fake `gh`:<br>- `upsertComment` PATCHes the comment carrying the marker, or POSTs one when there is none.<br>- With `recreate: true`, it DELETEs and then POSTs, so a mention notifies.<br>- `flagFailure` comments on an open issue with the exact title, or creates one with label `scenario-failure`.<br>- `ensureLabel` treats an HTTP 422 (the label exists) as success. |
| AC11 | `parseAudit` returns null for missing JSON, invalid JSON, or a missing key. `judgeAudit(null, [])` fails with reason `no verdict`. |
| AC12 | `judgeAudit` behaves as follows:<br>- A new-scenario or stale-scenario finding fails without `scenarios-ok` and passes with it, listing the override.<br>- A blocking finding fails without `review-ok` and passes with it.<br>- `scenarios-ok` does not clear a blocking finding.<br>- Non-blocking findings alone pass. *(Changed after the build, 2026-12-07: a new-scenario finding no longer blocks; only a stale-scenario finding needs `scenarios-ok`.)* |
| AC13 | `scripts/prompts/audit.md` contains, verbatim, every blocking line, the never-blocking line, and the sentence "When in doubt, a finding is not blocking." The test compares trimmed lines, with bullet markers stripped. |
| AC13b | `parseExtra` takes the last json array, drops unknown ids, and gives `[]` for invalid input. |
| AC14 | `actionlint` reports no errors on `.github/workflows/*.yml`. |
| AC15 | In `release-tag.yml`, the `tag` job `needs` a job that calls `scenarios-full.yml` on the commit to be tagged. |
| AC16 | On a fork PR, the `scenarios` and `audit` jobs fail with the fork text, rather than being skipped. Both gate jobs use `if: ${{ !cancelled() && github.event.pull_request.draft == false }}`; the `audit` job adds `&& needs.reset-overrides.result != 'failure'`, and `reset-overrides` skips fork PRs, so a fork's push still reaches the fork text. A run cancelled by a newer push opens no issue and posts no comment. This is checked by reading the workflows (part 6); a fork PR cannot be made from here. |
| AC17 | A real run, `node scripts/run-scenario.mjs S24 --out <dir>` with the real `claude`, ends with `outcome` `pass`, or with a real finding that the lead reports. |
| AC18 | On the probe PR (part 6), `scenarios` runs S13 plus any `added` ids, and upserts one comment marked `<!-- spx-ci:scenarios -->`. `audit` upserts one comment marked `<!-- spx-ci:audit -->`. Both reports also appear in the job summary. |
| AC19 | On the probe PR, whose audit fails on a deliberate broken path:<br>- adding `review-ok` turns `audit` green;<br>- pushing a commit then removes `review-ok`, and `audit` is red again;<br>- adding an unrelated label leaves `audit` red, because the stored audit output is judged again. |
| AC21 | On the probe PR, the extra-scenario step in `select` exits 0, with no `::warning::`, and its `added` output is a JSON array. |
| AC20 | `docs/scenarios/README.md` has a `## In CI` section, and the version is 0.1.4 in `.claude-plugin/plugin.json` and in `README.md`. |

**Non-goals.**

- No nightly or scheduled run.
- CI never commits or pushes.
- Results are not recorded into the scenario files' `Results` sections by CI.
- No replacement for `/spx:gauntlet`.
- No test with a real fork PR (AC16 is checked by reading).
- No cost cap beyond the selection rules.

**Decisions.**

| Question | Answer | Status | Who / when |
|---|---|---|---|
| Which approach? | C: only the touched scenarios plus an audit on PRs, as required checks; the full suite gates `release-tag`, and can be run by hand | confirmed | owner, 2026-12-07 |
| Model? | Opus at medium effort | confirmed | owner, 2026-12-07 |
| A nightly full run? | No; only at the trigger points | confirmed | owner, 2026-12-07 |
| A review in CI? | Yes, light touch; `/spx:review-loop` is too harsh on changes that cannot be verified | confirmed | owner, 2026-12-07 |
| An override for a scenario failure? | None. It is flagged to the owner (mention and issue), and he bypasses branch protection as admin if needed | confirmed | owner, 2026-12-07 |
| Up-to-date branches? | Required, by the ruleset "main: require up-to-date branches", which also requires `check`, `statechart` and `go` | confirmed | owner, 2026-12-07 |
| A fork PR? | The gates fail with the fork text, and never skip | confirmed | owner approved the design with this, 2026-12-07 |
| Separate workflows for scenarios and audit? | Yes, so a label event never reruns or replaces the scenario result | confirmed | owner approved the design with this, 2026-12-07 |
| Labels on a new push? | Both override labels are removed on `synchronize` | confirmed | owner approved the design with this, 2026-12-07 |
| Gauntlet stage paths? | `skills/<stage>/` expands to the five stage skills | confirmed | owner approved the design with this, 2026-12-07 |
| No verdict? | It is retried once; then the job fails, saying "no verdict" and naming the cause | confirmed | owner approved the design with this, 2026-12-07 |
| Where does the agent that adds extra scenarios run? | In the `scenarios` workflow, as a small Read-only agent step before the matrix, not in the audit. This keeps the scenario result out of label reruns. The spec places it in the audit. | confirmed | planner's proposal, confirmed by the owner, 2026-12-07 |
| One PR comment or two? | Two sticky comments, `<!-- spx-ci:scenarios -->` and `<!-- spx-ci:audit -->`, because two workflows writing one comment would race. The spec says one. | confirmed | planner's proposal, confirmed by the owner, 2026-12-07 |
| A label event on the audit? | On any `labeled` or `unlabeled` event, the audit judges again the stored agent output for the same head sha (artifact `audit-output-<sha>`) with the current labels, without running the agent. If none is stored, or the stored output parses to nothing, it runs the agent. An unrelated label can therefore never turn a failing audit green. The spec says "A run for any other label exits at once without replacing the earlier result", which GitHub cannot do: any finished run of the job replaces the result. | confirmed | planner's proposal, confirmed by the owner, 2026-12-07 |
| More shared files? | The harness files also select every scenario: `scripts/run-scenario.mjs`, `scripts/prompts/runner.md` and `scripts/prompts/grader.md`. A change to them can break any scenario. | confirmed | planner's proposal, confirmed by the owner, 2026-12-07 |
| A real local run before the live PR? | Yes: one real run of S24 through the harness (AC17), about 215k tokens. First the auth probe in part 2. If the probe fails, AC17 is recorded as could-not-run, C1 closes on its other checks, and the probe PR in C4 becomes the first real run. If the probe passes, AC17 must pass (rule 8). | confirmed | planner's proposal, confirmed by the owner, 2026-12-07 |
| Proving the workflows live? | On a throwaway **probe PR** whose base is the work branch, not `main`, so its diff holds only the probe. It selects one scenario and fails the audit on purpose. All live fixes are proven there before the main PR is marked ready, so the main PR pays for the full suite once. The probe PR is closed unmerged at the end. | confirmed | planner's proposal, confirmed by the owner, 2026-12-07 |
| Version? | Bump to 0.1.4 in `.claude-plugin/plugin.json` and the `README.md` "This is v…" line, as every recent PR has | confirmed | planner's proposal, confirmed by the owner, 2026-12-07 |

## 2. Read first

**Files to read before building.**

| Path:lines | Why |
|---|---|
| `docs/superpowers/specs/2026-12-07-ci-scenarios-design.md` (all) | The source design |
| `docs/scenarios/README.md:1-60` | What a runner does, and the transcript format. The prompts point here and must not restate it. |
| `docs/scenarios/README.md:60-75` | The grader's rules and output lines |
| `docs/scenarios/S08.md:1-11` | How a scenario's `## Skill` section names `$PLUGIN/...` paths |
| `docs/scenarios/S17.md:3-6` | The `skills/<stage>/` template in a Skill section |
| `skills/gauntlet/SKILL.md:3` | The five stages: comment-adjudicator, review-loop, the two maintain-verification skills, verify |
| `scripts/check.mjs:1-60` | House style for a Node ESM script: exports plus a CLI |
| `scripts/check.test.mjs:1-30` | House style for tests: `node:test`, `assert/strict`, fixtures under `scripts/fixtures/` |
| `.github/workflows/ci.yml` | The existing CI style: `actions/checkout@v4`, `actions/setup-node@v4` with node 22 |
| `.github/workflows/release-tag.yml` | The workflow that gains the gate |

**Docs.** `claude --help`, for these flags, each checked on CLI 2.1.337:

- `-p`, `--model`, `--effort`, `--permission-mode`, `--tools`, `--add-dir`, `--setting-sources`, `--strict-mcp-config`, `--disable-slash-commands`;
- `--max-turns`, which is print mode only, documented at code.claude.com/docs/en/cli-reference.

**Code to copy.**

- `scripts/check.mjs`: an ESM module with named exports, and a CLI guarded by `import.meta.url === pathToFileURL(process.argv[1]).href` (or the equivalent check.mjs uses).
- `.github/workflows/ci.yml:10-17`: the setup steps of a job.

**Commands** (each run while planning on 2026-12-07; copy exactly):

| Purpose | Command | Notes |
|---|---|---|
| Set up | `go install github.com/rhysd/actionlint/cmd/actionlint@v1.7.12` | Installs to `$(go env GOPATH)/bin`, outside the repo. Run it before C2. Node 22 needs nothing. |
| Test, all | `node --test scripts/*.test.mjs` | Was 38 pass, 0 fail at base |
| Test, one file | `node --test scripts/select-scenarios.test.mjs` | *Expected, not yet runnable* |
| Repo check | `node scripts/check.mjs` | Was `ok: 16 skills` at base |
| Workflow lint | `"$(go env GOPATH)/bin/actionlint" .github/workflows/*.yml` | Was clean at base (actionlint 1.7.12, go 1.24.7) |
| Full check | `node --test scripts/*.test.mjs && node scripts/check.mjs && "$(go env GOPATH)/bin/actionlint" .github/workflows/*.yml` | The final gate |
| Run it like a user | `node scripts/run-scenario.mjs S24 --out "$(mktemp -d)"` | *Expected, not yet runnable.* It needs `claude` on PATH and authenticated (CLI 2.1.337 was present). |
| Install the CLI in CI | `npm i -g @anthropic-ai/claude-code@2.1.337` | Pinned to the version whose flags were checked |
| Open a PR | `gh api repos/spxrogers/spxmode/pulls -f title=… -f head=… -f base=… -F body=@file -F draft=true` | `gh pr` commands fail with HTTP 403 in the cloud session, because GraphQL is blocked |
| Mark a PR ready | `gh api -X POST repos/spxrogers/spxmode/pulls/<n>/ccr/ready_for_review` | Specific to the cloud session's proxy, and untested; it is not a public GitHub REST endpoint. If it fails, ask the human to press Ready (rule 8 already has them present). |
| Auth probe (before AC17) | `echo ok \| claude -p --model opus --effort medium --max-turns 1 --setting-sources project --strict-mcp-config --disable-slash-commands` | Exit 0 with output: authenticated |

**Project rules the builder must obey** (from the repo's conventions and its last PRs):

- Commit messages end with the session's attribution lines, as the harness gives them.
- "Merge main and never rebase. To bring your branch up to date, merge the current main into it. Never rebase and never force-push." (`skills/maestro/briefs/footer.md`)
- Scenario fixtures use invented names and `example.invalid` addresses only (`docs/scenarios/README.md:12`).

**Environment gotchas.**

- **`docs/` is not checked.** `scripts/check.mjs` scans `skills/`, `agents/` and `README.md`, so prompt files under `scripts/prompts/` and docs under `docs/` are not link-checked.
- **The statechart CI job needs `npm ci`** in `skills/statechart/scripts`. Leave it alone.
- **Actions permissions are blocked here.** In the cloud session that planned this, the GitHub Actions secrets and variables API was refused by the proxy, so the secret's presence could not be read. The owner said he set it. Reading runs and check-runs worked.
- **`gh` in Actions** needs `GH_TOKEN: ${{ github.token }}` in each step's env.

**Agent isolation.** Every `claude -p` call in this plan carries the **isolation flags** `--setting-sources project --strict-mcp-config --disable-slash-commands`. Without them, a call made in a developer's environment loads that user's installed plugins (for example an older installed `spx`, whose skill text would be tested instead of the checkout's), their settings and their MCP connectors, with every permission bypassed. `--bare` is not used, because it accepts only `ANTHROPIC_API_KEY`, and the C1 run may authenticate another way.

**Known noise in version-control status:** none.

## 3. Tasks

T1 to T4 own disjoint new files and run in parallel. T5 wires them into workflows, and T6 documents and ships.

### T1: Choose the scenarios

- **Owns:**
  - `scripts/select-scenarios.mjs`
  - `scripts/select-scenarios.test.mjs`
  - `scripts/fixtures/select/` (a mini tree: `skills/a/SKILL.md`, which references `skills/b/`; `skills/b/SKILL.md`; `skills/gauntlet/SKILL.md`; `skills/review-loop/SKILL.md`; and `docs/scenarios/` holding `S01.md` for a, `S02.md` for b, `S03.md` naming `skills/gauntlet/` and `skills/<stage>/`, and `S04.md` with no `$PLUGIN/` path)
- **Change.** Implement the exports and CLI below, with prefix matching: a folder path ends in `/`, and a file path matches exactly. A scenario is always selected by a change to its own file.
- **Provides:**
  - `GAUNTLET_STAGES: string[]`, which is `["comment-adjudicator", "review-loop", "maintain-verification", "maintain-formal-verification", "verify"]`.
  - `SHARED: string[]`, which is `["skills/configure/settings.md", "docs/scenarios/README.md", "docs/scenarios/sim/", "scripts/run-scenario.mjs", "scripts/prompts/runner.md", "scripts/prompts/grader.md"]`.
  - `listScenarios(root: string): Array<{ id: string, file: string, paths: string[], whatItChecks: string }>`.
    - `paths` are repo-relative: every `$PLUGIN/<path>` in the `## Skill` section, with `skills/<stage>/` expanded to `GAUNTLET_STAGES`.
    - For each `skills/<x>/` among them, it adds every `skills/<y>/` string found in files under `skills/<x>/`. This goes one level only: it scans the folders the Skill section names, never the folders the scan found. It skips `skills/configure/`, which SHARED covers. A `skills/<stage>/` literal found there expands to `GAUNTLET_STAGES` too, so the gauntlet's scenarios depend on its stages.
    - `file` is repo-relative.
    - `whatItChecks` is the first paragraph under `## What it checks`.
  - `parseNameStatus(text: string): string[]`, over `git diff --name-status` output. It gives both paths of `R`/`C` lines.
  - `selectScenarios(root: string, changed: string[]): { all: boolean, ids: string[] }`, with ids sorted.
  - CLI:
    - `node scripts/select-scenarios.mjs --base <sha> --head <sha>` runs `git diff --name-status <base>...<head>` and prints `{"all":…,"ids":[…]}`;
    - `--list` prints `listScenarios(root)` as JSON;
    - the root is the repo root, taken from the script's location.
- **Copy:** `scripts/check.mjs` (`walk`, `read` and the CLI shape).
- **Pitfalls:**
  - The real S17 Skill line has `$PLUGIN/skills/<stage>/`, with angle brackets.
  - Skill lines contain trailing prose and backticks, so match `\$PLUGIN/([^\s\`)]+)`.
  - `skills/statechart/` contains `node_modules` when `npm ci` has run; skip it as `check.mjs` does.
- **Proof:** `node --test scripts/select-scenarios.test.mjs` passes, with tests for AC1–AC6. AC1–AC4 use the real tree; AC5 and AC6 use the fixture. AC1 and AC3 pin literal ids. AC2 compares against `listScenarios(root)`, so adding a scenario later breaks no test.
- **Runs:** parallel.

### T2: Run one scenario, with retries

- **Owns:**
  - `scripts/run-scenario.mjs`
  - `scripts/run-scenario.test.mjs`
  - `scripts/prompts/runner.md`
  - `scripts/prompts/grader.md`
  - `scripts/fixtures/fake-claude/claude`, an executable sh script
- **Change.** Implement the exports and CLI below, and write the two prompts.
- **Provides:**
  - `parseVerdict(text: string): { verdict: "PASS" | "FAIL" | "NONE", deviation: boolean }`.
    - The verdict comes from the last line matching `/^Verdict:\s*(PASS|FAIL)\b/m`.
    - `deviation` is true when the text contains `runner deviation`.
  - `nextAction(attempts: Array<{ verdict: string, deviation: boolean }>): "pass" | "fail" | "no-verdict" | "retry"`. The rules, in order:
    1. The last attempt is PASS: `pass`.
    2. Two or more attempts are each FAIL or have a deviation: `fail`.
    3. Two or more attempts are NONE: `no-verdict`.
    4. Otherwise: `retry`.
  - `runScenario({ id: string, root: string, out: string, claude?: string }): Promise<{ id, outcome, attempts: Array<{ verdict, deviation, cause, dir }> }>`.
    - Attempt n runs in `<out>/<id>/attempt-<n>/`. The result is also written to `<out>/<id>/result.json`.
    - **Runner call:** `<claude> -p --model opus --effort medium --permission-mode bypassPermissions --max-turns 200` plus the isolation flags (part 2), with `runner.md` filled in on stdin, a 30-minute timeout, cwd the attempt folder, and env `SPX_OUT=<attempt folder>`.
    - **Grader call:** `<claude> -p --model opus --effort medium --tools Read --max-turns 30 --add-dir <root>` plus the isolation flags, with `grader.md` filled in on stdin, a 10-minute timeout, and cwd the attempt folder. Its stdout is saved to `grader.txt` in the attempt's folder.
    - **`cause`:** one of `timeout`, `exit <code>`, `no transcript`, `no verdict line`, or `""`. When several apply, the first in that order wins.
    - **Attempts.** `nextAction` allows at most 3 attempts.
    - **`dir`** is stored relative to `<out>`.
    - An existing `<out>/<id>` is cleared first.
    - **Environment.** The child's env is `process.env` minus every key starting `CLAUDE_CODE_` and the key `CLAUDECODE`, plus `SPX_OUT`. That way a nested CLI never inherits the parent session's id, socket or remote flags.
    - A missing `transcript.md` after the runner means the grader is not called; that attempt's verdict is NONE.
  - **The prompts.** Placeholders `{{SCENARIO}}` (an absolute path), `{{PLUGIN}}` (the repo root), `{{OUT}}` (the attempt's folder) and `{{TRANSCRIPT}}`.
    - `runner.md` tells the agent to:
      - read `{{PLUGIN}}/docs/scenarios/README.md`, the sections "Scenario runs", "Files" and "The runner", and not "The grader";
      - follow them exactly, for the scenario at `{{SCENARIO}}`;
      - never call real cloud-session tools, `gh` or the network;
      - modify nothing under `{{PLUGIN}}`;
      - "When you stop, copy `$SCRATCH/transcript.md` to `{{OUT}}/transcript.md`."
    - `grader.md` tells the agent to:
      - read only the sections "The grader" and "Writing a criterion", the scenario file and `{{TRANSCRIPT}}`;
      - grade against Pass criteria and ignore any earlier Results;
      - output the README's grader lines, then end with one line that is exactly `Verdict: PASS` or `Verdict: FAIL`, at the start of the line, with no bold or other markup (the README gives no line format; this prompt fixes it).
  - **CLI:** `node scripts/run-scenario.mjs <id> --out <dir> [--claude <path>]`.
    - It appends a `### <id>: <outcome>` heading and the last attempt's `grader.txt` to `$GITHUB_STEP_SUMMARY`, when that is set.
    - It exits 0 on `pass` and 1 otherwise.
  - **The fake `claude`:**
    - It pops the first line of the file named by `$FAKE_SCRIPT` on each call that has `--permission-mode` (a runner call). For that outcome, `pass` and `fail` write `$SPX_OUT/transcript.md`; `notranscript` writes nothing; `crash` exits 3.
    - On a grader call, it prints `Verdict: PASS` or `Verdict: FAIL` to match the last runner outcome, which it records in `$FAKE_SCRIPT.last`.
- **Copy:** `scripts/check.mjs`, for the CLI shape.
- **Pitfalls:**
  - Use `child_process.spawn` with a timeout and a kill. Never `execSync`: a hung CLI must become `timeout`, not a hung job.
  - Never throw out of `runScenario`; record causes instead.
- **Proof:** `node --test scripts/run-scenario.test.mjs` passes, with tests for AC7–AC9, AC8b (the filled grader prompt contains `Verdict: PASS` and `Verdict: FAIL` and the no-markup instruction), and this `nextAction` table:

  | Attempts | Outcome |
  |---|---|
  | `[PASS]` | `pass` |
  | `[FAIL]` | `retry` |
  | `[FAIL, PASS]` | `pass` |
  | `[FAIL, FAIL]` | `fail` |
  | `[FAIL+deviation]` | `retry` |
  | `[FAIL+deviation, FAIL]` | `fail` |
  | `[NONE]` | `retry` |
  | `[NONE, NONE]` | `no-verdict` |
  | `[FAIL, NONE, FAIL]` | `fail` |
  | `[NONE, PASS]` | `pass` |
- **Runs:** parallel.

### T3: The scenarios report

- **Owns:** `scripts/scenario-report.mjs`, `scripts/scenario-report.test.mjs`, `scripts/ci-github.mjs`, `scripts/ci-github.test.mjs` and `scripts/fixtures/fake-gh/gh`.
- **Change.** Implement the exports and CLIs below. `ci-github.mjs` holds every GitHub call the workflows make, so that logic is tested rather than left in YAML shell.
- **Provides:**
  - `renderReport({ selected: { all: boolean, ids: string[] }, added: string[], results: Array<{ id, outcome, attempts }>, runUrl: string, owner: string }): { markdown: string, failed: string[] }`.
    - The markdown's first line is `<!-- spx-ci:scenarios -->`.
    - Then a table with one row per id in `selected.ids ∪ added`, sorted: id, `added` when it is in `added`, outcome, the number of attempts, and the last cause. A result whose id is in neither is ignored.
    - When that union is empty, it prints `No scenario touches this change.`
    - If `failed` is non-empty, a line: `@<owner>: <ids> failed or gave no verdict. No label clears this; see the run: <runUrl>`.
    - A selected id with no result counts as `no-verdict`, with cause `no result`.
  - **`ci-github.mjs`.** Every function takes `gh(args: string[]): Promise<{ status: number, json: any }>` as its last argument; the default runs `gh api` (with `-i` to read the status) and needs `GH_TOKEN` in the environment.
    - `upsertComment({ repo, pr, marker, body, recreate = false }, gh): Promise<void>`. It finds the issue comment whose body contains `marker`, and PATCHes it. With none, it POSTs one. With `recreate`, it DELETEs the old one and POSTs a new one, because GitHub sends no notification for a mention added by an edit.
    - `ensureLabel({ repo, name: "scenario-failure", color: "B60205" }, gh): Promise<void>`. It POSTs the label, and treats HTTP 422 (already exists) as success.
    - `flagFailure({ repo, id, pr, sha, runUrl, details }, gh): Promise<void>`. It calls `ensureLabel`, finds an open issue labelled `scenario-failure` titled exactly `Scenario <id> failed in CI`, and comments on it, or creates it with that title and label. The body holds the PR link, the sha, the run URL and `details` (the last two attempts' `grader.txt`).
    - CLI:
      - `node scripts/ci-github.mjs comment --repo <r> --pr <n> --marker <m> --body-file <f> [--recreate]`
      - `node scripts/ci-github.mjs flag --repo <r> --pr <n> --sha <s> --run-url <u> --id <id> --details-file <f>`
    - **Lists are paginated:** comment and issue lists use `per_page=100` and follow pages until one comes back short.
    - **The fake `gh`:** it appends its argv to `$FAKE_GH_LOG` and answers from `$FAKE_GH_ANSWERS`, a JSON map from `<METHOD> <path>` to `{ status, json }`. It prints what `gh api -i` prints: an `HTTP/2.0 <status>` line, headers, a blank line, then the body. The tests drive the default wrapper with `PATH` pointing at the fake, so the real parsing is tested.
  - CLI: `node scripts/scenario-report.mjs --results <dir> --selected <json> --added <json> --run-url <url> [--owner spxrogers]`.
    - `--selected` is the `{"all":…,"ids":[…]}` JSON that T1's CLI prints.
    - A missing `--results` folder means no results.
    - It reads `<dir>/**/result.json` and prints the markdown.
    - It writes `failed=<json>` to `$GITHUB_OUTPUT`, when that is set.
- **Copy:** `scripts/check.mjs`.
- **Pitfalls:** results come from downloaded artifacts in nested folders, so search recursively.
- **Proof:** `node --test scripts/scenario-report.test.mjs scripts/ci-github.test.mjs` passes, with:
  - AC10's cases;
  - `a selected id with no result is no-verdict`;
  - `an added id that fails is in failed and mentioned`;
  - AC10b's four cases;
  - `the marker is found on the second page of comments`.
- **Runs:** parallel.

### T4: The audit prompt and judging it

- **Owns:** `scripts/prompts/audit.md`, `scripts/prompts/select-extra.md`, `scripts/audit.mjs` and `scripts/audit.test.mjs`.
- **Change.** Write the two prompts and implement the exports and CLI below.
- **Provides:**
  - **`audit.md`.** Placeholders `{{DIFF_FILE}}`, `{{SCENARIOS_FILE}}` (the `--list` JSON) and `{{PLUGIN}}`. The agent is allowed `Read,Grep,Glob`, so it can look for contradictions and broken paths. It asks three questions:
    1. **Is a new scenario needed?** Yes when the diff adds or changes behaviour a skill tells an agent to perform, and no scenario's `whatItChecks` covers it. *(Changed after the build, 2026-12-07: the prompt now asks "Would a new scenario help?" and returns at most 3 suggestions for main behaviours, which never block.)*
    2. **Does an existing scenario need updating?** Yes when its Setup, simulated tools or pass criteria no longer match the skill's text after the diff.
    3. **The light review**, with the verbatim set from part 1.

    A finding under 1 or 2 that the diff itself already addresses (it adds or updates that scenario) is not reported. Non-blocking findings are capped at 5. The output ends with one fenced `json` block:

    ```json
    {"new_scenarios":[{"skill":"","behaviour":""}],"stale_scenarios":[{"scenario":"","mismatch":""}],"review":{"blocking":[{"file":"","line":0,"finding":""}],"non_blocking":[{"file":"","line":0,"finding":""}]}}
    ```
  - **`select-extra.md`.** Placeholders `{{DIFF_FILE}}`, `{{SCENARIOS_FILE}}` and `{{SELECTED}}`. It asks which further scenarios the diff could change the outcome of, beyond `{{SELECTED}}`. Its output ends with one fenced `json` block holding an array of ids, `[]` when there are none.
  - `parseAudit(text: string): object | null`. It takes the last ```` ```json ```` block, and returns null when the block is missing or not valid JSON, or when `new_scenarios`, `stale_scenarios`, `review.blocking` or `review.non_blocking` is not an array.
  - `parseExtra(text: string, known: string[]): string[]`. It takes the last json array, and drops ids that are not in `known`. Invalid input gives `[]`.
  - `judgeAudit(audit: object | null, labels: string[]): { pass: boolean, reason: string, markdown: string }`.
    - The markdown's first line is `<!-- spx-ci:audit -->`. It then has sections for the scenario findings, blocking findings, non-blocking findings, and overrides in force.
    - `null` gives `{ pass: false, reason: "no verdict" }`.
  - CLI:
    - `node scripts/audit.mjs prompt <template path> --diff <file> --list <file> --plugin <dir> [--selected <ids json>]` prints the template with its placeholders filled, for the workflows to pipe into `claude -p`.
    - `node scripts/audit.mjs judge --output <agent stdout file> --labels <comma list>` prints the markdown, and exits 0 on pass and 1 on fail. A missing or empty output file judges as `null`.
    - `node scripts/audit.mjs extra --output <file> --known <json>` prints the JSON array; a missing file prints `[]`.
    - `node scripts/audit.mjs check --output <file>` exits 0 when `parseAudit` returns an object, and 1 otherwise. The workflow uses it to decide whether a stored output is usable.
- **Copy:** `scripts/check.mjs`.
- **Pitfalls:** the AC13 test reads the lists from `docs/superpowers/specs/2026-12-07-ci-scenarios-design.md` (point 3 of *The audit and the light review*), a durable file, not from this plan.
- **Proof:** `node --test scripts/audit.test.mjs` passes, with AC11–AC13, AC13b, and `prompt fills every placeholder`.
- **Runs:** parallel.

### T5: The workflows

- **Owns:**
  - `.github/workflows/scenario-run.yml`
  - `.github/workflows/scenarios.yml`
  - `.github/workflows/scenarios-full.yml`
  - `.github/workflows/audit.yml`
  - `.github/workflows/release-tag.yml`
- **Change.** Write the five workflows below.
- **Uses:** the CLIs of T1–T4, exactly as named there.
- **Rules for every workflow:**
  - **Agent calls.** Every `claude -p` call carries `--model opus --effort medium` and the isolation flags (part 2).
  - **`gh` steps.** Every step that runs `gh` or `ci-github.mjs` sets `env: GH_TOKEN: ${{ github.token }}`.
  - **Permissions.** The top level of each workflow is `permissions: contents: read`. A job asks for more only as listed below.
  - **The CLI** is installed with `npm i -g @anthropic-ai/claude-code@2.1.337`.
  - **Preflight.** Any job that calls `claude` first fails with `CLAUDE_CODE_OAUTH_TOKEN is not set for this repo` when `secrets.CLAUDE_CODE_OAUTH_TOKEN` is empty.
- **The workflows:**
  - **`scenario-run.yml`** (`on: workflow_call`):
    - Inputs: `ref` (a full sha) and `ids` (a JSON array string). Secret: `CLAUDE_CODE_OAUTH_TOKEN`, required.
    - Job `run`:
      - `permissions: contents: read`;
      - `if: inputs.ids != '[]'`;
      - `strategy: { fail-fast: false, max-parallel: 6, matrix: { id: ${{ fromJSON(inputs.ids) }} } }`, with `timeout-minutes: 150` (3 attempts of 30 + 10 minutes, plus setup).
    - Steps:
      1. The preflight.
      2. Check out `ref` with `persist-credentials: false`, then set up Node 22.
      3. Install the CLI.
      4. Run `node scripts/run-scenario.mjs ${{ matrix.id }} --out "$RUNNER_TEMP/out"`, with env `CLAUDE_CODE_OAUTH_TOKEN`.
      5. Upload the artifact `scenario-${{ matrix.id }}` from `$RUNNER_TEMP/out`, with `if: always()`.
  - **`scenarios.yml`:**
    - **Trigger:** `on: pull_request: types: [opened, synchronize, reopened, ready_for_review]`.
    - **Concurrency:** `scenarios-${{ github.event.pull_request.number }}`, with cancel-in-progress.
    - **Job `select`:**
      - `if: github.event.pull_request.draft == false`.
      - Check out the head sha with `fetch-depth: 0` and `persist-credentials: false`.
      - **Fork check:** `github.event.pull_request.head.repo.full_name != github.repository` means a fork. On a fork, it outputs `fork=true` and stops there.
      - Otherwise:
        1. Set up Node 22, install the CLI, then run the preflight.
        2. Run the T1 CLI on the PR's base sha and head sha.
        3. Unless `all` is set: write the diff (`git diff <base>...<head>`) and the `--list` JSON under `$RUNNER_TEMP`, then fill `select-extra.md` with `audit.mjs prompt`.
        4. Run `claude -p --tools Read,Grep,Glob --max-turns 30 --add-dir "$RUNNER_TEMP"` with that prompt, then `audit.mjs extra`.
        5. If that agent step fails or times out (10 minutes), the extras are `[]`, with a `::warning::`. It never fails the job.
      - Outputs: `selected` (T1's `{"all":…,"ids":[…]}`), `ids` (the union of T1's ids and the extras, sorted), `added` (the extra ids) and `fork`.
    - **Job `run`:**
      - `needs: select`;
      - `if: needs.select.outputs.fork != 'true' && needs.select.outputs.ids != '[]'`;
      - `permissions: contents: read`;
      - `uses: ./.github/workflows/scenario-run.yml`, with `ref` the head sha, `ids`, and `secrets: inherit`.
    - **Job `scenarios`:**
      - `needs: [select, run]`;
      - `if: ${{ !cancelled() && github.event.pull_request.draft == false }}`;
      - `permissions: contents: read, pull-requests: write, issues: write`.
      - Steps:
        1. If fork, print the fork text and `exit 1`.
        2. Check out the head sha with `persist-credentials: false`, and set up Node 22.
        3. If `needs.select.result` is not `success`, `exit 1` with "selection failed", posting nothing.
        4. Download all `scenario-*` artifacts.
        5. Run `scenario-report.mjs` with `--selected '${{ needs.select.outputs.selected }}'`, `--added`, and the run URL. Append the markdown to `$GITHUB_STEP_SUMMARY`.
        6. Run `ci-github.mjs comment` with marker `<!-- spx-ci:scenarios -->`, and `--recreate` when `failed` is non-empty, so the mention notifies.
        7. Only when `needs.run.result` is `success` or `failure` (it produced results): run `ci-github.mjs flag` for each failed id, with the last two attempts' `grader.txt` as details.
        8. `exit 1` if `failed` is non-empty, or if `needs.run.result` is `failure` or `cancelled`.
  - **`scenarios-full.yml`:**
    - **Triggers:** `workflow_dispatch` with input `ref`, default `main`; and `workflow_call` with input `ref` (a full sha) and the secret `CLAUDE_CODE_OAUTH_TOKEN`.
    - **Job `list`:** checks out `ref`, and resolves it to a full sha with `git rev-parse HEAD`. It outputs that `sha`, and every id from `select-scenarios.mjs --list`. Job `run` gets that sha, never the branch name.
    - **Job `run`:** calls `scenario-run.yml` with all ids, `permissions: contents: read` and `secrets: inherit`.
    - **Job `full-suite`:**
      - `if: ${{ !cancelled() }}`;
      - it checks out the sha with `persist-credentials: false`, sets up Node 22, downloads the artifacts, and writes `scenario-report.mjs` output (selected = `{"all":true,"ids":[…all…]}`) to `$GITHUB_STEP_SUMMARY`;
      - it fails on any failure;
      - it posts no comment and opens no issue.
  - **`audit.yml`:**
    - **Trigger:** `on: pull_request: types: [opened, synchronize, reopened, ready_for_review, labeled, unlabeled]`.
    - **Concurrency:** `audit-${{ github.event.pull_request.number }}`, with cancel-in-progress.
    - **Job `reset-overrides`:**
      - Runs on every event, drafts included, so an override never survives a push made while the PR was a draft.
      - `if: github.event.action == 'synchronize' && github.run_attempt == 1`;
      - `permissions: issues: write, pull-requests: write`.
      - It deletes both override labels with `gh api -X DELETE repos/$REPO/issues/$N/labels/<label>`, treating HTTP 404 as success. Any other error fails the job.
    - **Job `audit`:**
      - `needs: reset-overrides`;
      - `if: ${{ !cancelled() && github.event.pull_request.draft == false && needs.reset-overrides.result != 'failure' }}`;
      - `permissions: contents: read, pull-requests: write, issues: write, actions: read`.
      - Steps:
        1. If fork, print the fork text and `exit 1`.
        2. Check out the head sha with `fetch-depth: 0` and `persist-credentials: false`, set up Node 22, and install the CLI.
        3. The preflight.
        4. Read the current labels from the API, not from the event payload.
        5. If the action is `labeled` or `unlabeled`, look for the newest unexpired artifact named `audit-output-<head sha>` (`gh api "repos/$REPO/actions/artifacts?name=audit-output-<sha>"`). Download it to `$RUNNER_TEMP/audit-output.txt`, and keep it only if `audit.mjs check` passes on it.
        6. If no usable stored output:
           1. Write the diff and the `--list` JSON under `$RUNNER_TEMP`, and fill `audit.md` with `audit.mjs prompt`.
           2. Run `claude -p --tools Read,Grep,Glob --max-turns 40 --add-dir "$RUNNER_TEMP"` in the checkout, with a 20-minute step timeout and `continue-on-error: true`, saving stdout to `$RUNNER_TEMP/audit-output.txt`.
           3. Under `if: ${{ !cancelled() }}`, upload it as `audit-output-<head sha>`, with `overwrite: true`.
        7. Under `if: ${{ !cancelled() }}`, run `node scripts/audit.mjs judge --output "$RUNNER_TEMP/audit-output.txt" --labels <labels>`. Capture its exit code into a step output; never fail the step on it. Append the markdown to `$GITHUB_STEP_SUMMARY`. A timed-out or failed agent judges as `no verdict`.
        8. Under `if: ${{ !cancelled() }}`, run `ci-github.mjs comment` with marker `<!-- spx-ci:audit -->`.
        9. Under `if: ${{ !cancelled() }}`, exit with the captured code.
  - **`release-tag.yml`:**
    - The top level becomes `permissions: contents: read`.
    - **New job `resolve`** (first). It holds the existing validation, unchanged in meaning: the tag format, the commit exists, the commit is on main, `plugin.json`'s version matches, and the tag does not exist yet. It resolves `inputs.commit` (or main's HEAD) to a full sha, and outputs `sha`.
    - **New job `scenarios`:**
      - `needs: resolve`, `permissions: contents: read`;
      - `uses: ./.github/workflows/scenarios-full.yml`, with `ref: ${{ needs.resolve.outputs.sha }}` and `secrets: inherit`.
    - **Job `tag`:**
      - `needs: [resolve, scenarios]`, `permissions: contents: write`;
      - it tags `needs.resolve.outputs.sha`, never `HEAD` again, with the existing message and push steps.
- **Copy:** `.github/workflows/ci.yml:10-17` and `.github/workflows/release-tag.yml`.
- **Pitfalls:**
  - **A reusable workflow cannot get more permissions than its caller's job grants.** Keep `scenario-run.yml` at `contents: read`.
  - **The pull request number.** Use `github.event.pull_request.number`, never `github.ref`, for the PR number.
  - **`actions/upload-artifact@v4`** fails on a duplicate name in one run without `overwrite: true`.
- **Proof:** the full check in part 2 passes, including actionlint with no errors. Part 6 also lists the checks done by reading.
- **Runs:** after T1–T4 (C2), because it calls their CLIs by name and the full check must pass on the result.

### T6: Docs and version

- **Owns:**
  - `docs/scenarios/README.md`: a new section `## In CI`, placed before `## Results`.
  - `docs/superpowers/specs/2026-12-07-ci-scenarios-design.md`: a dated note, under *Design*, on the part 1 rows that change the spec:
    - where the extra-scenario agent runs;
    - two comments instead of one;
    - label events judged again from the stored output, replacing "exits at once";
    - the harness files that are shared;
    - the probe PR;
    - the `resolve` job in `release-tag`.
  - `.claude-plugin/plugin.json`: the version, `0.1.4`.
  - `README.md`: the line `This is v0.1.3.`, which becomes `This is v0.1.4.`.
- **Change.** The `## In CI` section says, in prose matching the README's style:
  - which scenarios run on a PR (the path rule, the gauntlet stage expansion, the shared files, the extra-scenario agent);
  - the retry and no-verdict rules;
  - that no label clears a scenario failure, which is flagged to the owner with an issue;
  - that CI reports results but does not record them, and a person still records runs in each `Results` section;
  - the release gate and the manual full run;
  - the cost rule of thumb: about 215k tokens per scenario.
- **Copy:** the style of `docs/scenarios/README.md`'s *Tools the runner lacks* section.
- **Leave alone:** the spec's *The audit and the light review* section, which T4's AC13 test reads.
- **Pitfalls:** this edit to `docs/scenarios/README.md` makes this PR select every scenario (part 5, rule 8).
- **Proof (AC20):** `node scripts/check.mjs` passes. `grep -n "## In CI" docs/scenarios/README.md` finds the section. `grep -n 0.1.4 .claude-plugin/plugin.json README.md` finds both lines.
- **Runs:** in C3, after T5, because it describes the workflows as built.

## 4. Checkpoints

| Checkpoint | Tasks | Delivers (works on its own) | Check |
|---|---|---|---|
| C1 | T2, then the real run (AC17) | The scenario harness, proven on a real scenario with the real CLI | `node --test scripts/*.test.mjs && node scripts/check.mjs`, then `node scripts/run-scenario.mjs S24 --out "$(mktemp -d)"` |
| C2 | T1 ∥ T3 ∥ T4, then T5 | Selection, report and audit scripts, plus all the workflows, lint-clean | The full check in part 2 |
| C3 | T6 | The docs and the version. Committed and pushed | The full check, and AC20 |
| C4 | Lead steps: the main PR (draft), the probe PR, live fixes, the stop-and-ask, and the main PR's full run | CI proven live: cheaply on the probe PR, then once in full on the main PR | AC18, AC19 and AC21 on the probe PR, then the main PR's run |

**Riskiest first.** C1 proves that `claude -p` can follow the README's runner rules unattended and produce a transcript the grader can judge. If that fails, the whole design needs another runner shape before anything else is built.

## 5. How this plan runs

You are the **lead**. These rules are the plan; follow all of them.

**Isolation model:** one shared working tree.

**Isolation rule** (every sub-agent brief carries it word for word): "Change only the files you own. Run no version-control commands at all: no commit, stash, checkout, reset or restore. Other agents are editing this tree."

1. **You write no code.** Every task, including one-line fixes, goes to a sub-agent. The exceptions are the temporary break-it edit and its exact reverse in rule 6, and C4's probe commits (part 6). You may edit this plan file.
2. **Starting or resuming.**
   - If the Status line says "Review: owed", dispatch a fresh sub-agent with the reviewer brief in the appendix, before anything else.
     - Record every finding and its resolution in part 7. Fix or decline, with a reason, every blocker and should-fix.
     - If a fix changed a task, a checkpoint or a proof, review again with a *new* sub-agent, up to two rounds. Take what is still open to the human.
     - Then set "Review: done".
   - Then take the first checkpoint in the Progress log that is not marked done.
   - Confirm the working tree matches the last commit the log records, or the base if none. It matches when it is at that commit, or at that commit followed only by commits that change nothing but this plan file, and it is clean apart from the known noise in part 2. If it doesn't match, stop and report the mismatch to the human; don't guess.
   - **The work branch.** Create `ci/scenarios` from the newest commit that changes this plan (the head of `cc/great-galileo-o5op40`, after the review commits), if it does not exist, unless your environment mandates a branch name.
3. **Dispatching.**
   - Checkpoints are serial: start one only after the previous one is committed and logged.
   - At the start of a checkpoint, give every task marked parallel to its own sub-agent, all at once, using the brief in the appendix.
   - Dispatch a waiting task once what it waits on has passed rule 5.
   - Nothing lands on the work branch until the checkpoint closes, except in C4. There, each live fix a sub-agent makes is verified (rule 5), passes the full check, and is then committed and pushed to the work branch at once. Each one is logged in the Progress log.
4. **Sub-agents** follow the isolation rule above, which their brief carries word for word, and touch only what they own. They run no commands that change *tracked* files outside what they own (formatters over the whole tree, code generators, dependency installs), unless the task owns those outputs. Untracked caches and build output that the proof command writes are fine.
5. **Verifying a report.**
   - Treat every report as a claim. Read `git status --porcelain --untracked-files=all` and the diff of the shared tree, and confirm they touch only what the task owns. Rerun the task's proof yourself.
   - Anything that doesn't match goes back to the same sub-agent, with the specific mismatch. After two failed retries, stop and rethink the task with the human.
   - A sub-agent that reports `partial` because its context ran out isn't a failure. Verify what it finished the same way, then give the remainder to a fresh sub-agent as a new task, and record the split under *Changes during the build*.
6. **Closing a checkpoint.** Only you do this, once no sub-agent is running.
   1. Run the checkpoint's check, and the break-it checks for any new tests (part 6). A temporary break you revert is verification, not writing code. Read the diff to confirm the break is gone. If the exact reverse edit doesn't apply cleanly, stop and ask the human; never reset.
   2. Commit the work only when everything passes.
   3. Write that commit id, the commands you ran, their results and any notes into the Progress log, and update the Status line.
   4. Push the work branch once the checkpoint's commits are made (`git push -u origin <work branch>`), so the work is never only on this machine.
   5. This plan file is committed on its own, right after the work commit, as "plan: C<n> done".
7. **Anything not in the plan** (a new file, a changed approach, a dependency you discover) goes into *Changes during the build* below, and into the affected task, before anyone builds it.
8. **Stop and ask the human** when:
   - The next step builds on a decision part 1 marks *assumed*. If the human confirmed the assumed decisions before this run started, the Progress log's first entry says so; otherwise ask before C1. When the human resolves one, set its Status to confirmed (or change the answer) and note it in the Progress log.
   - The plan contradicts the goal, or what the code actually does, in a way that changes scope.
   - A decision belongs to the human.
   - A check fails twice for a reason you cannot explain.
   - The next step is irreversible, or touches shared or production systems, real accounts, or anything another person owns.
   - **AC17 ends with any outcome but `pass`.** Keep the attempt folders, report the outcome, causes and grader output, and ask before C2.
   - **Before marking the main PR ready for review.** Opening it as a draft runs nothing. Marking it ready starts its first live run, which selects every scenario because it changes shared files: about 5M tokens, billed then to the owner's API key (CI has used the subscription token since #13). Ask, with that figure, and wait for a yes. Do this only after the probe PR has proven AC18 and AC19.
   - **Before every push to the main PR once it is ready.** Each push reruns every scenario, at about 5M tokens. Ask, with that figure. Prove fixes on the probe PR first.
   - **Before running any workflow by hand,** such as `scenarios-full.yml`, or `release-tag`.
   - **The probe PR.** Opening it, pushing to it and closing it are allowed without asking. It selects S13, at about 215k tokens, plus whatever the extra-scenario agent adds. If a probe run's `added` holds more than 3 ids, stop and ask before the next push to it.
   - **The probe branch cannot be pushed.** If the environment refuses a second branch, stop and ask.
   - **The main PR's full run is red,** for any reason: a scenario `fail`, a `no-verdict`, or an audit finding. Report it in the PR body and stop. Override labels and an admin bypass on the main PR are the owner's, never the lead's.
   - **Before any change to the repo's rulesets or settings.** That is the owner's: tell him to add `scenarios` and `audit` to the ruleset "main: require up-to-date branches" after this PR merges, not before.
9. **Context budget.** At every checkpoint boundary, and never in the middle of a checkpoint, first bring the Status line and the Progress log up to date, so a fresh session could take over from exactly here. Then work out how full you are, using the first of these that works:
   - **Measured usage.** If your harness records per-turn token usage, find your own record by text from your first message (the run prompt naming this plan; with several such records, the newest). Take its latest turn after any compaction.
     - Your context is that turn's input + cache-creation + cache-read tokens; output isn't counted until the next turn reads it back. Add them up with a command, not in your head.
     - Get the window for the model id that the same record names, from the provider's models API if you can reach it, otherwise from the table below. **Usable = 80% of the window.**
     - *Example: Claude Code.* The record is `~/.claude/projects/<project>/<session>.jsonl`. Use the last `assistant` entry that isn't a sidechain or an API error, after the last `compact_boundary`. Its `message.model` gives the model id. Its `message.usage` gives `input_tokens`, `cache_creation_input_tokens` and `cache_read_input_tokens`.
   - **Compaction.** If you can't measure, but your context has been compacted or summarised during this run, count yourself as past half.
   - **Work budget.** If neither applies, hand over after 2 checkpoints in one session.

   Hand over if your context is past **half of usable**, or the fallback says to. **The one exception:** if all that remains is the final checkpoint, and it is no bigger than the one you just closed, finish it instead.

   To hand over:
   1. Set the Status line to the next checkpoint, and note the hand-over in the Progress log, with the measurement and its source.
   2. Commit that note and push it, so the next lead starts from it.
   3. Then either start a fresh session yourself with the prompt below (if you can), or tell the human: "Start a fresh session with: Read `docs/plans/2026-12-07-ci-scenarios.md` in full, then run it as the lead, following its part 5."

   | Model | Window |
   |---|---|
   | Fable 5.2, 5.1, 5 · Mythos 5.2, 5.1 · Opus 5.5, 5, 4.8, 4.7, 4.6 · Sonnet 5.5, 5, 4.6 · Haiku 5.5 | 1M |
   | Haiku 4.5 | 200K |

   *Table as of 2026-11-03. Prefer the models API (`max_input_tokens`) when you can reach it. For a model not listed, ask the human.*
10. **Done** means:
    - every checkpoint is marked done;
    - the full check passes;
    - the real-entry-point use in part 6 is done;
    - the log records all of it;
    - the work branch is pushed, with a pull request open against `main`.

    Put the final report in the PR body: what shipped, the evidence, and anything that could not be verified, by name. It also tells the owner to add `scenarios` and `audit` to the ruleset "main: require up-to-date branches" after the merge, and not before. End the PR body with the harness's attribution lines. Never merge it; the merge is the human's.

## 6. Proof

**Each criterion, its test, and the one-line change that should break it.**

| AC | Test | One-line break | Seen failing? |
|---|---|---|---|
| AC1 | `select-scenarios.test.mjs`: "a maestro file selects the maestro scenarios" | In `selectScenarios`, compare paths with `===` instead of a prefix match | ☑ C2 |
| AC2 | "each shared path selects every scenario" (the paths as literals) | Remove `docs/scenarios/README.md` from `SHARED` | ☑ C2 |
| AC3 | "a review-loop change selects its scenarios and the gauntlet's" | Make `GAUNTLET_STAGES` `[]` | ☑ C2 |
| AC4 | "a .github or README change selects nothing" | Add `.github/` to `SHARED` | ☑ C2 |
| AC5 | "a rename counts under both paths" | In `parseNameStatus`, keep only the last field | ☑ C2 |
| AC6 | "a Skill section with no $PLUGIN path is selected only by its own file" | In `selectScenarios`, add `skills/` to every scenario's paths | ☑ C2 |
| AC7 | `run-scenario.test.mjs`: "parseVerdict takes the last Verdict line" | Use the first match instead of the last | ☑ C1 |
| AC8 | "nextAction table" | Change the FAIL threshold from 2 to 3 | ☑ C1 |
| AC8b | "the grader prompt fixes the Verdict line" | Delete the `Verdict:` sentence from `grader.md` | ☑ C1 |
| AC9 | "runScenario with the fake claude" (four cases) | In `runScenario`, record cause `""` instead of `exit <code>` | ☑ C1 |
| AC10 | `scenario-report.test.mjs`: "a fail and a no-verdict mention the owner" | Filter `failed` on `fail` only | ☑ C2 |
| AC10b | `ci-github.test.mjs`: "recreate deletes then posts" | With `recreate`, PATCH instead of DELETE then POST | ☑ C2 |
| AC11 | `audit.test.mjs`: "parseAudit returns null for bad input" and "judgeAudit null fails as no verdict" | In `parseAudit`, return `{}` instead of null on a JSON error | ☑ C2 |
| AC12 | `audit.test.mjs`: the label cases | Make `scenarios-ok` also clear blocking findings | ☑ C2 |
| AC13 | `audit.test.mjs`: "audit.md contains the review lists verbatim" | Delete one never-blocking word from `audit.md` | ☑ C2 |
| AC13b | `audit.test.mjs`: "parseExtra drops unknown ids" | Return the parsed array without filtering | ☑ C2 |
| AC14 | actionlint over `.github/workflows/*.yml` | In `scenarios.yml`, refer to `needs.selct.outputs.ids` | ☑ C2 |
| AC15 | `grep -nE 'needs: \[resolve, scenarios\]' .github/workflows/release-tag.yml` and actionlint | Delete the `needs:` line | ☑ C2 |
| AC16 | Read both workflows: the fork step runs before any secret-using step and has no `continue-on-error`; both gate jobs use `if: ${{ !cancelled() && github.event.pull_request.draft == false }}`; issues are flagged only when `needs.run.result` is `success` or `failure` | Not breakable by test: checked by reading, and recorded as such | n/a |
| AC17 | The real run in C1 | Not broken on purpose: it costs a real run | n/a |
| AC18 | Observed on the probe PR: the job list, the two comments, and both job summaries | n/a | n/a |
| AC19 | Observed on the probe PR, in order: `audit` red; add `review-ok`, and it turns green; push a commit, and the label is gone and `audit` is red again; add the label `test-unrelated`, and `audit` stays red | n/a | n/a |
| AC21 | Observed on the probe PR: the `select` job's log and outputs | n/a | n/a |
| AC20 | T6's grep commands | Revert the version line in `README.md` | ☑ C3 |

**Break-it procedure.** Apply the one-line change, run the test, and confirm it fails *for the stated reason*. Then undo the change **with the exact reverse edit**. Never reset, check out or stash files, because that wipes other work in progress.

**Full-build checks.**

```bash
node --test scripts/*.test.mjs && node scripts/check.mjs && "$(go env GOPATH)/bin/actionlint" .github/workflows/*.yml
```

**Use it like a user.**

- **C1.** Run the harness on S24 with the real CLI (AC17).
- **C4** (lead steps; rule 1 allows the probe commits):
  1. **Open the main PR** from the work branch into `main`, as a draft. See that no agent job runs.
  2. **Make the probe** in a separate worktree, never by switching branches in the shared tree:

     ```bash
     git worktree add "$(mktemp -d)/probe" -b ci/probe <work branch>
     ```

     Its one commit:
     - adds a trailing blank line to `docs/scenarios/S13.md`, which selects S13;
     - adds one line to `docs/design/2026-12-02-spxmode-design.md` citing a path that does not exist, `skills/nonexistent/SKILL.md`. That is a blocking broken reference, and the path selects nothing.

     Push it, and open the PR with **base `ci/scenarios`**, not `main`, so its diff is only the probe and its workflows come from the work branch. Mark it ready.
  3. **Check the probe run.** `scenarios` runs S13, plus any added ids, and comments. `audit` fails on the broken path and comments (AC18). `select`'s extra step behaves as AC21 says.
  4. **Run AC19's sequence.** Its push is one more trailing blank line in `docs/scenarios/S13.md`, committed in the probe worktree.
  5. **Fixes.** Any workflow fix goes to the work branch first (rule 3's C4 exception). Bring it into `ci/probe` by a merge in the probe worktree (never a rebase), and prove it there.
  6. **Clean up.** Once AC18, AC19 and AC21 hold:
     - close the probe PR unmerged;
     - delete the remote branch `ci/probe` and the label `test-unrelated`;
     - remove the worktree with `git worktree remove`.
  7. **The full run.** Ask (rule 8), and mark the main PR ready. See all 24 scenarios run, and both comments.

**Normal use still works:** `check`, `statechart` and `go` still run and pass on the PR.

The repo has no verification assets (`verification/` does not exist), so `/spx:verify` has nothing to run.

**Checks that could not run** are listed here by name with the reason, as they arise:

- AC16 is checked by reading only, because a fork PR cannot be opened from here.
- `release-tag`'s gate is checked by actionlint and reading. A real release is the owner's.
- The rendered job summaries (AC18): GitHub's REST API does not expose step summaries; the steps that write them exited 0.
- Deleting the remote `ci/probe` branch: refused by the session's proxy; the owner deleted it.

## 7. Review

Findings from a fresh reviewer, and how each was resolved.

| # | Severity | Section | Finding | Resolution |
|---|---|---|---|---|
| 1 | blocker | Status, §5 rule 2 | The base was main@582382e, but three spec commits sit before the plan commit, so rule 2's tree match fails on the first start | Base set to `cc/great-galileo-o5op40@962ba89` |
| 2 | blocker | §3 T2, AC7 | The README defines no `Verdict:` line, so every real run would give NONE | grader.md now fixes the final line; AC8b tests the filled prompt |
| 3 | blocker | §3 T5, AC16 | An `always()` gate runs on a cancelled run: partial results, mentions and up to 24 issues | Both gates use `!cancelled()`; issues only when `run` produced results; AC16 updated |
| 4 | blocker | §3 T2, C1 | A runner with permissions bypassed in the lead's environment loads user plugins (an older spx) and MCP connectors; its cwd was unset | Isolation flags on every call (part 2); the runner's cwd is the attempt folder |
| 5 | blocker | §5 rule 8, §6, AC19 | Every push after ready reruns all 24 (5M tokens), unasked; AC19 needed a failing audit nobody made | The probe PR proves the workflows at one scenario per push; ask before marking ready and before every later push to the main PR |
| 6 | should-fix | §3 T5 | `gh` needs `GH_TOKEN` | Rule added; `|| true` removed, with 404 handled |
| 7 | should-fix | §3 T5 release-tag | A short sha cannot be checked out; HEAD resolved twice; a full run before validation | New `resolve` job; scenarios and tag use its sha |
| 8 | should-fix | §3 T5 permissions | Write tokens reach a bypass-permissions agent | Per-job permissions; `contents: read` for runs; `persist-credentials: false` |
| 9 | should-fix | §3 T2, T5 | Read-only agents cannot read outside their cwd | cwd fixed; `--add-dir` for the repo and `$RUNNER_TEMP` |
| 10 | should-fix | §3 T5 | `--out out` sits inside `{{PLUGIN}}` | `--out "$RUNNER_TEMP/out"` |
| 11 | should-fix | §3 T2 | Rule 2 of `nextAction` read as "any deviation fails" | Reworded; `[FAIL+deviation]` → `retry` row added |
| 12 | should-fix | §6 AC9 | The break would not fail the tests | The break is now recording cause `""` |
| 13 | should-fix | AC2 | The break fails nothing if the test loops over `SHARED`; "the shared list (below)" did not exist | The test lists paths as literals; AC2 points at T1's `SHARED` |
| 14 | should-fix | §3 T1 | Pinning "all 24" breaks CI when a scenario is added | AC2 compares against `listScenarios` |
| 15 | should-fix | AC3, T1 | Stage expansion missed S18–S22, against the spec | `skills/<stage>/` in a skill's own files expands too; AC3 now S01, S02, S10, S17–S22 |
| 16 | should-fix | §3 T4, T5 | Prompt filling and `--selected` were undefined | `audit.mjs prompt`; `select` outputs `selected` |
| 17 | should-fix | §3 T4 | Read alone cannot search for contradictions | `Read,Grep,Glob` |
| 18 | should-fix | §1, T5 | Undecided failures: extras error, audit timeout, an unparseable stored output, a rerun stripping labels | Extras fall back to `[]`; judge under `!cancelled()`; `audit.mjs check` makes the agent run again; labels removed only on `run_attempt == 1` |
| 19 | should-fix | §1 vs T4, AC13 | "a handful" vs 5 | The verbatim set is defined; the cap of 5 is outside it |
| 20 | should-fix | T3, T5 | An edited comment does not notify a mention | `--recreate` when anything failed |
| 21 | should-fix | T5 | The label may not exist | `ensureLabel` creates it, treating 422 as success |
| 22 | should-fix | §2, T5 | The secret could not be checked | A preflight step in every job that calls `claude`; no issues without results |
| 23 | should-fix | T5 | GitHub logic was untested shell | `ci-github.mjs` with a fake `gh`, AC10b |
| 24 | should-fix | C1, AC17 | No stop if AC17 fails | Added to rule 8 |
| 25 | should-fix | §2, §6 | `gh pr` commands fail with 403 | `gh api` commands for create and ready, in part 2 |
| 26 | should-fix | T6 | "three assumed changes" was wrong; the label row did not cite the spec | T6 names the rows; the label row quotes the spec |
| 27 | nit | §2 | actionlint not installed; unpinned | Set up installs `@v1.7.12` |
| 28 | nit | T5 | The CLI was unpinned | `@2.1.337` |
| 29 | nit | T5 | No secrets were passed in the full suite | `secrets: inherit` |
| 30 | nit | T2 | The fake's OUT path was ambiguous | `SPX_OUT` env |
| 31 | nit | T4 | The test read this plan | It reads the spec |
| 32 | nit | T6, §1 | T6 served no AC; the job summary was missing | AC20; summary writes in both gates |
| 33 | nit | T1 | The own-file rule was only implied; `select` checked out the merge commit | Stated; `select` checks out the head sha |
| 34 | nit | Appendix | The heading pointed at part 7 | It points at the Status line |

Round 1, 2026-12-07: 34 findings; every one fixed. The fixes changed tasks, checkpoints and proofs, so round 2 went to a new reviewer.

Round 2, 2026-12-07, by a new reviewer. 3 blockers, 17 should-fixes and 9 nits, all fixed in the plan:

| # | Severity | Section | Finding | Resolution |
|---|---|---|---|---|
| 35 | blocker | Status, rule 2 | Branching "from the commit that added this plan" gives the stale round-0 plan | Branch from the newest commit that changes this plan |
| 36 | blocker | T5 audit.yml | The label path runs repo scripts with no checkout; no Node, no CLI | Checkout, Node and the CLI are step 2, ahead of everything |
| 37 | blocker | T5 select, ACs | The extra-scenario step had no Node, no CLI and no AC, so it would fail silently | Setup added; AC21 (observed live) and AC13b (`parseExtra`) |
| 38 | should-fix | §4, rules 3 and 6 | C3 mixed a committed checkpoint with live pushes | Split into C3 (T6) and C4 (live), with rule 3's C4 exception |
| 39 | should-fix | §6, rules 1 and 4 | No owner for the probe edits; branch switching in the shared tree | The probe is lead steps, exempted in rule 1, made in a worktree; the AC19 commit is fixed; cleanup is listed |
| 40 | should-fix | T5 | The report jobs had no checkout or Node | Added |
| 41 | should-fix | T5 audit.yml | A failing judge skipped the comment and the upload | The agent runs with `continue-on-error`; the judge's code is captured; later steps run under `!cancelled()` |
| 42 | should-fix | AC15 | The grep did not match `needs: [resolve, scenarios]` | The grep is fixed |
| 43 | should-fix | T3 | Which ids get rows was unstated, so added ids could be dropped | `selected.ids ∪ added`; a test for a failing added id |
| 44 | should-fix | T1 | Was the cross-reference scan one level or recursive? AC3 depends on it | One level only |
| 45 | should-fix | AC7 | The anchored regex never matched a criterion line, so the break failed nothing | The input holds a line starting `Verdict: PASS` |
| 46 | should-fix | rule 8, AC18 | Extras are decided at run time | Extras are allowed; stop past 3 added ids; AC18 reworded |
| 47 | should-fix | rule 10 | What if the main PR's run is red? | Report it and stop; overrides and bypass are the owner's |
| 48 | should-fix | T5 audit.yml | An override survives a push made while the PR is a draft | A `reset-overrides` job runs on drafts too |
| 49 | should-fix | §1, C1 | No auth probe; the child's env was unset | Auth probe command; C1 can close without AC17 when the probe fails; the child's env drops `CLAUDE_CODE_*` |
| 50 | should-fix | T5 | 120 minutes is less than 3 attempts | 150 minutes; at most 3 attempts |
| 51 | should-fix | §2 | The ready endpoint is untested | Marked proxy-specific and untested, with a fallback to the human |
| 52 | should-fix | Status, C4 | A second branch may be refused | Stop and ask |
| 53 | should-fix | T3 | Lookups were unpaginated | `per_page=100` with paging, and a test |
| 54–62 | nit | various | Fake `gh` output format; `dir` relative; cause order; AC13 extraction; T6 must not edit the section AC13 reads; full-suite sha; missing results folder and a reused out folder; untracked files in rule 5; telling the owner about the ruleset | Each fixed where named |

Two rounds is the limit. The round-2 fixes have not been re-reviewed by a third reviewer; the owner was told so on 2026-12-07.


## Progress log

Append only. One entry per checkpoint closed, or per stop.

| When | Checkpoint | Commit | Commands run → result | Notes |
|---|---|---|---|---|
| 2026-12-07 | start | none | `node --test scripts/*.test.mjs` → 38 pass; `node scripts/check.mjs` → ok: 16 skills; actionlint 1.7.12 → clean | Owner confirmed every assumed decision before this run (run prompt). Work branch `ci/scenarios` at 1320c8e (= head of `cc/great-galileo-o5op40`), already on origin. Review: done. Starting C1. |
| 2026-12-07 | C1 | 03b52b7 | auth probe (part 2) → exit 0, output; `node --test scripts/*.test.mjs` → 51 pass, 0 fail; `node scripts/check.mjs` → ok: 16 skills; break-its AC7 (first match), AC8 (threshold 3), AC8b (Verdict sentence deleted), AC9 (cause "") → each failed its named test, each reverted and re-run green; `node scripts/run-scenario.mjs S24 --out <scratch>/ac17` → `S24: pass`, exit 0, 1 attempt, grader 16/16 PASS | AC17 passed. Two reverse edits first failed to apply (non-unique string); restored by exact targeted edits and confirmed by reading the lines and re-running tests. Context at close: 175k of 1M (session jsonl). |
| 2026-12-07 | C2 | 3de2785 | `node --test scripts/*.test.mjs` → 88 pass, 0 fail; `node scripts/check.mjs` → ok: 16 skills; actionlint 1.7.12 on `.github/workflows/*.yml` → clean; break-its AC1–AC6, AC10, AC10b, AC11, AC12, AC13, AC13b → each failed its named test, reverted, 88 pass again; AC14 (`needs.selct`) → actionlint exit 1, reverted; AC15 (delete `needs:` line) → grep exit 1 and actionlint exit 1, restored, grep matches line 70; real `gh api -i` through `defaultGh` → 200 and 404 parsed | AC16 checked by reading: the fork step is the first step of both gates, before any secret, with no continue-on-error; both gates use `!cancelled() && github.event.pull_request.draft == false` (audit adds the reset-overrides clause); flags only when `needs.run.result` is success or failure. Context at close: about 230k of 1M. |
| 2026-12-07 | C3 | 6504c15 | full check (88 pass; ok: 16 skills; actionlint clean) → pass; `grep -n "## In CI"` → line 80, before `## Results` at 104; `grep -n 0.1.4 .claude-plugin/plugin.json README.md` → both; AC20 break (README line back to 0.1.3) → grep finds only plugin.json, restored | T6 wrote the failure rule as the code has it (FAIL and deviation counted together) and that the extra agent runs only when not all are selected. Context at close: about 245k of 1M. |
| 2026-12-07 | C4 (probe) | 00aaa04, 2b8b6f6 on `ci/probe` (not on the work branch) | Main PR #10 opened as draft → `scenarios` and `audit` runs skipped (no agent). Probe PR #11 (base `ci/scenarios`): `select` → `{"all":false,"ids":["S13"]}`, extra agent step success, `extras=[]`, `added=[]`, no warning of ours (AC21); `run (S13)` → pass (2 attempts); `scenarios` green with one `<!-- spx-ci:scenarios -->` comment; `audit` red on the broken `skills/nonexistent/SKILL.md` reference with one `<!-- spx-ci:audit -->` comment (AC18). AC19: add `review-ok` → label run `stored=true`, audit green (PASS with overrides); push 2b8b6f6 → labels `[]`, audit red; add `test-unrelated` → `stored=true`, audit red. S13 passed again on the push (1 attempt). Still one comment of each kind. Cleanup: PR #11 closed unmerged; label `test-unrelated` deleted; worktree removed; local `ci/probe` deleted | AC18, AC19 and AC21 hold. Not verifiable from here: the rendered job summaries (the REST API does not expose them; the logs show both summary-writing steps exited 0). The remote branch `ci/probe` could not be deleted: the session proxy refuses both `DELETE git/refs` (HTTP 403) and `git push --delete`; left for the owner. No workflow fix was needed. Context: about 270k of 1M. |
| 2026-12-07 | C4 (full run) | c3e5fdf | Asked (rule 8) with the 5M-token figure; the owner answered "Yes, mark it ready" in this session. `POST pulls/10/ccr/ready_for_review` → `draft: false` | The ready endpoint works. The plan commit c3e5fdf is the head the full run tests; no further push to #10 is made without asking. |
| 2026-12-07 | C4 done | c3e5fdf (tested head) | PR #10 full run: `scenarios` run 47862261795 → all 24 pass, each in 1 attempt; `audit` run 47862260286 → PASS with 0 blocking, 2 non-blocking findings; `CI` (check, statechart, go) → success. Owner deleted remote `ci/probe` (confirmed: `git ls-remote` empty) | Audit's non-blocking findings reported to the owner in the PR body, not fixed: a fix needs a push, which reruns all 24. Final report in the PR body. |
| 2026-12-07 | C4 fixes | 8c860f9 | Owner answered "fix both and then push". Two sub-agents in parallel: `audit.yml` reset-overrides skipped on forks; `parseVerdict` deviation only on a FAIL criterion line, new test. Full check → 89 pass, ok: 16 skills, actionlint clean; break (old `includes`) → new test fails, reverted | Pushed with the plan commits in one push: one full rerun of PR #10. |

## Changes during the build

Scope changes and discoveries, recorded before they are built.

| When | Change | Affects | Why |
|---|---|---|---|
| 2026-12-07 | T2 additions beyond the brief: `fillPrompt` and `childEnv` exported; an id not matching `^[A-Za-z0-9][A-Za-z0-9_-]*$` returns `no-verdict` without running (guards the clear-first step); an unstartable claude is cause `exit 127`; the grader runs when a transcript exists even after a runner timeout or non-zero exit (the runner's cause still wins); optional `timeouts` option; CLI exits 2 on bad usage | T2 | Safety and testability; no AC changes |
| 2026-12-07 | T1 choices the brief left open: a `$PLUGIN/skills/<x>/<file>` path names folder `skills/<x>/` for the one-level scan; cross-references count only if they match `skills/(<stage>\|[a-z][a-z0-9]*(-[a-z0-9]+)*)/`; trailing `.,;:` stripped from $PLUGIN paths | T1 | AC1 and AC3 give exactly the pinned ids |
| 2026-12-07 | T4: `audit.mjs prompt` fills `{{SELECTED}}` with `[]` when `--selected` is absent | T4 | No placeholder left in the audit prompt |
| 2026-12-07 | T5 additions: `added` holds only extras not already selected by path; the `scenarios` gate's fork step also fires on `head.repo.full_name != github.repository` (in case `select` failed early); audit's judge, comment and gate steps add `steps.fork.outcome != 'failure'` so a fork PR posts nothing; `full-suite` accepts `run` skipped when the id list is `[]`; `tag` re-checks the tag does not exist; the labels call uses `per_page=100` | T5 | Robustness; no AC changes |
| 2026-12-07 | Fix the two non-blocking findings from PR #10's audit, at the owner's request ("fix both and then push"): (1) `audit.yml` `reset-overrides` is skipped for fork PRs, so `audit` fails with the fork text instead of being skipped; (2) `parseVerdict` sets `deviation` only when `runner deviation` follows a criterion's FAIL line, not on any occurrence, with a test | T5 (`audit.yml`), T2 (`run-scenario.mjs`, its test) | AC16 says fail, never skip; prose like "no runner deviation" must not fail an attempt |

## Appendix: sub-agent brief

Send this to each sub-agent, filled in from the task. The brief is everything the sub-agent knows, so include what it needs.

```
You are building one task of a larger plan. Other agents are building other parts at the same time.

TASK: <T-id and name>
CHANGE: <from the task, including its Provides block in full>
WORK ONLY IN: the shared tree at <repo path>
YOU OWN ONLY THESE FILES OR REGIONS: <exhaustive list>. Do not create, edit or delete anything else.
  If you need a change elsewhere, stop and say so in your report.
READ FIRST: <path:lines and doc sections from part 2 that this task needs>
COPY THIS PATTERN: <path:line>
PROJECT RULES: Scenario fixtures use invented names and example.invalid addresses only. Node 22 ESM,
  node:test with assert/strict, no new dependencies.
PITFALLS: <from the task>
THE BAR: <proof command> passes, and <acceptance criteria this task serves>.
CONTEXT: If your harness records your token usage, check it before each major step. Your context
  is the latest turn's input + cache-creation + cache-read tokens, in your own record (find it by
  this brief's TASK line); add them up with a command, not in your head. Usable = 80% of your model's window. Past half of usable, stop at the
  next safe point and report STATUS: partial, saying exactly what is done and what remains.
  Claude Code: your record is ~/.claude/projects/<project>/<session>/subagents/agent-*.jsonl,
  the one whose first message contains your TASK line.

ISOLATION RULE: Change only the files you own. Run no version-control commands at all: no commit, stash, checkout, reset or restore. Other agents are editing this tree.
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

## Appendix: reviewer brief (only when the Status line says "Review: owed")

Send this to a **fresh** sub-agent: one that has not seen the planning conversation. Give it the plan's path only. Never paste the plan into the brief and never summarise it: the review is only worth something if the reviewer reads the actual file, the way the lead will.

```
Review the implementation plan at docs/plans/2026-12-07-ci-scenarios.md. Read the whole file yourself. You may read
the repository to check the plan's claims; do not edit anything.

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

Return ONLY a list of findings, most severe first, each in this form:
  [blocker | should-fix | nit] §<section> — <the problem, concretely> → <the fix>

A blocker means the build fails, or ships something wrong, if this isn't fixed. Give no
praise and no summary, and do not rewrite the plan. If you find nothing under a question,
write "<question>: no findings".
```

**After the review.**

- Every finding goes into part 7 of the plan with its resolution: what changed, or why the finding was declined. Never leave a finding only in the chat.
- If a finding changed a task, a checkpoint or a proof, send the revised file to a **new** fresh reviewer. Stop after two rounds, and take any finding still open to the user as a question.
