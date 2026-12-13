# Plan template

Copy everything below the line into the plan file and fill every section. Keep the headings: the lead and any session that resumes the plan navigate by them. Text in `<angle brackets>` is a placeholder. Part 5 is protocol: adapt the specifics, keep the rules.

---

# Plan: <title>

> **Status:** Next: Checkpoint 1 · Base: `<branch>@<commit>` · Work branch: `<branch the lead commits to; never the base branch>` · Last commit: none · Review: done | owed | round <n> owed · Graph: pending | picked | owed · Updated: <YYYY-MM-DD>
>
> **If you are the lead, read this whole file before doing anything, then follow part 5.**

## 1. Goal

**Goal.** <one or two plain sentences: what changes, and why>

**Source.** <path to the design or spec this plan implements; every value it fixes is copied into this plan word for word. Or "none: the intent is quoted below">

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
| Which execution graph runs this plan? | <the graph's name and lean; each kind of worker it uses (its runners), naming each that costs money or sends the brief outside> | confirmed / assumed | <the owner's words, date> |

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
- **Machine needs:** <none | heavy on CPU or disk | a port or a service | its own data: say which>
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
- **Runs:** after <tasks>, because they produce what this wires together; in a checkpoint of its own when those tasks are split across chunks

## 4. Checkpoints

| Checkpoint | Tasks | Delivers (works on its own) | Check |
|---|---|---|---|
| C1 | T1, T2 ∥ then T3 | <what works afterwards> | `<command>` |
| C2 | … | … | `<command>` |

Riskiest first: <which checkpoint would invalidate the plan if it failed, and why it is first>.

**Execution graph** (written from the graph the owner picked; until then: "pending: the Tasks column above lists each checkpoint's tasks with no split").

<the picked graph, as the designer drew it. Either its timeline, in a plain fenced block, with a lane for each worker, a node for each task and a bar for each join, and its join lines under the lanes; or, when the timeline was too wide, its Mermaid flowchart, in a fenced block marked `mermaid`.>

Lean: <max parallel | least parallel | balanced>. <one line: what it buys and gives up>

**Chunks** (fill in only when the picked graph has a chunk of more than one step, or a chunk on a remote runner; otherwise delete this block. A task in no chunk is a chunk of one step, on an in-session sub-agent.)

| Checkpoint | Chunk | Runner | Branch | Steps, in order: tasks → check | Owns |
|---|---|---|---|---|---|
| C1 | A | `<runner name from part 5>` | `<work branch>-c1-a` | 1: T1 → `<command>`; 2: T2 ∥ T3 → `<command>` | <everything its tasks own> |
| C1 | B | `<runner>` | `<work branch>-c1-b` | 1: T4 → `<command>` | <…> |

- No two chunks in one checkpoint own the same file or region. Shared wiring is a serial task on the work branch, done before the chunks branch from it.
- A chunk of more than one step never runs in one shared working tree: it has to commit each step.
- A task that needs this checkpoint's merged chunks is not in this checkpoint: it is the next checkpoint's work. No task outside the Chunks table waits on a task that is in a Chunks row of the same checkpoint.
- A chunk fits comfortably in one agent's context. One that would need a successor to finish is too big: split it.
- **Merge order at the join:** <A, then B>.
- **Known good.** The work branch is known good only as of the last join. Finished steps of an open checkpoint sit on their chunk branches: resumable, not merged.
- <optional: a lighter check you can run early on a pushed step, per chunk. It adds to the proof at the join and never replaces it.>

## 5. How this plan runs

You are the **lead**. These rules are the plan; follow all of them.

**Isolation model:** <separate working copies | one shared working tree | by runner: see the Runners table | before the pick: "pending: written from the execution graph", with the rule lines and the Runners table left out, or kept unfilled when the Status line says "Graph: owed">

**Isolation rule** (every sub-agent brief carries it word for word):
- *Separate working copies:* "Work only in your own working copy at `<path>` and commit only to your branch `<branch>`. Change only the files and regions you own."
- *One shared working tree:* "Change only the files you own. Run no version-control commands at all: no commit, stash, checkout, reset or restore. Other agents are editing this tree."
- *Separate machines:* "Work only in your own clone, on your branch `<branch>`, which starts at `<commit>`. Change only the files and regions you own. Commit and push to that branch after every step. Push to no other branch, never force-push, open no pull request and merge into no branch but your own."

<keep the line for each model in use and delete the others>

