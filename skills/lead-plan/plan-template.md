# Plan template

Copy everything below the line into the plan file and fill every section. Keep the headings: the lead and any session that resumes the plan navigate by them. Text in `<angle brackets>` is a placeholder. Part 5 is protocol: adapt the specifics, keep the rules.

---

# Plan: <title>

> **Status:** Next: Checkpoint 1 · Base: `<branch>@<commit>` · Work branch: `<branch the lead commits to; never the base branch>` · Last commit: none · Review: done | owed | round <n> owed · Updated: <YYYY-MM-DD>
>
> **If you are the lead, read this whole file before doing anything, then follow part 5.**

## 1. Goal

**Goal.** <one or two plain sentences: what changes, and why>

**Source.** <path to the design or spec this plan implements; every value it fixes is copied into this plan word for word. Or "none: the intent is quoted above">

**Intent, as confirmed.** <the statement of intent the user confirmed, or the source's intent section, word for word>

**Acceptance criteria.** Each one is an observable behaviour; part 6 maps each to a test.

| ID | Criterion |
|---|---|
| AC1 | <observable behaviour> |
| AC2 | <observable behaviour> |

**Non-goals.** <what this plan deliberately does not do, including any likely input or failure the plan chooses not to handle>

**Decisions.** Questions answered before planning. A decision made later goes here too.

| Question | Answer | Status | Who / when |
|---|---|---|---|
| <question> | <answer> | confirmed / assumed | <user, date> |

## 2. Read first

**Files to read before building.**

| Path:lines | Why |
|---|---|
| `<path>:<a>-<b>` | <what it is and why the builder needs it> |

**Docs.** `<doc>` § <section>: <why>.

**Code to copy.** `<path>:<line>` is the closest existing example of <kind of change>.

**Commands** (each one run while planning; copy exactly):

| Purpose | Command | Notes |
|---|---|---|
| Set up | `<cmd>` | <services, env vars> |
| Build | `<cmd>` | |
| Test, one target | `<cmd>` | <how to run a single test> |
| Full check | `<cmd>` | <the final gate> |
| Run it like a user | `<cmd or URL>` | |

**Project rules the builder must obey** (quoted from `<file>`):
- "<rule>"

**Environment gotchas.** <ports, slow steps, flaky tests, things that need a restart>

**spx root.** `<the absolute path of the planner's spx plugin root, two levels above the lead-plan skill's base directory>`. If that path is absent in your session, locate the installed spx plugin. Two files under it serve this plan: the **debugging guide**, `<spx root>/skills/lead-plan/superpowers/skills/systematic-debugging/SKILL.md` (rule 5, the sub-agent brief and the diagnosis brief), and the verify skill (part 6).

**Known noise in version-control status.** <tracked build output, tool-rewritten files; or "none">. "Clean" in part 5 means clean apart from this noise.

## 3. Tasks

### T1: <name>

- **Owns:** `<path>`, `<path>`, or named regions of a file under separate working copies (exhaustive; touch nothing else)
- **Change:** <what to change, concretely>
- **Provides / uses:** <the exact names, signatures and types other tasks rely on from this one, and those it takes from other tasks; or "none">
- **Copy:** `<path>:<line>`
- **Pitfalls:** <known traps>
- **Proof:** `<command>`, which passes when <condition>
- **Runs:** parallel | after T<n>, because <reason>

### T2: <name>

<same fields>

### T0: Wiring (separate working copies, when parallel tasks edit one file)

- **Owns:** <the shared wiring: registry entries, stubs, imports>
- **Change:** <lay down every region the parallel tasks will fill in, so their edits never touch the same lines>
- **Runs:** first, serially, because the parallel tasks branch from it

### T<n>: Integration (when shared files exist)

- **Owns:** <lockfiles, registries, generated output, shared config>
- **Change:** <the edits every other task needed in these files; regenerate once>
- **Runs:** after <tasks>, because they produce what this wires together

## 4. Checkpoints

| Checkpoint | Tasks | Delivers (works on its own) | Check |
|---|---|---|---|
| C1 | T1, T2 ∥ then T3 | <what works afterwards> | `<command>` |
| C2 | … | … | `<command>` |

