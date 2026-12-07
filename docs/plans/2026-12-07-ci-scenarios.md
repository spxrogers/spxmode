# Plan: scenario runs, an audit and a light review in CI

> **Status:** Next: Checkpoint 1 · Base: `main@582382e4d610be0c7965c2e5b0e770190ee1fa6c` · Work branch: `ci/scenarios` (from the commit that adds this plan; if your session's environment mandates another branch name, use it and record it in the Progress log) · Last commit: none · Review: owed · Updated: 2026-12-07
>
> **If you are the lead, read this whole file before doing anything, then follow part 5.**

## 1. Goal

**Goal.** Make CI stop a bad merge into `main`, where bad means failing tests, failing scenarios or poor quality.

- **On every non-draft PR:** run the scenarios the change touches, and an audit that asks for new or updated scenarios and gives a light-touch review. Both are required checks.
- **Before a release tag:** run all scenarios.

**Source.** `docs/superpowers/specs/2026-12-07-ci-scenarios-design.md`, approved by the owner on 2026-12-07. The lead may open it. Every value it fixes is copied below, word for word.

**Values fixed by the source** (copy these exactly):

- **Agent calls.** Every agent call is `claude -p` with `--model opus --effort medium`.
- **Auth.** The repo secret `ANTHROPIC_API_KEY`. It is already set.
- **Events.** Use `pull_request`, never `pull_request_target`.
- **Check names.** The required gate jobs are named exactly `scenarios` and `audit`.
- **Override labels:**
  - `scenarios-ok` clears audit findings of type new or stale scenario;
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
  - "When in doubt, a finding is not blocking. Non-blocking findings are posted, never block, and are capped at a handful."
- **Fork text** (exact): `This PR is from a fork, so CI has no key to run scenarios or the audit. A maintainer reads the branch, pushes it into this repo, and the checks run there.`

**Acceptance criteria.**

| ID | Criterion |
|---|---|
| AC1 | `selectScenarios` on the real tree, given `["skills/maestro/ledger.md"]`, returns exactly the scenarios whose Skill section names `skills/maestro/`: S03, S04, S06, S08, S16 and S24. `all` is false. |
| AC2 | Given any one path in the shared list (below), it returns all 24 ids and `all: true`. |
| AC3 | Given `["skills/review-loop/SKILL.md"]` on the real tree, it returns S01, S02, S10 (the review-loop scenarios) and S17, whose Skill section names `skills/<stage>/`. It returns no other id. |
| AC4 | Given only `[".github/workflows/ci.yml", "README.md"]`, it returns no ids. |
| AC5 | `parseNameStatus` turns a rename line `R100\told\tnew` into both `old` and `new`, and a deletion line `D\tpath` into `path`. |
| AC6 | A Skill section that names no `$PLUGIN/` path is selected only by a change to its own scenario file or a shared file. |
| AC7 | `parseVerdict` takes the last line starting `Verdict:`. A criterion line quoting `Verdict: PASS` above a final `Verdict: FAIL` gives FAIL. With no such line, it gives NONE. |
| AC8 | `nextAction` returns the table's outcome for each sequence in T2. |
| AC9 | `runScenario`, run with the fake `claude`, gives `pass` after one attempt for `pass`; `fail` after two attempts for `fail,fail`; `pass` for `fail,pass`; and `no-verdict` for `crash,crash`, with a cause that contains `exit 3`. It never throws. |
| AC10 | `renderReport` mentions `@spxrogers` exactly when some outcome is `fail` or `no-verdict`, and lists those ids in `failed`. With nothing selected, it prints `No scenario touches this change.` |
| AC11 | `parseAudit` returns null for missing JSON, invalid JSON, or a missing key. `judgeAudit(null, [])` fails with reason `no verdict`. |
| AC12 | `judgeAudit` behaves as follows:<br>- A new-scenario or stale-scenario finding fails without `scenarios-ok` and passes with it, listing the override.<br>- A blocking finding fails without `review-ok` and passes with it.<br>- `scenarios-ok` does not clear a blocking finding.<br>- Non-blocking findings alone pass. |
| AC13 | `scripts/prompts/audit.md` contains every blocking and never-blocking line above, verbatim. |
| AC14 | `actionlint` reports no errors on `.github/workflows/*.yml`. |
| AC15 | In `release-tag.yml`, the `tag` job `needs` a job that calls `scenarios-full.yml` on the commit to be tagged. |
| AC16 | On a fork PR, the `scenarios` and `audit` jobs fail with the fork text, rather than being skipped. This is checked by reading the workflows (part 6); a fork PR cannot be made from here. |
| AC17 | A real run, `node scripts/run-scenario.mjs S24 --out <dir>` with the real `claude`, ends with `outcome` `pass`, or with a real finding that the lead reports. |
| AC18 | On the live PR, `scenarios` runs every selected scenario and upserts one comment marked `<!-- spx-ci:scenarios -->`. `audit` upserts one comment marked `<!-- spx-ci:audit -->`. |
| AC19 | On the live PR, adding `review-ok` and then pushing a commit removes `review-ok`. Adding an unrelated label never turns a failing `audit` green: the stored audit output is judged again. |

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
| Where does the agent that adds extra scenarios run? | In the `scenarios` workflow, as a small Read-only agent step before the matrix, not in the audit. This keeps the scenario result out of label reruns. The spec places it in the audit. | assumed | planner, 2026-12-07 |
| One PR comment or two? | Two sticky comments, `<!-- spx-ci:scenarios -->` and `<!-- spx-ci:audit -->`, because two workflows writing one comment would race. The spec says one. | assumed | planner, 2026-12-07 |
| A label event on the audit? | On any `labeled` or `unlabeled` event, the audit judges again the stored agent output for the same head sha (artifact `audit-output-<sha>`) with the current labels, without running the agent. If none is stored, it runs the agent. An unrelated label can therefore never turn a failing audit green. | assumed | planner, 2026-12-07 |
| More shared files? | The harness files also select every scenario: `scripts/run-scenario.mjs`, `scripts/prompts/runner.md` and `scripts/prompts/grader.md`. A change to them can break any scenario. | assumed | planner, 2026-12-07 |
| A real local run before the live PR? | Yes: one real run of S24 through the harness (AC17), about 215k tokens, if `claude` is authenticated in the lead's session. Otherwise it is listed as could-not-run. | assumed | planner, 2026-12-07 |
| Version? | Bump to 0.1.4 in `.claude-plugin/plugin.json` and the `README.md` "This is v…" line, as every recent PR has | assumed | planner, 2026-12-07 |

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

- `-p`, `--model`, `--effort`, `--permission-mode`, `--tools`, `--allowedTools`, `--disallowedTools`, `--output-format`;
- `--max-turns`, which is print mode only, documented at code.claude.com/docs/en/cli-reference.

**Code to copy.**

- `scripts/check.mjs`: an ESM module with named exports, and a CLI guarded by `import.meta.url === pathToFileURL(process.argv[1]).href` (or the equivalent check.mjs uses).
- `.github/workflows/ci.yml:10-17`: the setup steps of a job.

**Commands** (each run while planning on 2026-12-07; copy exactly):

| Purpose | Command | Notes |
|---|---|---|
| Set up | none | No dependencies; Node 22 is built in |
| Test, all | `node --test scripts/*.test.mjs` | Was 38 pass, 0 fail at base |
| Test, one file | `node --test scripts/select-scenarios.test.mjs` | *Expected, not yet runnable* |
| Repo check | `node scripts/check.mjs` | Was `ok: 16 skills` at base |
| Workflow lint | `go install github.com/rhysd/actionlint/cmd/actionlint@latest && "$(go env GOPATH)/bin/actionlint" .github/workflows/*.yml` | Was clean at base (actionlint 1.7.12, go 1.24.7). Installs outside the repo. |
| Full check | `node --test scripts/*.test.mjs && node scripts/check.mjs && "$(go env GOPATH)/bin/actionlint" .github/workflows/*.yml` | The final gate |
| Run it like a user | `node scripts/run-scenario.mjs S24 --out "$(mktemp -d)"` | *Expected, not yet runnable.* It needs `claude` on PATH and authenticated (CLI 2.1.337 was present). |
| Install the CLI in CI | `npm i -g @anthropic-ai/claude-code` | npm had 2.1.337 |

**Project rules the builder must obey** (from the repo's conventions and its last PRs):

- Commit messages end with the session's attribution lines, as the harness gives them.
- "Merge main and never rebase. To bring your branch up to date, merge the current main into it. Never rebase and never force-push." (`skills/maestro/briefs/footer.md`)
- Scenario fixtures use invented names and `example.invalid` addresses only (`docs/scenarios/README.md:12`).

**Environment gotchas.**

- **`docs/` is not checked.** `scripts/check.mjs` scans `skills/`, `agents/` and `README.md`, so prompt files under `scripts/prompts/` and docs under `docs/` are not link-checked.
- **The statechart CI job needs `npm ci`** in `skills/statechart/scripts`. Leave it alone.
- **Actions permissions are blocked here.** In the cloud session that planned this, the GitHub Actions secrets and variables API was refused by the proxy. Reading runs and check-runs worked.

**Known noise in version-control status:** none.

## 3. Tasks

T1 to T4 own disjoint new files and run in parallel. T5 wires them into workflows, and T6 documents and ships.

### T1: Choose the scenarios

- **Owns:**
  - `scripts/select-scenarios.mjs`
  - `scripts/select-scenarios.test.mjs`
  - `scripts/fixtures/select/` (a mini tree: `skills/a/SKILL.md`, which references `skills/b/`; `skills/b/SKILL.md`; `skills/gauntlet/SKILL.md`; `skills/review-loop/SKILL.md`; and `docs/scenarios/` holding `S01.md` for a, `S02.md` for b, `S03.md` naming `skills/gauntlet/` and `skills/<stage>/`, and `S04.md` with no `$PLUGIN/` path)
- **Change.** Implement the exports and CLI below, with prefix matching: a folder path ends in `/`, and a file path matches exactly.
- **Provides:**
  - `GAUNTLET_STAGES: string[]`, which is `["comment-adjudicator", "review-loop", "maintain-verification", "maintain-formal-verification", "verify"]`.
  - `SHARED: string[]`, which is `["skills/configure/settings.md", "docs/scenarios/README.md", "docs/scenarios/sim/", "scripts/run-scenario.mjs", "scripts/prompts/runner.md", "scripts/prompts/grader.md"]`.
  - `listScenarios(root: string): Array<{ id: string, file: string, paths: string[], whatItChecks: string }>`.
    - `paths` are repo-relative: every `$PLUGIN/<path>` in the `## Skill` section, with `skills/<stage>/` expanded to `GAUNTLET_STAGES`.
    - For each `skills/<x>/` among them, it adds every `skills/<y>/` string found in files under `skills/<x>/`, ignoring the `skills/<stage>/` literal and `skills/configure/`, which is covered by SHARED.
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
- **Proof:** `node --test scripts/select-scenarios.test.mjs` passes, with tests for AC1–AC6. AC1–AC4 use the real tree; AC5 and AC6 use the fixture.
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
    2. Two or more attempts are FAIL, or have a deviation: `fail`.
    3. Two or more attempts are NONE: `no-verdict`.
    4. Otherwise: `retry`.
  - `runScenario({ id: string, root: string, out: string, claude?: string }): Promise<{ id, outcome, attempts: Array<{ verdict, deviation, cause, dir }> }>`.
    - Attempt n runs in `<out>/<id>/attempt-<n>/`. The result is also written to `<out>/<id>/result.json`.
    - **Runner call:** `<claude> -p --model opus --effort medium --permission-mode bypassPermissions --max-turns 200`, with `runner.md` filled in on stdin, and a 30-minute timeout.
    - **Grader call:** `<claude> -p --model opus --effort medium --tools Read --max-turns 30`, with `grader.md` filled in on stdin, and a 10-minute timeout. The grader's stdout is saved to `grader.txt` in the attempt's folder.
    - **`cause`:** one of `timeout`, `exit <code>`, `no transcript`, `no verdict line`, or `""`.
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
      - output exactly the README's grader format.
  - **CLI:** `node scripts/run-scenario.mjs <id> --out <dir> [--claude <path>]`.
    - It appends a `### <id>: <outcome>` heading and the last attempt's `grader.txt` to `$GITHUB_STEP_SUMMARY`, when that is set.
    - It exits 0 on `pass` and 1 otherwise.
  - **The fake `claude`:**
    - It pops the first line of the file named by `$FAKE_SCRIPT` on each call that has `--permission-mode` (a runner call). For that outcome, `pass` and `fail` write a transcript to the `{{OUT}}` path found in stdin; `notranscript` writes nothing; `crash` exits 3.
    - On a grader call, it prints `Verdict: PASS` or `Verdict: FAIL` to match the last runner outcome, which it records in `$FAKE_SCRIPT.last`.
- **Copy:** `scripts/check.mjs`, for the CLI shape.
- **Pitfalls:**
  - Use `child_process.spawn` with a timeout and a kill. Never `execSync`: a hung CLI must become `timeout`, not a hung job.
  - Never throw out of `runScenario`; record causes instead.
- **Proof:** `node --test scripts/run-scenario.test.mjs` passes, with tests for AC7–AC9 and this `nextAction` table:

  | Attempts | Outcome |
  |---|---|
  | `[PASS]` | `pass` |
  | `[FAIL]` | `retry` |
  | `[FAIL, PASS]` | `pass` |
  | `[FAIL, FAIL]` | `fail` |
  | `[FAIL+deviation, FAIL]` | `fail` |
  | `[NONE]` | `retry` |
  | `[NONE, NONE]` | `no-verdict` |
  | `[FAIL, NONE, FAIL]` | `fail` |
  | `[NONE, PASS]` | `pass` |
- **Runs:** parallel.

### T3: The scenarios report

- **Owns:** `scripts/scenario-report.mjs` and `scripts/scenario-report.test.mjs`.
- **Change.** Implement the export and CLI below.
- **Provides:**
  - `renderReport({ selected: { all: boolean, ids: string[] }, added: string[], results: Array<{ id, outcome, attempts }>, runUrl: string, owner: string }): { markdown: string, failed: string[] }`.
    - The markdown's first line is `<!-- spx-ci:scenarios -->`.
    - Then a table with one row per id: id, `added` when it is in `added`, outcome, the number of attempts, and the last cause.
    - With no ids, it prints `No scenario touches this change.`
    - If `failed` is non-empty, a line: `@<owner>: <ids> failed or gave no verdict. No label clears this; see the run: <runUrl>`.
    - A selected id with no result counts as `no-verdict`, with cause `no result`.
  - CLI: `node scripts/scenario-report.mjs --results <dir> --selected <json> --added <json> --run-url <url> [--owner spxrogers]`.
    - It reads `<dir>/**/result.json` and prints the markdown.
    - It writes `failed=<json>` to `$GITHUB_OUTPUT`, when that is set.
- **Copy:** `scripts/check.mjs`.
- **Pitfalls:** results come from downloaded artifacts in nested folders, so search recursively.
- **Proof:** `node --test scripts/scenario-report.test.mjs` passes, with AC10's cases plus `a selected id with no result is no-verdict`.
- **Runs:** parallel.

### T4: The audit prompt and judging it

- **Owns:** `scripts/prompts/audit.md`, `scripts/prompts/select-extra.md`, `scripts/audit.mjs` and `scripts/audit.test.mjs`.
- **Change.** Write the two prompts and implement the exports and CLI below.
- **Provides:**
  - **`audit.md`.** Placeholders `{{DIFF_FILE}}`, `{{SCENARIOS_FILE}}` (the `--list` JSON) and `{{PLUGIN}}`. It is allowed Read only. It asks three questions:
    1. **Is a new scenario needed?** Yes when the diff adds or changes behaviour a skill tells an agent to perform, and no scenario's `whatItChecks` covers it.
    2. **Does an existing scenario need updating?** Yes when its Setup, simulated tools or pass criteria no longer match the skill's text after the diff.
    3. **The light review**, with the blocking and never-blocking lists from part 1, word for word, and "When in doubt, a finding is not blocking."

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
    - `node scripts/audit.mjs judge --output <agent stdout file> --labels <comma list>` prints the markdown, and exits 0 on pass and 1 on fail.
    - `node scripts/audit.mjs extra --output <file> --known <json>` prints the JSON array.
- **Copy:** `scripts/check.mjs`.
- **Pitfalls:** read the review lists into the test from part 1 of this plan file, so the test fails if the prompt drifts from the plan.
- **Proof:** `node --test scripts/audit.test.mjs` passes, with AC11–AC13 and `parseExtra drops unknown ids`.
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
- **The workflows:**
  - **`scenario-run.yml`** (`on: workflow_call`):
    - Inputs: `ref` (a string) and `ids` (a JSON array string). Secret: `ANTHROPIC_API_KEY`, required.
    - Job `run`:
      - `if: inputs.ids != '[]'`;
      - `strategy: { fail-fast: false, max-parallel: 6, matrix: { id: ${{ fromJSON(inputs.ids) }} } }`, with `timeout-minutes: 120`.
    - Steps:
      1. Check out `ref`, then set up Node 22.
      2. Run `npm i -g @anthropic-ai/claude-code`.
      3. Run `node scripts/run-scenario.mjs ${{ matrix.id }} --out out`, with env `ANTHROPIC_API_KEY`.
      4. Upload the artifact `scenario-${{ matrix.id }}` from `out/`, with `if: always()`.
  - **`scenarios.yml`:**
    - **Trigger:** `on: pull_request: types: [opened, synchronize, reopened, ready_for_review]`.
    - **Concurrency:** `scenarios-${{ github.event.pull_request.number }}`, with cancel-in-progress.
    - **Permissions:** `contents: read`, `pull-requests: write`, `issues: write`, `actions: read`.
    - **Job `select`:**
      - `if: github.event.pull_request.draft == false`.
      - Check out with `fetch-depth: 0`.
      - It runs the T1 CLI on the PR's base sha and head sha.
      - Unless `all` is set, or the PR is from a fork, it runs `claude -p --model opus --effort medium --tools Read --max-turns 30` with `select-extra.md`, then `audit.mjs extra`.
      - **Fork check:** `github.event.pull_request.head.repo.full_name != github.repository` means a fork.
      - Outputs: `ids` (the union, sorted), `added` (the extra ids) and `fork`.
    - **Job `run`:**
      - `needs: select`;
      - `if: needs.select.outputs.fork != 'true' && needs.select.outputs.ids != '[]'`;
      - `uses: ./.github/workflows/scenario-run.yml`, with `ref` the head sha, `ids`, and `secrets: inherit`.
    - **Job `scenarios`:**
      - `needs: [select, run]`, with `if: always() && github.event.pull_request.draft == false`.
      - Steps:
        1. If fork, print the fork text and `exit 1`.
        2. Download all `scenario-*` artifacts.
        3. Run `scenario-report.mjs`.
        4. Upsert the sticky comment, via `gh api`: list `issues/<n>/comments`, find the body containing `<!-- spx-ci:scenarios -->`, then PATCH it, or POST a new one.
        5. For each failed id, find an open issue titled `Scenario <id> failed in CI` with label `scenario-failure` (search `issues?labels=scenario-failure&state=open`), then comment on it, or create it. The body holds the PR link, the head sha, the run URL, and the last two attempts' `grader.txt`, from the artifact.
        6. `exit 1` if `failed` is non-empty, or if `needs.select.result` or `needs.run.result` is `failure` or `cancelled`.
  - **`scenarios-full.yml`:**
    - **Triggers:** `workflow_dispatch` with input `ref`, default `main`; and `workflow_call` with input `ref` and the secret `ANTHROPIC_API_KEY`.
    - **Job `list`:** outputs every id, from `select-scenarios.mjs --list`.
    - **Job `run`:** calls `scenario-run.yml` with all ids.
    - **Job `full-suite`:** `if: always()`. It downloads the artifacts, writes `scenario-report.mjs` output to `$GITHUB_STEP_SUMMARY`, and fails on any failure. It posts no comment and opens no issue.
  - **`audit.yml`:**
    - **Trigger:** `on: pull_request: types: [opened, synchronize, reopened, ready_for_review, labeled, unlabeled]`.
    - **Concurrency:** `audit-${{ github.event.pull_request.number }}`, with cancel-in-progress.
    - **Permissions:** `contents: read`, `pull-requests: write`, `issues: write`, `actions: read`.
    - **Job `audit`:** `if: github.event.pull_request.draft == false`. Steps:
      1. If fork, print the fork text and `exit 1`.
      2. If the action is `synchronize`, run `gh api -X DELETE repos/$REPO/issues/$N/labels/scenarios-ok` and the same for `review-ok`, each with `|| true`.
      3. Read the current labels from the API, not from the event payload.
      4. If the action is `labeled` or `unlabeled`, look for an artifact named `audit-output-<head sha>` (`gh api "repos/$REPO/actions/artifacts?name=audit-output-<sha>"`), and download the newest one that has not expired. If found, skip to step 7.
      5. Otherwise: check out with `fetch-depth: 0`, write `git diff <base>...<head>` to a file, and the `--list` JSON to another. Then run `claude -p --model opus --effort medium --tools Read --max-turns 40` with `audit.md`, with a 20-minute step timeout, saving stdout to `audit-output.txt`.
      6. Upload `audit-output.txt` as `audit-output-<head sha>`.
      7. Run `node scripts/audit.mjs judge --output audit-output.txt --labels <labels>`.
      8. Upsert the `<!-- spx-ci:audit -->` comment.
      9. Exit with the judge's code.
  - **`release-tag.yml`:**
    - Add job `scenarios`: `uses: ./.github/workflows/scenarios-full.yml`, with `ref: ${{ inputs.commit || 'main' }}` and `secrets: inherit`.
    - Add `needs: scenarios` to job `tag`.
    - Keep every existing step of `tag` unchanged.
- **Copy:** `.github/workflows/ci.yml:10-17` and `.github/workflows/release-tag.yml`.
- **Pitfalls:**
  - **Reusable workflows and permissions.** A reusable workflow gets the caller's permissions, so the caller must grant `actions: read` for the artifact download.
  - **The pull request number.** Use `github.event.pull_request.number`, never `github.ref`, for the PR number.
  - **The default branch of a reusable call.** `inputs.commit || 'main'` in `release-tag.yml` resolves before `tag`'s own validation, which still runs.
  - **Artifact names must be unique per run.** `audit-output-<sha>` is uploaded once per audit run with the agent.
- **Proof:** the full check in part 2 passes, including actionlint with no errors. Part 6 also lists the checks done by reading.
- **Runs:** after T1–T4 (C2), because it calls their CLIs by name and the full check must pass on the result.

### T6: Docs and version

- **Owns:**
  - `docs/scenarios/README.md`: a new section `## In CI`, placed before `## Results`.
  - `docs/superpowers/specs/2026-12-07-ci-scenarios-design.md`: a dated note, under *Design*, on the three assumed changes in part 1.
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
- **Pitfalls:** this edit to `docs/scenarios/README.md` makes this PR select every scenario (part 5, rule 8).
- **Proof:** `node scripts/check.mjs` passes, and `grep -n "## In CI" docs/scenarios/README.md` finds the section.
- **Runs:** in C3, after T5, because it describes the workflows as built.

## 4. Checkpoints

| Checkpoint | Tasks | Delivers (works on its own) | Check |
|---|---|---|---|
| C1 | T2, then the real run (AC17) | The scenario harness, proven on a real scenario with the real CLI | `node --test scripts/*.test.mjs && node scripts/check.mjs`, then `node scripts/run-scenario.mjs S24 --out "$(mktemp -d)"` |
| C2 | T1 ∥ T3 ∥ T4, then T5 | Selection, report and audit scripts, plus all the workflows, lint-clean | The full check in part 2 |
| C3 | T6, then the PR (draft), the stop-and-ask, and the live run | The docs, the version, and CI proven live on the PR | The full check, then AC18 and AC19 observed on the PR |

**Riskiest first.** C1 proves that `claude -p` can follow the README's runner rules unattended and produce a transcript the grader can judge. If that fails, the whole design needs another runner shape before anything else is built.

## 5. How this plan runs

You are the **lead**. These rules are the plan; follow all of them.

**Isolation model:** one shared working tree.

**Isolation rule** (every sub-agent brief carries it word for word): "Change only the files you own. Run no version-control commands at all: no commit, stash, checkout, reset or restore. Other agents are editing this tree."

1. **You write no code.** Every task, including one-line fixes, goes to a sub-agent. The one exception is the temporary break-it edit and its exact reverse in rule 6. You may edit this plan file.
2. **Starting or resuming.**
   - If the Status line says "Review: owed", dispatch a fresh sub-agent with the reviewer brief in the appendix, before anything else.
     - Record every finding and its resolution in part 7. Fix or decline, with a reason, every blocker and should-fix.
     - If a fix changed a task, a checkpoint or a proof, review again with a *new* sub-agent, up to two rounds. Take what is still open to the human.
     - Then set "Review: done".
   - Then take the first checkpoint in the Progress log that is not marked done.
   - Confirm the working tree matches the last commit the log records, or the base if none. It matches when it is at that commit, or at that commit followed only by commits that change nothing but this plan file, and it is clean apart from the known noise in part 2. If it doesn't match, stop and report the mismatch to the human; don't guess.
   - **The work branch.** Create `ci/scenarios` from the commit that added this plan, if it does not exist, unless your environment mandates a branch name.
3. **Dispatching.**
   - Checkpoints are serial: start one only after the previous one is committed and logged.
   - At the start of a checkpoint, give every task marked parallel to its own sub-agent, all at once, using the brief in the appendix.
   - Dispatch a waiting task once what it waits on has passed rule 5.
   - Nothing lands on the work branch until the checkpoint closes.
4. **Sub-agents** follow the isolation rule above, which their brief carries word for word, and touch only what they own. They run no commands that change *tracked* files outside what they own (formatters over the whole tree, code generators, dependency installs), unless the task owns those outputs. Untracked caches and build output that the proof command writes are fine.
5. **Verifying a report.**
   - Treat every report as a claim. Read the diff of the shared tree, and confirm it touches only what the task owns. Rerun the task's proof yourself.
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
   - **Before marking the PR ready for review.** Opening it as a draft runs nothing. Marking it ready starts the first live run, which selects every scenario because this PR changes shared files: about 5M tokens of the owner's API key. Ask, with that figure, and wait for a yes.
   - **Before running any workflow by hand,** such as `scenarios-full.yml`, or `release-tag`.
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

    Put the final report in the PR body: what shipped, the evidence, and anything that could not be verified, by name. End the PR body with the harness's attribution lines. Never merge it; the merge is the human's.

## 6. Proof

**Each criterion, its test, and the one-line change that should break it.**

| AC | Test | One-line break | Seen failing? |
|---|---|---|---|
| AC1 | `select-scenarios.test.mjs`: "a maestro file selects the maestro scenarios" | In `selectScenarios`, compare paths with `===` instead of a prefix match | ☐ |
| AC2 | "each SHARED path selects every scenario" | Remove `docs/scenarios/README.md` from `SHARED` | ☐ |
| AC3 | "a gauntlet stage change selects S17" | Make `GAUNTLET_STAGES` `[]` | ☐ |
| AC4 | "a .github or README change selects nothing" | Add `.github/` to `SHARED` | ☐ |
| AC5 | "a rename counts under both paths" | In `parseNameStatus`, keep only the last field | ☐ |
| AC6 | "a Skill section with no $PLUGIN path is selected only by its own file" | In `selectScenarios`, add `skills/` to every scenario's paths | ☐ |
| AC7 | `run-scenario.test.mjs`: "parseVerdict takes the last Verdict line" | Use the first match instead of the last | ☐ |
| AC8 | "nextAction table" | Change the FAIL threshold from 2 to 3 | ☐ |
| AC9 | "runScenario with the fake claude" (four cases) | In `runScenario`, rethrow a spawn error instead of recording `exit <code>` | ☐ |
| AC10 | `scenario-report.test.mjs`: "a fail and a no-verdict mention the owner" | Filter `failed` on `fail` only | ☐ |
| AC11 | `audit.test.mjs`: "parseAudit returns null for bad input" and "judgeAudit null fails as no verdict" | In `parseAudit`, return `{}` instead of null on a JSON error | ☐ |
| AC12 | `audit.test.mjs`: the label cases | Make `scenarios-ok` also clear blocking findings | ☐ |
| AC13 | `audit.test.mjs`: "audit.md contains the review lists verbatim" | Delete one never-blocking word from `audit.md` | ☐ |
| AC14 | actionlint over `.github/workflows/*.yml` | In `scenarios.yml`, refer to `needs.selct.outputs.ids` | ☐ |
| AC15 | `grep -n "needs: scenarios" .github/workflows/release-tag.yml` and actionlint | Delete the `needs:` line | ☐ |
| AC16 | Read both workflows: the fork step runs before any secret-using step, has no `continue-on-error`, and the gate job has `if: always()` | Not breakable by test: checked by reading, and recorded as such | n/a |
| AC17 | The real run in C1 | Not broken on purpose: it costs a real run | n/a |
| AC18 | Observed on the live PR: comment ids and the job list | n/a | n/a |
| AC19 | Observed on the live PR. Add `review-ok`, push a commit, and see the label gone. Add a label `test-unrelated` to a PR whose audit fails, and see `audit` stay red. | n/a | n/a |

**Break-it procedure.** Apply the one-line change, run the test, and confirm it fails *for the stated reason*. Then undo the change **with the exact reverse edit**. Never reset, check out or stash files, because that wipes other work in progress.

**Full-build checks.**

```bash
node --test scripts/*.test.mjs && node scripts/check.mjs && "$(go env GOPATH)/bin/actionlint" .github/workflows/*.yml
```

**Use it like a user.**

- **C1.** Run the harness on S24 with the real CLI (AC17).
- **C3.** Use the real PR:
  1. Open it as a draft, and see no agent job run.
  2. After the owner's yes, mark it ready. See `scenarios` select all 24 (shared files changed), run them, and post its comment. See `audit` post its comment.
  3. Then run the AC19 label checks.

**Normal use still works:** `check`, `statechart` and `go` still run and pass on the PR.

The repo has no verification assets (`verification/` does not exist), so `/spx:verify` has nothing to run.

**Checks that could not run** are listed here by name with the reason, as they arise:

- AC16 is checked by reading only, because a fork PR cannot be opened from here.
- `release-tag`'s gate is checked by actionlint and reading. A real release is the owner's.

## 7. Review

Findings from a fresh reviewer, and how each was resolved.

| # | Severity | Section | Finding | Resolution |
|---|---|---|---|---|

## Progress log

Append only. One entry per checkpoint closed, or per stop.

| When | Checkpoint | Commit | Commands run → result | Notes |
|---|---|---|---|---|

## Changes during the build

Scope changes and discoveries, recorded before they are built.

| When | Change | Affects | Why |
|---|---|---|---|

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

## Appendix: reviewer brief (only when part 7 says "Review owed")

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