**Runners** (fill in only when part 4 has a Chunks block; otherwise delete this table, and every task goes to an in-session sub-agent under the one model named above). A runner is a kind of worker. Each has exactly one isolation model, and no two workers ever share a working copy and version control. The two filled columns are examples; keep the columns for the runners in use, correct them to what your session has, and delete the others.

| Fact | `sub-agent` *(example: Claude Code's Agent tool)* | `child-session` *(example: a Claude Code cloud child session)* | `<another runner>` |
|---|---|---|---|
| Isolation model | separate working copies | separate machines | <one of the three> |
| Start | the Agent tool, with the brief; its own git worktree | `create_session` with the brief as its prompt, this repository's remote, the base commit as its revision (for a replacement, the chunk branch's pushed head) and the chunk's branch as the branch it pushes | <how you start one with a brief, on a base commit, to a branch> |
| Report | its hand-back | a message it sends with `send_message` to `@parent`; a final chat reply never arrives | <how its report reaches you> |
| Wait | you are woken when it hands back | end your turn: its message starts a new one. It may finish without one, so also look at `get_session` (its status) when the silence limit passes; set a timed check-in for that limit if your session has one, and if it has none, tell the human when to nudge you. Silence limit: <minutes> | <how you wait, how you tell it is alive, the silence limit> |
| Message in | a message to the same agent while it is addressable, else none | `send_message` to its session id | <how, or "none"> |
| Read conversation | none | `list_events` on its session id | <how, or "none"> |
| Stop | none | `interrupt_session` | <how, or "none"> |
| Own workers | <yes, to the nesting depth your session allows \| no> | yes: its own sub-agents | <yes \| no> |
| End | remove its worktree once its chunk is merged | `archive_session` once its chunk is merged | <what you do with it once its chunk is merged, or "nothing"> |
| If unavailable | stop and ask | <`sub-agent`, running this checkpoint's chunks one at a time \| another runner by name, which needs its own Decisions row if it is remote \| stop and ask> | <…> |