Riskiest first: <which checkpoint would invalidate the plan if it failed, and why it is first>.

## 5. How this plan runs

You are the **lead**. These rules are the plan; follow all of them.

**Isolation model:** <separate working copies | one shared working tree>

**Isolation rule** (every sub-agent brief carries it word for word):
- *Separate working copies:* "Work only in your own working copy at `<path>` and commit only to your branch `<branch>`. Change only the files and regions you own."
- *One shared working tree:* "Change only the files you own. Run no version-control commands at all: no commit, stash, checkout, reset or restore. Other agents are editing this tree."

<keep the line for the chosen model and delete the other>

1. **You write no code.** Every task, including one-line fixes, goes to a sub-agent. The one exception is the temporary break-it edit and its exact reverse in rule 6. You may edit this plan file. Merging task branches is integration, not writing code.
2. **Starting or resuming.** If the Status line says "Review: owed" or "Review: round <n> owed", dispatch a fresh sub-agent with the reviewer brief in the appendix before anything else. Record every finding and its resolution in part 7. Fix or decline (with a reason) every blocker and should-fix. If a fix changed a task, checkpoint or proof, review again with a *new* sub-agent, up to two rounds. If the second round still finds a blocker, don't patch it and go on: stop and ask the human before splitting the plan (a split changes scope), or give the detail behind the blockers a check that runs before the build relies on it, record which in part 7, and have one more new sub-agent review the changed file. That review is the last one: it does not start a new count of two rounds. Take what is still open after it to the human. A Status line that says "Review: round 3 owed" means that last review is the one owed: run it, and take what is still open after it to the human. Then set "Review: done". Then take the first checkpoint in the Progress log that is not marked done. Confirm the working tree matches the last commit the log records (or the base, if none): it is at that commit, or at that commit followed only by commits that change nothing but this plan file and its source design (rule 6's plan commit, a hand-over note, the approved design doc), and it is clean apart from the known noise in part 2. If it doesn't match, stop and report the mismatch to the human; don't guess. Before the first checkpoint you run, confirm the spx root in part 2 exists. If it doesn't, use the root your session start names, or find the folder holding `skills/lead-plan/SKILL.md` among the installed plugins, and correct part 2. If you find none, note it in the Progress log and go on: the briefs carry a short fallback.
3. **Dispatching.** Checkpoints are serial: start one only after the previous one is committed and logged. At the start of a checkpoint, give every task marked parallel to its own sub-agent, all at once, using the brief in the appendix. Dispatch a waiting task once what it waits on has passed rule 5. Nothing lands on the work branch until the checkpoint closes.
4. **Sub-agents** follow the isolation rule above, which their brief carries word for word, and touch only what they own. They run no commands that change *tracked* files outside what they own (formatters over the whole tree, code generators, dependency installs), unless the task owns those outputs. Untracked caches and build output that the proof command writes are fine.
5. **Verifying a report.** Treat every report as a claim. Read the diff (of the shared tree, or of the sub-agent's branch). Confirm it touches only what the task owns. Rerun the task's proof yourself. Anything that doesn't match goes back to the task: to the same sub-agent, or, if it has finished, to a fresh one with the same brief plus the mismatch, the failing output verbatim and the previous report. **A failing check whose cause is plain from its output** is an ordinary mismatch. **Any other failing check** gets this sequence, and from then on no other retries: the retry brief says to find the root cause first, following the debugging guide (part 2); if that retry's check fails too, dispatch one sub-agent with the diagnosis brief in the appendix; send the fix it proposes to the task that owns the files it names, as that task's last retry (a fix that needs files outside any one task's ownership goes through rule 7 first); if the diagnosis proposes no fix or asks a question, or the check still fails after that last retry, stop and ask the human, with the diagnosis report. One diagnosis per failing check. A failing checkpoint check (rule 6) that no single task owns goes straight to the diagnosis. Under one shared working tree, dispatch nothing else while the diagnosis runs; under separate working copies, other tasks carry on. A retry in that sequence whose check passes but which mismatches in another way (scope, ownership, its report) is an ordinary mismatch from there. **An ordinary mismatch** (scope, ownership, a report that doesn't match the files, a check failing for a plain reason) gets up to two retries; after two failed retries, stop and rethink the task with the human. A sub-agent that reports `partial` because its context ran out isn't a failure: verify what it finished, the same way, then give the remainder to a fresh sub-agent as a new task, and record the split under *Changes during the build*.
6. **Closing a checkpoint.** Only you do this, once no sub-agent is running. Under separate working copies, first merge each task's branch into the work branch, rerunning the check after each merge. A merge conflict means two tasks owned the same thing: don't resolve it by hand. Send it back to the owning sub-agent and record it under *Changes during the build*. Then run the checkpoint's check, and the break-it checks for any new tests (part 6). A temporary break you revert is verification, not writing code; read the diff to confirm the break is gone. An edit tool that refuses because the text is not unique has not failed: widen the context and make the same reverse edit. If the widened edit still refuses, or the file no longer holds the break as you made it, stop and ask the human; never reset. Commit the work only when everything passes. Then write that commit id, the commands you ran, their results and any notes into the Progress log, and update the Status line. Push the work branch once the checkpoint's commits are made, so the work is never only on this machine. This plan file is <committed on its own right after the work commit, as "plan: C<n> done" | kept outside the repository and never committed>.
7. **Anything not in the plan** (a new file, a changed approach, a dependency you discover) goes into *Changes during the build* below, and into the affected task, before anyone builds it.
8. **Stop and ask the human** when:
   - the next step builds on a decision part 1 marks *assumed*. When the human resolves it, set its Status to confirmed (or change the answer) and note it in the Progress log.
   - the plan contradicts the goal, or what the code actually does, in a way that changes scope
   - a decision belongs to the human
   - rule 5's debugging sequence ends without a passing check. Ask with the diagnosis report.
   - the next step is irreversible, or touches shared or production systems, real accounts, or anything another person owns
   - <project-specific conditions from its instruction files>
9. **Context budget.** At every checkpoint boundary, and never in the middle of a checkpoint, first bring the Status line and the Progress log up to date, so a fresh session could take over from exactly here. Then work out how full you are, using the first of these that works:
   - **Measured usage.** If your harness records per-turn token usage, find your own record by text from your first message (the run prompt naming this plan; with several such records, the newest). Take its latest turn after any compaction. Your context is that turn's input + cache-creation + cache-read tokens; output isn't counted until the next turn reads it back. Add them up with a command, not in your head. Get the window for the model id that the same record names, from the provider's models API if you can reach it, otherwise from the table below. **Usable = 80% of the window.**
     *Example: Claude Code.* The record is `~/.claude/projects/<project>/<session>.jsonl`. Use the last `assistant` entry that isn't a sidechain or an API error, after the last `compact_boundary`. Its `message.model` gives the model id. Its `message.usage` gives `input_tokens`, `cache_creation_input_tokens` and `cache_read_input_tokens`.
   - **Compaction.** If you can't measure, but your context has been compacted or summarised during this run, count yourself as past half.
   - **Work budget.** If neither applies, hand over after <N, default 2> checkpoints in one session.

   Hand over if your context is past **half of usable**, or the fallback says to. **The one exception:** if all that remains is the final checkpoint, and it is no bigger than the one you just closed, finish it instead. To hand over, set the Status line to the next checkpoint and note the hand-over in the Progress log, with the measurement and its source. If this plan file is committed (rule 6), commit that note and push it, whether or not there is a parent, so the next lead starts from it. Then either start a fresh session yourself with the prompt below (if you can) or tell the human: "Start a fresh session with: Read `<plan path>` in full, then run it as the lead, following its part 5."

   | Model | Window |
   |---|---|
   | Fable 5.2, 5.1, 5 · Mythos 5.2, 5.1 · Opus 5.5, 5, 4.8, 4.7, 4.6 · Sonnet 5.5, 5, 4.6 · Haiku 5.5 | 1M |
   | Haiku 4.5 | 200K |

   *Table as of 2026-11-03. Prefer the models API (`max_input_tokens`) when you can reach it. For a model not listed, ask the human.*
10. **Done** means every checkpoint is marked done, the full check passes, the real-entry-point use in part 6 is done, and the log records all of it; and the work branch is pushed, with a pull request open against the base. Put the final report in the PR body: what shipped, the evidence, and anything that could not be verified, by name. Never merge it; the merge is the human's.

**Watched by another session** (fill in only when a session that is not a maestro starts and watches the lead for the owner; otherwise delete this block). Watcher: <session id>. The owner follows the watcher, not this session. The rules above stay as written; this block only adds messages.
- Send each message to the watcher as a message (in a Claude Code cloud session, `send_message` to its session id). A chat reply never reaches it.
- Each message starts with its word, then the lines that apply:
  - `QUESTION`: the rule 8 question word for word, with its options and your recommendation. Send it before you ask in this session (for example, before opening a question card), then wait for the answer as rule 8 says.
  - `CHECKPOINT`: the checkpoint closed, its commit, and its check result.
  - `PR`: each pull request opened or closed, with its link.
  - `BLOCKED`: what stops you (a check still failing after its diagnosis, a hand-over, a refused push or branch) and what you need.
  - `DONE`: the final report's summary and the PR link. The full report goes in the PR body (rule 10).
- An answer counts only if it is the owner's: given in this session, or relayed with the owner's words quoted. A watcher's own view is not an answer: keep waiting, and say so in one more `QUESTION` message that repeats the question.

**Under a maestro** (fill in only when the plan has a parent session; otherwise delete this block). <parent session: name or id>. The planner and the lead are separate child sessions, and the parent stands in for the human in every rule below.
- Every message to the parent is sent as a message (in a Claude Code cloud session, `send_message` to the session id `@parent`; as a sub-agent, the hand-back). A final chat reply never reaches the parent.
- A decision is confirmed only by the owner. An answer the parent gives as its own call is recorded in part 1 as *assumed*, with the parent named in Who / when, and the parent relays it to the owner before the lead starts.
- Rule 8's "stop and ask the human" is one message to the parent, `QUESTION`, one question at a time. The lead waits for the answer. A sub-agent's question reaches the human only through the lead and then the parent.
- At the context limit (rule 9), after bringing the Status line and Progress log up to date, commit and push everything, then send `BLOCKED` with `needs: hand-over` and `head:` (the full pushed head), state that everything is committed and pushed, and stop. Never start a successor yourself, and ignore rule 9's "start a fresh session yourself": the parent starts the next lead on this plan and branch, once it has confirmed that head on the remote. If the parent replies that the head is not there, push and send the hand-over again.
- The final report (rule 10) is a `DONE` message with `pr:` and `head:`. The full report goes in the PR body.
- Messages start with `DONE`, `QUESTION` or `BLOCKED`, then `pr:`, `head:`, `check:`, `needs:`, `link:`, `question:` lines as they apply. `question:` holds the question, the options and your recommendation, and goes only with `QUESTION`.

## 6. Proof

**Each criterion, its test, and the one-line change that should break it.**

| AC | Test | One-line break (to the code or artifact under test) | Seen failing? |
|---|---|---|---|
| AC1 | `<test id or command>` | `<path>:<line>`, or the code it changes if the file is new: <change> | ☐ |

**Break-it procedure.** Apply the one-line change, run the test, and confirm it fails *for the stated reason*. Then undo the change **with the exact reverse edit**. Never reset, check out or stash files, because that wipes other work in progress.

**Full-build checks.** <the project's own checks, for example lint, type check, tests, a plan or dry run, the full check, and manual steps>

**Use it like a user.** <through the real entry point: the command, page or request, and what to observe> **Normal use still works:** <the neighbouring flows to smoke-test> If the repo has verification assets that cover the change, run /spx:verify; if it cannot be invoked, read `<spx root>/skills/verify/SKILL.md` (part 2) and follow it.

**Checks that could not run** are listed here by name with the reason. They are never reported as passing.

## 7. Review

Findings from a fresh reviewer, and how each was resolved.

| # | Severity | Section | Finding | Resolution |
|---|---|---|---|---|
| 1 | blocker / should-fix / nit | §<n> | <finding> | <what changed, or why not> |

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
CHANGE: <from the task>
WORK ONLY IN: <your working copy's path | the shared tree>
YOU OWN ONLY THESE FILES OR REGIONS: <exhaustive list>. Do not create, edit or delete anything else.
  If you need a change elsewhere, stop and say so in your report.
READ FIRST: <path:lines and doc sections from part 2 that this task needs>
COPY THIS PATTERN: <path:line>
PROJECT RULES: <the quoted rules that apply>
PITFALLS: <from the task>
IF A CHECK FAILS and the cause is not plain from its output: find the root cause before you change
  anything for it, following <spx root from part 2>/skills/lead-plan/superpowers/skills/systematic-debugging/SKILL.md.
  If that file is missing: read the whole error, reproduce it, form one hypothesis, test it with
  one change, and fix nothing until you can state the cause. Your ownership and the isolation rule
  win over the guide: no version-control commands where the isolation rule forbids them; repro
  tests and logging only in files you own, or in untracked scratch files you delete before you
  report; where the guide says to ask your human partner, stop and put it under QUESTIONS.
THE BAR: <proof command> passes, and <acceptance criteria this task serves>.
CONTEXT: If your harness records your token usage, check it before each major step. Your context
  is the latest turn's input + cache-creation + cache-read tokens, in your own record (find it by
  this brief's TASK line); add them up with a command, not in your head. Usable = 80% of your model's window. Past half of usable, stop at the
  next safe point and report STATUS: partial, saying exactly what is done and what remains.
  <Claude Code: your record is ~/.claude/projects/<project>/<session>/subagents/agent-*.jsonl,
  the one whose first message contains your TASK line.>

ISOLATION RULE: <the rule from part 5, word for word>
Do not run formatters, code generators or installers over files you don't own. Never undo
anything by resetting, stashing or checking out files.

REPORT BACK IN EXACTLY THIS FORMAT:
STATUS: done | partial | blocked
FILES CHANGED: <list; must be a subset of what you own>
COMMIT: <commit id on your branch | none (shared tree)>
WHAT CHANGED: <one to three lines per file>
PROOF: <the command you ran> → <last lines of its output, verbatim>
DEVIATIONS: <anything you did differently from this brief, and why; or "none">
NOT VERIFIED: <what you could not check; or "none">
QUESTIONS: <or "none">
```

## Appendix: diagnosis brief

Rule 5 sends this, once per failing check, to one fresh sub-agent. It diagnoses; it fixes nothing.

```
A check in a plan's build fails, and the task's own retry did not find why. Find the root cause.
You change nothing: you own no files.

THE CHECK: <command> → <the failing output, verbatim>
THE TASK: <T-id, what it changed, the files it owns; or "the checkpoint check: no single task", with
  the checkpoint's tasks>
WHAT WAS TRIED: <the retry's report, or "none">
FOLLOW: <spx root from part 2>/skills/lead-plan/superpowers/skills/systematic-debugging/SKILL.md,
  phases 1 to 3 only (root cause, pattern, hypothesis). Stop before phase 4: the fix goes back
  to the task. If that file is missing: read the whole error, reproduce it, and test one
  hypothesis at a time until you can state the cause.
YOU MAY: read anything; rerun the check and any command whose output is untracked (caches, build
  output); write scratch files outside the repository and delete them before you report.
<separate working copies only: to experiment, make a throwaway copy outside the repository with
  `git worktree add <path outside the repo> <commit>`, and remove it with `git worktree remove
  --force <path>` before you report. A task's uncommitted work you read in place, in its copy.>
Never change a tracked file in the lead's tree or in any task's copy, and run no version-control
command there that changes anything (no commit, stash, checkout, reset or restore). Where the guide
says to ask your human partner, put the question under QUESTIONS and stop.

REPORT BACK IN EXACTLY THIS FORMAT:
ROOT CAUSE: <one or two lines, or "not found">
EVIDENCE: <the commands you ran and the output that shows it, verbatim>
PROPOSED FIX: <the change, and the files it touches; or "none">
OUTSIDE THE TASK: <yes, naming the files outside its ownership the fix needs | no>
QUESTIONS: <or "none">
```

## Appendix: reviewer brief (only when the Status line says a review is owed)

<Paste the whole of the skill's reviewer-brief.md here, the brief and its "After the review" rules, with the plan path filled in. Rule 2 carries the same rules. Leave this appendix in place; "Review: done" on the Status line marks it finished.>