1. **You write no code.** Every task, including one-line fixes, goes to a sub-agent. The one exception is the temporary break-it edit and its exact reverse in rule 6. You may edit this plan file. Merging task branches is integration, not writing code.
2. **Starting or resuming.** If the Status line says "Review: owed" or "Review: round <n> owed", dispatch a fresh sub-agent with the reviewer brief in the appendix before anything else. Record every finding and its resolution in part 7. Fix or decline (with a reason) every blocker and should-fix. If a fix changed a task, checkpoint or proof, review again with a *new* sub-agent, up to two rounds. If the second round still finds a blocker, don't patch it and go on: stop and ask the human before splitting the plan (a split changes scope), or give the detail behind the blockers a check that runs before the build relies on it, record which in part 7, and have one more new sub-agent review the changed file. That review is the last one: it does not start a new count of two rounds. Take what is still open after it to the human. A Status line that says "Review: round 3 owed" means that last review is the one owed: run it, and take what is still open after it to the human. Then set "Review: done". If the Status line says "Graph: owed", do that next: dispatch a fresh sub-agent with the execution graph brief in the appendix, show the human the graphs it returns, each with its drawing and its lean, and stop and ask which one runs (rule 8: this decision is the human's). Record the pick in part 1's Decisions in the human's words. Write the graph in by filling the blocks this plan holds unfilled for it (part 4's execution graph and Chunks block, part 5's isolation rule lines, Runners table, chunks-and-remote-agents block and the remote-agents bullet under *Under a maestro*, the chunk brief appendix) and deleting those the pick does not use; add any task it needs to part 3 and, where it needs a checkpoint, add that to part 4 with a check of its own and move the task into it; note the graphs not picked in their appendix; set "Graph: picked". Then have one new sub-agent read the file with the reviewer brief, told at its top to answer question 3 only. Record its findings in part 7 and fix them; one round, and anything still open goes to the human. If this plan file is committed (rule 6), commit it now as "plan: graph picked" and push. Then take the first checkpoint in the Progress log that is not marked done. Confirm the working tree matches the last commit the log records (or the base, if none): it is at that commit, or at that commit followed only by commits that change nothing but this plan file and its source design (rule 6's plan commit, a hand-over note, the approved design doc), and it is clean apart from the known noise in part 2. If it doesn't match, stop and report the mismatch to the human; don't guess. Before the first checkpoint you run, confirm the spx root in part 2 exists. If it doesn't, use the root your session start names, or find the folder holding `skills/lead-plan/SKILL.md` among the installed plugins, and correct part 2. If you find none, note it in the Progress log and go on: the briefs carry a short fallback.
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

**Chunks and remote agents** (fill in only when part 4 has a Chunks block; otherwise delete this block). These add to the rules above, and for a chunk they win where the two differ.

- **Words.** A *chunk* is an ordered run of steps owned by one worker. A *step* is one or more of the chunk's tasks, with a check; the worker commits after each. A *remote agent* is a worker with its own machine and its own clone. A *join* is closing a checkpoint (rule 6).
- **Never trust blindly.** A worker's report, a remote agent's message, its status and its transcript steer and inform you, and each is only a claim. You accept nothing until it is committed where you can fetch it, you have read the diff, and you have rerun the checks yourself.
- **Who may be started.** Start a remote agent only on a runner that a Decisions row marked *confirmed* names. No such row, or one marked *assumed*, is a rule 8 stop before the first remote agent: ask the human, naming the runner, saying that it starts paid remote agents (and, for an outside service, that the brief is sent to it), and how many this plan would start. This holds for a runner you reach through *If unavailable* too.
- **Before a checkpoint (adds to rule 2).** Confirm that every runner the checkpoint uses can start: the tool or command in its Start row exists in your session. If one cannot, do what its *If unavailable* row says. If a task in no Chunks row has a *Runs* line that waits on a task in one of this checkpoint's Chunks rows, stop and ask the human before you dispatch anything (rule 8): it needs the merged chunks, so it belongs in a checkpoint of its own.
- **Resuming an open checkpoint (adds to rule 2).** The Progress log has a `dispatch` row for every remote agent, written before it was started, with its chunk and its branch. For each chunk, look at the branch and the agent before anything else, and carry on from where it is. Never dispatch a chunk again while its agent is alive. A `dispatch` row with no agent id and no "never started" or "unconfirmed, per" note, or a chunk branch on the remote with no row, means an agent may be running that you cannot see: stop and ask the human, as *Dispatching* says for an unconfirmed start, and do not start that chunk until the row is settled. Rule 2's "last commit the log records" is the newest entry in the Commit column; `dispatch` rows leave that column empty. An agent that an earlier lead started reports to that lead's session, so its messages will not reach you: where the runner has Message in, tell it in one line that you are the lead now and how to reach you, and either way rely on its branch and on the status check in the Wait row. If its status shows it has ended or is idle and its branch holds every step, recover its report from its conversation, or ask it to send it again; with neither, the branch is its report, and you go on to Read. An agent that has ended without finishing its chunk counts as one failed agent under the limit below.
- **Dispatching (adds to rule 3).** A task that is in a Chunks row is never dispatched on its own: rule 3's "every task marked parallel" covers only tasks in no chunk. A wiring task of this checkpoint goes first, alone: dispatch it, verify it under rule 5, commit it to the work branch, write a Progress log row for it (`wiring` and the task under Checkpoint, its commit under Commit), and only then go on. It is the one piece of work that lands on the work branch before the checkpoint closes. Then commit any uncommitted change to this plan file (if it is committed, rule 6) and push the work branch: a remote agent clones from the remote, so a chunk's base, and the plan it reads, are already pushed. Then start the checkpoint's chunks on their runners, each with the chunk brief in the appendix (a one-step chunk on an in-session sub-agent takes the sub-agent brief). Start the remote chunks' agents one after another, each in three moves. First write its Progress log row and, if this plan file is committed, commit and push it: `dispatch` and the chunk under Checkpoint, nothing under Commit, the time under When, and under Notes "first agent", the runner, the branch and the commit the agent starts from. Then start the agent. Then add the agent's id to that row, and commit and push again. If the start call fails in a way that shows nothing was created (a refusal, a bad argument, a quota), note "never started: <the refusal>" in the row and do what the runner's *If unavailable* row says. If it times out or returns no id, do not start it again: an agent may be running that you cannot see. Note "start unconfirmed" in the row, commit and push as before, and stop and ask the human to confirm on the runner whether an agent exists for that branch. Write the answer into the row: the agent's id; or "never started, per <who>, <date>"; or "unconfirmed, per <who>, <date>". A row marked never started does not count toward the two agents and no longer stops a later lead. A row marked unconfirmed counts as the agent its row names, first or replacement, and is treated as an agent you cannot message, read or stop: watch its branch, and start nothing else on that branch without the human's word. A later lead can then find every agent, and can tell a start that was never recorded. A commit that changes only this plan file is not work landing on the work branch. Then wait as each runner's Wait row says.
- **Two agents at most for a chunk on a remote runner.** The first agent should do the whole chunk. If it fails for any reason (its work is rejected and it cannot be messaged, it goes silent, it ends early, or it runs out of context and reports `partial`), you may start one replacement. It works on the same branch and starts from that branch's pushed head, not from the chunk's base, so the first agent's commits are kept; work you rejected is undone with new commits, never by force-push. Its brief is the chunk brief with the steps still to do (a step whose work you rejected is still to do), what went wrong, and the previous report. Write and push its `dispatch` row as you did the first one's, in the same three moves, with "replacement" in place of "first agent" and the head it starts from in Notes, so the limit is visible to a later lead. If the replacement fails too, stop and ask the human, with what each agent did. A retry sent by message to the same agent starts no new agent; it stays under rule 5's retry limits. A chunk on an in-session sub-agent stays under rule 5 alone.
- **Reading and proving (adds to rule 5).** A chunk on a remote runner is verified in two halves.
  - *Read*, whenever a step is pushed: `git fetch origin '+refs/heads/<chunk branch>:refs/remotes/origin/<chunk branch>'`, then confirm that the diff from the chunk's base to `origin/<chunk branch>` touches only what the chunk owns and matches the report. Never check a chunk's branch out in your main checkout, where sub-agents may be working, and make no local branch of that name: read with `git diff` and `git show`, or in a working copy of your own outside the repository, made at the fetched commit with `git worktree add --detach <path outside the repo> origin/<chunk branch>`.
  - *Prove*, at the join and not before: rerun every step's check yourself on the chunk's head, one chunk at a time, once every chunk of the checkpoint has reported done and no worker of yours is still running anywhere, on your machine or a remote one. Prove in a working copy at exactly the commit you will merge (`git worktree add --detach <path outside the repo> <that commit's id>`); one you made earlier to read a step is behind it. A chunk was put on a remote machine because its checks are heavy or need their own data, so never rerun them while any other worker is running. Until you have proved it, a reported check result is a claim and the chunk is not merged. A lighter check that part 4 names for a step may be run when the step is pushed; it never replaces the proof.
  - *A mismatch or a failed proof* goes back to the chunk: by Message in, to the same agent, where the runner has it; otherwise to a replacement, within the two-agent limit. A remote agent that has reported done is still there to message until you end it (its End row), so rule 5's "if it has finished, a fresh one" is for a sub-agent that has handed back, not for it.
  - *Diagnosis.* The diagnosis sub-agent reads a remote chunk's work from the fetched commit. In its brief, replace the separate-working-copies line with: "to read or experiment, make a throwaway copy outside the repository with `git worktree add --detach <path outside the repo> <the chunk's head commit>`, and remove it with `git worktree remove --force <path>` before you report." Where the runner has Read conversation, fill WHAT WAS TRIED from the agent's transcript. Other remote chunks carry on while it runs.
- **Waiting and silence.** Wait as the runner's Wait row says. If your session has no timed check-in, tell the human, before you end your turn, the time at which to nudge you. Silence counts from the latest of: the time in the agent's `dispatch` row, its branch's newest commit, its last message or event, and the last answer or mismatch you sent it. No other message of yours restarts it. When the limit passes, look at the branch and, where the runner shows one, the agent's status, and take the first of these that fits.
  - *It is waiting on you:* its last word was DONE, PARTIAL or BLOCKED, or a QUESTION, and you have sent it no answer or mismatch since. It has not stalled: the next move is yours.
  - *It finished without a message:* every step is on its branch and, if you sent it a mismatch, the branch has a commit newer than your last mismatch. It has not stalled, whatever its status. Recover its report from its conversation, or ask it to send it again, where the runner lets you; otherwise the branch is its report, and its newest commit stands in for the HEAD it would have reported. Go on to Read. If its status still shows it running, ask it for its report where you can and wait one more limit; if it is still running then, stop it where the runner has Stop, and stop and ask the human where it has none. Its pushed work stands either way: it has not failed and is not replaced.
  - *It has ended with work missing:* its status shows it has ended, and a step is missing or, after a mismatch, no commit is newer than your last mismatch. It has failed. Do not wait.
  - *Otherwise it is stalled.* Read its conversation or its status if the runner lets you, message it if you can, and wait one more limit. If it is still silent, stop it if the runner has Stop; it has failed. Where the runner has no Stop: if it shows no status either, stop and ask the human now; otherwise wait one more limit for its status to show it has ended. If it has, it has failed; if it has not, stop and ask the human. Start no replacement while it might still push.
  - A first agent that has failed may be replaced, within the limit above. A replacement that has failed is a stop and ask.
- **A remote agent's question.** Answer what this plan settles. Anything else is a rule 8 stop, and the human's answer goes down in the human's words. Where the agent cannot be messaged, it has pushed and stopped as `blocked`, and the answer goes in the replacement's brief.
- **The join (adds to rule 6).** Once every chunk of the checkpoint has reported done and been read, and no worker is running: fetch the work branch and each of the checkpoint's remote chunk branches by name, with the refspec the Read step uses (`git fetch origin '+refs/heads/<branch>:refs/remotes/origin/<branch>'`; a plain `git fetch origin` can leave a chunk branch stale in a clone that tracks one branch), then take the chunks in part 4's merge order.
  - *A chunk on a remote runner:* its head is `origin/<chunk branch>` as just fetched, and it must be the HEAD its agent reported; if it is not, read the new commits first. Prove that commit, then merge that commit, by its id, into the work branch.
  - *A chunk on an in-session sub-agent:* it pushed nothing. Under one shared working tree it is one step with no branch, and rules 5 and 6 apply as they stand. Otherwise its head is the head of its local branch. It must be the commit you read and proved under rule 5 when it reported, with every step's check rerun; if the branch has moved, read and prove the new commits first. Merge that commit, by its id.
  - Merging chunk branches is integration, not writing code (rule 1). A merge conflict means two chunks owned the same thing: don't resolve it by hand; send it back to the owning chunk and record it under *Changes during the build*.
  - No task is first built at the join: a task that needs the merged chunks is the next checkpoint's work (see *Before a checkpoint*).
  - Then run the checkpoint's check, once, on the merged result, and the break-it checks, and reject anything that falls short. This replaces rule 6's rerun after each merge: you do not rerun a chunk's own checks after its merge. Commit, log and push as rule 6 says.
- **Cleaning up, after that push.** Do what each runner's End row says for the agents whose chunks merged. Remove every working copy you made to read or prove a chunk, with `git worktree remove --force <path>`. Then delete the merged chunk branches, and only those this plan names.
  - *On the remote:* fetch the chunk branch and the work branch by name again, with the same refspec; confirm with `git merge-base --is-ancestor origin/<chunk branch> origin/<work branch>` that the pushed work branch holds everything on the chunk branch; only then `git push origin --delete <chunk branch>`. If that check says no, the branch has commits you never merged: leave it and read them.
  - *A sub-agent's local chunk branch:* `git branch -d <chunk branch>`, which refuses a branch that is not merged. Never force it.
- **The final report (adds to rule 10)** says how many agents each chunk took, and names any chunk branch that was not deleted, with the reason.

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
- <keep this bullet only when the plan has a remote runner; delete this note> Remote agents you start are this parent's grandchildren: they count against its spend ceiling, but it cannot see what they spend. Unless the parent's brief allowed remote agents, send one `QUESTION` before you start the first. Only the owner's words, relayed, let you start: an answer the parent gives as its own call does not.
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

Append only, except that a `dispatch` row gains its agent's id or a note on its start. One entry per checkpoint closed, per wiring task, per stop, or per remote agent started.

| When | Checkpoint | Commit | Commands run → result | Notes |
|---|---|---|---|---|

## Changes during the build

Scope changes and discoveries, recorded before they are built.

| When | Change | Affects | Why |
|---|---|---|---|

## Appendix: chunk brief (only with a Chunks block)

Send this to the worker that owns a chunk of more than one step, or a chunk on a remote runner, filled in from part 4 and the chunk's tasks. Leave the sub-agent brief as it is for a one-step chunk on an in-session sub-agent. The brief stands on its own: the worker may have no spx plugin and no other context.

```
You own one chunk of a larger plan: an ordered run of steps. You are not the plan's lead. Other
agents are building other chunks at the same time, <each on its own machine | each in its own
working copy>.

CHUNK: <checkpoint and chunk id, and its name>
BRANCH: <your branch>, which starts at BASE: <the full commit id>
  <a replacement only: the branch already holds an earlier agent's commits, up to <head>. Start
  from that head. Undo any of that work you are told was rejected with new commits.>
PLAN: <the plan file's path in your clone. Read its parts 1 to 3 and your chunk's row in part 4.
  Its part 5 is the lead's, not yours. Never edit that file. | not in the repository: each task
  is written out in full below>
STEPS, IN ORDER:
  1. <task ids and names> → check: <command>
  2. <task ids and names> → check: <command>
  <when the plan is not in the repository: each task's CHANGE, OWNS, PROVIDES / USES, COPY,
  PITFALLS and PROOF, word for word from part 3>
MAY RUN SIDE BY SIDE: <the tasks of your chunk the plan marks parallel; or "none marked">
YOU OWN ONLY THESE FILES OR REGIONS: <everything the chunk's tasks own>. Do not create, edit or
  delete anything else. If you need a change elsewhere, stop and say so in your report.
READ FIRST: <path:lines and doc sections from part 2 that this chunk needs>
PROJECT RULES: <the quoted rules that apply>

HOW TO RUN A STEP: You may write the code yourself. You are encouraged to parallelise your own
  tasks: wherever tasks in your chunk do not need each other's output<, and you can dispatch
  workers of your own>, give each to its own sub-agent, in its own working copy outside your clone's
  directory (`git worktree add <path outside your clone> -b <branch>`) and on its own branch, with this inner rule word for word: "Work only in your own working copy
  at <path> and commit only to your branch <branch>. Change only the files and regions you own."
  The plan marks which tasks can run side by side; you may find more, within what you own. A
  sub-agent's report is only a claim: read its diff, confirm it touches only what its task owns,
  and rerun its proof yourself before you merge its branch into yours. Then run the step's check.
  When it passes, commit<, push> and report the step. Do the steps in order, and never start a
  step while an earlier step's check fails.
ISOLATION RULE: <the rule for this chunk's runner, from part 5, word for word>
IF A CHECK FAILS and the cause is not plain from its output: find the root cause before you change
  anything for it, following <spx root from part 2>/skills/lead-plan/superpowers/skills/systematic-debugging/SKILL.md.
  If that file is missing: read the whole error, reproduce it, form one hypothesis, test it with
  one change, and fix nothing until you can state the cause. Your ownership and the isolation rule
  win over the guide. Where the guide says to ask your human partner, treat it as a question.
A QUESTION only the lead or the owner can answer: <a runner whose reports are messages and that
  has message in: send QUESTION and wait for the answer | otherwise: commit and push what is done, report STATUS: blocked with the
  question, and stop>.
CONTEXT: If your harness records your token usage, check it before each step. Your context is the
  latest turn's input + cache-creation + cache-read tokens; add them up with a command. Usable =
  80% of your model's window. Past half of usable, stop at the end of the step you are in, commit<
  and push>, and report STATUS: partial with the steps done and the steps left.
MESSAGES <only for a runner whose reports are messages: say how, for example `send_message` to
  `@parent`>: every message starts with its word. STEP after each step (the step's number, HEAD
  and its check → result). QUESTION as above. At the end DONE, PARTIAL or BLOCKED, followed by the
  report below. A final chat reply does not reach the lead.
Open no pull request, merge into no other branch and delete no branch but your own sub-agents': once you have merged one's branch into yours, remove its working copy (`git worktree remove --force <path>`) and delete its branch (`git branch -d <branch>`). Do not run formatters, code
generators or installers over files you don't own. Never undo anything by resetting, stashing or
checking out files.

REPORT BACK IN EXACTLY THIS FORMAT:
STATUS: done | partial | blocked
STEPS DONE: <numbers>   STEPS LEFT: <numbers, or "none">
BASE: <commit id>   HEAD: <the full commit id of your branch<, pushed>>
FILES CHANGED: <list; must be a subset of what you own>
CHECKS: <each step's command> → <last lines of its output, verbatim>
WORKERS OF YOUR OWN: <how many, and for which tasks; or "none">
DEVIATIONS: <anything you did differently from this brief, and why; or "none">
NOT VERIFIED: <what you could not check; or "none">
QUESTIONS: <or "none">
```

## Appendix: execution graphs not picked

<one or two lines for each graph the designer returned and the owner turned down: its name, its lean, its shape, and why it lost. Or "the designer returned one graph".>

## Appendix: execution graph brief (only when the Status line says "Graph: owed")

<Paste the whole of the skill's execution-graph-brief.md here, with the plan path and the runners on offer filled in. Rule 2 says when to send it. Delete this appendix once the Status line says "Graph: picked".>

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
