---
name: lead-plan
description: You MUST use this before any creative work - a new feature, a new component, a change in behaviour, or planning anything new, but not a bug fix. It brainstorms the design with the user, then asks whether to keep going. Also use it to "write the plan" or "hand this off" once the intent for a multi-step change is agreed and the build is too big to do safely in this conversation. It then writes one plan file that a fresh session runs as lead over sub-agents. Other asks for it are "brainstorm this", "plan this for a fresh session" and "make this runnable". Use it rather than a general brainstorming or plan-writing skill, and before any implementation code is written.
---

# Lead plan

**House rules.** If the repo has `spxmode/spxmode.toml`, read it, and read `spxmode/lead-plan.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

**Two phases.** This skill first brainstorms what to build, then plans the build for a fresh session. The brainstorm phase is light: it starts whenever the description fits, with no clear ask and no question about starting. The plan phase is costly, and the start check below guards it alone: in the check, "this skill" means the plan phase, and arriving because the description fit a piece of creative work starts the brainstorm phase, not the check. A "keep going" at the pause after the brainstorm, when the pause said keeping going means writing the lead plan, is a clear ask for the plan phase.

**Start check.** Start this skill only on a clear ask, because it is costly or it changes things. A clear ask is one of: the user asks for it by name, as `/spx:lead-plan` or in plain words; a parent session's brief names it; another spx skill runs it as one of its steps. A plain-words ask is as good as the slash command: never tell the user to type the command instead. If you are here for any other reason (the description seemed to fit, or the ask could mean something smaller), ask the operator once whether this skill is what they want, name the cheaper option if there is one, and wait for the answer. The operator is the user, or the parent session when there is one.

**Usual asks.** For the plan phase: "write the plan", "lead-plan this", "plan this for a fresh session", "make this runnable", "hand this off", a maestro's planner brief, or "keep going" at a pause that said keeping going means writing the lead plan. A by-name ask always starts. In doubt: an ask that does not name this skill, such as "plan this", when the intent is agreed and the work may be small enough to finish in this conversation. For those, ask, and offer to build it here. When the intent is not agreed yet, run the brainstorm phase instead: its pause asks the question.

**Unproven:** this skill has been pressure-tested by ablation but not yet run on real work in this form. Chunks, runners, remote agents and the execution graph step were added by design after that test and have not been through it.

**Hard rules:** a worker's report, message or transcript is never accepted as proof: the lead reads the diff and reruns the checks itself; no remote agent is started without the owner's agreement to that runner; when a brainstorm produces a design doc, nothing is built before the user approves it, and the pause that follows is never skipped unless the approval itself chose the route (a spike the user agreed to is built before any doc and stays throwaway; a user who opts out of the questions ends the brainstorm with no doc and no pause); the lead writes no product code; the lead never merges its pull request into the base; a stop-and-ask point in the plan is never skipped.

## Overview

This skill turns an idea into agreed intent, and agreed intent into **one plan file**. The brainstorm phase settles what to build with the user and writes it down as a design doc. The plan phase turns that intent into the plan file. A fresh session then runs that file as the **lead**. The lead writes no code: it gives each task, or each chunk of tasks, to its own worker (an in-session sub-agent, or a remote agent such as a cloud child session), checks the actual files, runs the checks, commits, and records progress in the plan. Any later session can resume from the file.

```
Brainstorm ──► pause: keep going? ──► Plan ──► review ──► execution graph: owner picks ──► clear context ──► Run (fresh session = lead) ──► Verify
└──── this skill, same session ──────────────────────────────────────────┘
                     └─► stop here, or build it here when it is small
```

The planner decides **what** is built and what each task owns. A fresh sub-agent then proposes **how it is split and run**, as one to three execution graphs, and the owner picks one (part 7).

**Core principle: the plan file is the only state.** Chat is scratch space. Someone with no conversation history and no memory of the project should be able to build the work correctly on the first try from the file alone. Every rule below serves that.

## The brainstorm phase

Run it when the intent is not agreed yet: the description fit a piece of creative work, or someone asked for a plan of something whose goal is still open. Skip it when the intent is already agreed, as a statement of intent the user confirmed or a design or spec they approved, and go to *Before you write anything*. Skip it too under a parent session (a maestro's planner brief): the brief describes the work, and the alignment gate settles it with the parent.

Read `superpowers/skills/brainstorming/SKILL.md` in this skill's folder and follow it as written, except where the points below say otherwise; they win over it. It is the brainstorming skill from obra/superpowers, copied at a pinned commit; `superpowers/UPSTREAM.md` gives the pin and the only edits made to its text.

- **Its paths.** Its own files sit beside it, so "in this directory" means that folder. Run the `scripts/...` commands in its `visual-companion.md` by their absolute path in that folder, never from the user's repo.
- **No process notes.** The house-rules line ("run on the defaults and say so in one line") waits for the plan phase. The brainstorm's messages carry none.
- **Where the design doc goes.** Before writing it, read the project's own rules, as in step 2 of *Before you write anything*. Their convention for design docs, or a folder that already holds them, wins over the copy's path. Never commit it to the base, meaning the repo's default branch or the branch a pull request would target, without the user's go. On another branch, commit it there. On the base, leave it uncommitted and say so. If the plan phase follows, the doc is committed on the plan's work branch, as part 2 below says.
- **How it ends.** It sends you back here, to *After the brainstorm*, once the user approves the design doc. That includes a short design the user approved in one message: write the doc, then pause.
- **Exits with no doc.** Where it says a quick, clear task should just be done, do it. When the user opts out of its questions, the brainstorm ends there, with no design doc and no pause. If the work they opted into does not fit *When not to use* below (it needs parallel tasks, or more than this session), ask the start check's question before building: offer the lead plan, name building it here as the cheaper option, and wait.
- **Spikes.** A spike the user agrees to is built without a doc or a pause, and stays throwaway. The brainstorm then carries on with what it taught you, as the copy says.

## After the brainstorm

Once the user approves the design doc, add a line to it, `Approved by <who>, <YYYY-MM-DD>.`, so a later session can tell it from a draft, and, if the doc was committed, commit the line on the same branch. Then stop and ask one question, in a message of its own: **keep going, or stop here?** Never go on without the answer. If the approval itself chose a route ("approved, now write the lead plan", "approved, build it"), that is the answer: confirm it in one line and go on. An approval that names no route ("approved, go ahead") still gets the question.

- Name the design doc's path.
- Say what keeping going would do, and recommend it or stopping. Keeping going means **building it here** when the work fits *When not to use* below (a single step, or no checkpoint would run two tasks in parallel and the whole change fits this session), and **writing the lead plan** (the plan phase) otherwise. Name the other route as well: the user's choice wins over your recommendation.
- **Stop here** ends the skill. The design doc is the deliverable, and a later session can plan from it, for example with `/spx:lead-plan`.

What the answer starts:

- **The lead plan.** A clear ask for the plan phase, so the start check does not ask again. The work branch starts from the base, and its first commit is the design doc with its approval line, before the plan file's first commit. The approved doc is the confirmed statement of intent the alignment gate needs. Part 1 names it as the source and quotes its intent section word for word, and its goals and non-goals become the criteria and non-goals. A call the doc marks as yours was approved with it: record it in **Decisions** as confirmed, with "user, approving `<doc>`" under Who. Anything the doc leaves to the builder that a task has to fix is a new decision, marked *assumed*.
- **Building it here.** Build it in this conversation from the approved design, still with checkable criteria and tests seen to fail, as *When not to use* says.

## When not to use

These are about the plan phase. When the goal is still open, the brainstorm phase is the place to start.

- **The change is a single step.** Just do it. A lead and checkpoints for a one-file fix is ceremony.
- **No checkpoint would have two tasks running in parallel, and the whole change fits in one session.** A lead adds hand-offs and buys nothing. Build it directly, and still write parts 1 and 6 (checkable criteria, tests seen to fail).
- **The goal is not known yet.** Run the brainstorm phase first, or spike. A plan built on an unconfirmed reading of the goal fails quietly. The plan phase does not explore what to build: it turns an agreed intent into something a fresh session can run.
- **The intent covers several independent subsystems.** Write one plan for each. Each plan should deliver working, checkable software on its own; a plan that spans unrelated parts is too large for the lead to hold and too wide for one review.
- **Nothing could check the work.** Define the check first (a test, a command, an observable behaviour). Without one there is nothing to verify.

## Before you write anything

1. **Alignment gate.** State the goal back in your own words: what is in scope, what is out, and the assumptions you are making. The user must have confirmed it. If they already confirmed a statement of intent, quote it word for word in part 1. An approved design doc counts, as *After the brainstorm* says. It carries an `Approved by` line, or the user approved it in this conversation; any other doc is a draft to confirm first. If not, do the playback now and wait. Ask only the questions whose answers would change the plan.
2. **Read the project's own rules**, from whatever instruction files it has (`CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING`, `README`, ADRs). Look for where plans live, the command for the full check, version-control and branch rules, and what needs a human's sign-off. **These override this skill's defaults.**
3. **Choose the path.** Use the project's convention. Without one, use `plans/YYYY-MM-DD-<slug>.md` inside the repository. The plan is one file, never a folder of notes. **If the plan is inside the repository, it is committed at every checkpoint**, in its own commit right after the work commit, so the log can name that commit and the code and the record of it move together. If the project keeps plans outside the repository, the Progress log records each commit id and the plan itself is never committed. Write down which case applies in part 5.

## The seven parts

Fill in [plan-template.md](plan-template.md). Besides the seven parts it carries a Status line, two living sections the lead keeps up to date (Progress log, Changes during the build), the sub-agent brief, the chunk brief and the diagnosis brief. Blocks the template marks "fill in only when" are deleted when they do not apply: a plan whose graph has no chunks carries no Chunks block, no runner table, no chunks-and-remote-agents block and no chunk brief, and reads as it always has. Every section is required. "N/A because …" is acceptable; an empty section is not.

### 1. The goal

State the goal in one or two plain sentences (what changes, and why), and list the **acceptance criteria**. Each criterion is an observable behaviour someone can check, not an intention. "Errors are handled" is an intention. "An expired token returns 401 and the session is cleared" can be checked. List the non-goals as well. If anything is unclear, ask before you plan, and record each answer in **Decisions** with who decided and when.

**If a design or spec exists, name its path as the source, and copy into the plan every value it fixes** (version floors, names, limits, exact wording), word for word. The lead can open the design. A sub-agent sees only its brief, so a value left behind in the design is a value the builder guesses.

**Then look for what the intent is silent on.** An agreed intent says what the software must do, not everything it will meet: empty input, a second run, a missing file, two requests at once. Silence about an input is not permission to break on it. Name the few such inputs or failures most likely to reach a user, and make each one an acceptance criterion or a stated non-goal, so the choice is made here and not by whichever builder gets there first. A choice here that the user did not make is a decision like any other: it gets a row in **Decisions**, marked *assumed*.

### 2. Read first

Read the code, docs and patterns this work touches. For each thing you will change, find what uses it and what it depends on. If you can't establish that, ask; don't guess. Record the **base**: the branch and commit the plan was written against. Name the **work branch** the lead commits to: a branch of its own, never the base branch itself. If part 1's source design doc is not already on the base, commit it as the work branch's first commit, before the plan file's first commit, so the lead finds it and rule 2's clean-tree check accepts it. In the plan, list:

- files the builder must read first, as `path:lines`, with why
- docs, with the exact section and why
- existing code to copy, as `path:line` (the closest existing example of the same kind of change)
- the commands that set up, build, test and run the full check, **copied from a run you just made**, not recalled. A command that can't run until the code exists (the new CLI verb, the new page) is marked *expected, not yet runnable*.
- project rules the builder must obey, quoted. A sub-agent never reads the project's instruction files unless its brief tells it to.
- the absolute path of this plugin's root (two levels above this skill's base directory), so the plan can name the files of this skill the lead's side needs: the debugging guide (part 5) and the verify skill (part 6)
- environment gotchas: services to start, env vars, ports, slow or flaky steps, and **known noise in version-control status** (tracked build output, files a tool rewrites), so that "the tree is clean" means something

### 3. Tasks

**Split the work by ownership, not by layer.** Each task owns its files, or, under separate working copies (part 5), named regions of a shared file. No two tasks in the same checkpoint own the same file or region. For each task write: what to change, the exhaustive list of what it owns, the existing code to copy (`path:line`), known pitfalls, **the command that proves it works**, and its **machine needs**: whether it is heavy on CPU or disk, needs a port or a service, or needs data of its own. Mark which tasks can run in parallel. When a task has to wait, say what it waits for and why. Cut the tasks so that as many run in parallel as ownership allows. These facts (what each task owns, needs and waits for) are what the execution graph is designed from; you do not group tasks into chunks or choose who runs them here.

**A task says what the builder cannot decide alone, and no more.** That is the files, the names and signatures, the values the intent fixes, and the test that proves it. The builder writes good code once it knows those, so a function body that the signature and the test already determine does not belong in the plan: a plan longer than the code it describes has written the code. The opposite failure is a line that decides nothing ("handle edge cases", "add validation", "write tests for this"). One test catches both: could the builder write exactly one reasonable thing from this?

**Where one task uses what another makes, the plan fixes the contract**: the exact names, signatures and types, written into both tasks. Parallel sub-agents never see each other's work, so the plan is the only place they can agree. A function with one name in the task that makes it and another in the task that calls it is a bug the plan wrote.

**Files that every task wants to touch are the usual cause of collisions:** dependency manifests and lockfiles, generated code, central registries (routers, barrel and index files, DI wiring, enum lists), migration or schema sequences, shared config, snapshot files. Give each of these to exactly one task. If several tasks need it, add a serial **integration task** at the end of the checkpoint that makes those edits and regenerates whatever is generated, once. If the execution graph later puts those tasks in more than one chunk, the integration task cannot stay beside them: it becomes the last step of the one chunk that holds them all, or the next checkpoint's work. Under separate working copies there's usually a better shape: lay the shared wiring down first as a serial **wiring task** (registry entries, stubs, imports), so each parallel task only fills in its own region.

**Detail that reading can't verify names the check that proves it.** Some tasks must pin code-level detail: workflow steps, config, an exact command sequence. Depth is fine, but whether such detail is right can't be settled by reading it, and each review round finds more gaps in it. So the task names the check that proves that detail before the build relies on it, such as a linter, a dry run or a scratch pull request, and the checkpoint runs it.

Size every task to fit comfortably in a sub-agent's context: a handful of files and one clear bar. If a task's description runs past about a screen, split it.

### 4. Checkpoints

Group the tasks into checkpoints. Each checkpoint must deliver something that **works on its own**: the build is green, its check passes, and the work could stop there without leaving anything broken. Name the check that proves it. Build one checkpoint at a time: run its check, commit, write the result and the evidence into the plan, and only then start the next.

Put risk first. If one checkpoint's failure would invalidate the rest of the plan (an unproven API, a performance assumption, a migration on real data shapes), it goes earliest.

If the change is a single step, skip checkpoints. (If that is the case, also re-read *When not to use*.)

**What you write here, and what comes later.** Before the review, part 4 lists the checkpoints (the points where the work must stand on its own), each one's tasks and check, and the risk order. How each checkpoint's tasks are split into chunks, and what runs them, is the execution graph: it is designed after the review and written in from the owner's pick (part 7). The Status line says `Graph: pending` until then. Until then, too, part 5 holds the numbered rules and none of what the graph decides: its Isolation model line says "pending: written from the execution graph", and it has no rule lines, no Runners table and no chunks-and-remote-agents block. The reviewer is told not to report their absence.

### 5. How it runs

The plan carries its own run protocol, written to the lead. Part 5 of the template has the full text. Adapt the specifics, such as commit conventions and stop conditions this project requires, and keep every rule. In short:

- The lead **writes no code**, except the temporary break-it edit in part 6. At the start of each checkpoint, every task that can run in parallel goes to its own sub-agent, all at once. Where the picked graph has chunks, every chunk of the checkpoint goes to its own worker, all at once.
- Each brief names the task or the chunk, **what it owns and only that**, the bar to meet and the report format, and carries its isolation model's rule (below) word for word.
- **Only the lead** integrates the work, runs the checkpoint's check, commits to the plan's work branch and pushes it as it goes, and writes the result into the plan.
- **Done** is the work branch pushed and a pull request opened against the base, with the final report in its body. The lead never merges it: the merge is the owner's, so nothing lands on the base that he has not seen.
- Anything that comes up that isn't in the plan goes **into the plan before anyone builds it**.
- Checkpoints run one at a time. At each checkpoint boundary, the lead first brings the Status line and Progress log up to date. Then it hands over to a fresh session if its context is past **half of usable**, **unless** all that remains is the final checkpoint and it is no bigger than the one just closed. In that case it finishes. Usable is 80% of the model's window. The lead measures its context from the harness's own record of token usage, if there is one: the latest turn's input plus both cache counts, against the window for the model the record names. Failing that, a compaction counts as past half. Failing both, it hands over after N checkpoints, a number the planner sets. The plan is built for these hand-overs, so a fresh lead loses nothing.
- Sub-agents measure themselves the same way. Past half of usable, a sub-agent stops at a safe point and reports `partial`, and the lead gives the remainder to a fresh sub-agent.
- **A check that fails for no plain reason gets a root-cause hunt before a fix, and the hunt is bounded.** The retry brief tells the task's sub-agent to find the root cause first, following the debugging guide, within its ownership and the isolation rule, which win over the guide. If that retry's check fails too, the lead dispatches one diagnosis sub-agent with the plan's diagnosis brief: it owns nothing and changes no tracked file, and under one shared working tree nothing else is dispatched while it runs. Its proposed fix goes to the task that owns the files it names, as that task's last retry. If the diagnosis proposes no fix or asks a question, or the check still fails after that last retry, the lead stops and asks, with the diagnosis report. One diagnosis per failing check. A failing checkpoint check that no single task owns goes straight to the diagnosis. The guide is `superpowers/skills/systematic-debugging/SKILL.md` in this skill's folder, the systematic-debugging skill from obra/superpowers. The plan carries its absolute path in part 2, and the lead confirms that path exists before the first checkpoint.
- The plan is the lead's only source. Any rule from this skill that the lead must follow has to be written into the plan.

#### Isolation model

No two workers ever share a working copy *and* version control. The model follows from what a worker shares with the others. Each worker has exactly one, and its brief carries that model's rule word for word. A plan may mix them.

| Model | Workers share | In short |
|---|---|---|
| **Separate working copies** (git worktrees, or your version control's equivalent) | The machine | Each worker works only in its own copy and commits only to its own branch. Tasks that edit the same file change separate regions of it, and the shared wiring is laid down first, as a serial task. The lead merges, then reruns the checks on the merged result. |
| **One shared working tree** | Files and version control | Tasks own disjoint files. Workers run **no version-control commands at all**. "Don't commit" isn't enough: stash, checkout, reset and restore rewrite files other agents are editing. Only the lead commits. |
| **Separate machines** | Nothing but the remote | Each worker has its own clone on its own machine, commits to its own branch and pushes after every step. It pushes to no other branch, never force-pushes, opens no pull request and merges into no branch but its own. |

Among in-session sub-agents, use separate working copies when they are available. Separate machines is for work that needs a machine: a task that is heavy on CPU or disk, or needs its own port, service or data, which a worktree does not isolate. It costs a fresh clone and setup for each worker.

What separate machines changes for the lead, all of it written into the plan:

- **The base is pushed first.** A remote agent clones from the remote, so the lead pushes the work branch, with any wiring task already on it, before it starts one.
- **The lead reads and proves from the pushed branch**, never in place, and never by checking that branch out in its main checkout, where sub-agents may be working.
- **Reading and proving happen at different times.** The lead can read a pushed step's diff at once. It reruns the chunk's checks itself at the join, one chunk at a time, once every chunk has reported done and no worker of its own is still running anywhere: those checks were sent to another machine because they are heavy.
- **The lead works from commits, not branch names.** It reads, proves and merges the fetched head of a chunk's branch by its id, and deletes the remote branch only after confirming the pushed work branch holds all of it.

#### Runners

A **runner** is a kind of worker: an in-session sub-agent, a cloud child session, another service's remote agent. Nothing in this skill's rules names one. The plan records each runner it uses as a column of facts in part 5: its isolation model, how the lead starts it, how its report arrives, how the lead waits and how long silence may last, whether and how the lead can message it, read its conversation and stop it, whether it can dispatch workers of its own, what the lead does with it at the end, and what the lead does if it cannot be started. A new kind of worker is a new column, not a change to this skill. The template carries two filled examples.

Fill a runner's facts from what your own session can see: the tool or the command exists. Do not start a live remote agent to prove it; the lead confirms each runner can start before the first checkpoint that uses it.

**A remote agent** is a worker on separate machines. It must be able to do three things: start from a brief, push a branch, and signal that it has finished. Everything else is optional, and the plan says what the lead does with it and without it:

| Capability | Unlocks | Without it |
|---|---|---|
| **Message in** (lead to agent) | A retry or a mismatch goes to the same agent with its context intact. The lead answers its questions, passes on a scope change, or asks it to push now. | A rejected chunk goes to a replacement agent. A question means the agent pushes, reports `blocked` and stops. |
| **Message out** (agent to lead) | Step reports and questions arrive on their own. | The lead polls the branch and the agent's status. |
| **Read conversation** | Liveness, recovering a report that never arrived, and "what was tried" for a diagnosis. | The lead waits for a push or the silence limit. |
| **Stop** | Pulling back an agent that has gone off track. | The lead starts no replacement until the agent has ended, or asks the owner. |
| **Own workers** | The agent gives its chunk's parallel tasks to sub-agents of its own. | It builds its steps itself, in order. |

One rule sits over that table: **never trust blindly.** A message, a status and a transcript steer and inform, and each is only a claim. Nothing is accepted until it is pushed, the lead has read the diff, and the lead has rerun the checks itself.

**The owner agrees to a remote runner before one is started.** It costs money, and a third-party service is sent the brief. The agreement is the owner's pick of an execution graph (part 7), recorded in part 1's **Decisions**. It covers that runner only: a fallback to another remote runner needs its own row. It covers **two agents at most for a chunk on a remote runner**: one try, and one replacement if the first fails for any reason (rejected and unreachable, silent, ended early, out of context). After that the lead stops and asks.

#### Chunks

A **chunk** is an ordered run of **steps** in one checkpoint, owned by one worker. A step is one or more of the chunk's tasks, with a check, and the worker commits after each. Chunks of one checkpoint run side by side; the checkpoint closes at the **join**, where the lead proves each chunk, merges the chunk branches into the work branch and runs the checkpoint's check and the break-it checks. A task in no chunk is a chunk of one step, which is how a plan without chunks runs. A task that needs a checkpoint's merged chunks goes in the next checkpoint, never beside them.

- **Ownership.** A chunk owns what its tasks own. No two chunks in one checkpoint own the same file or region. Shared wiring is a serial task on the work branch, done before the chunks branch from it.
- **Where a checkpoint must fall.** Chunks run side by side for as long as neither needs the other's output. Where one does, either the plan fixes the contract and a wiring task lays it down first, or that point is a join. An assumption two chunks share that nobody has proved gets a small early checkpoint of its own.
- **The chunk's worker** may write code itself, and is encouraged to parallelise its own tasks: where the runner can dispatch workers, it gives tasks that do not need each other to sub-agents in working copies of their own, and verifies each as the lead would. "Writes no code" is the main lead's rule, not the chunk's.
- **Size.** A chunk fits comfortably in one agent's context. Running out of context uses up its one replacement, so a chunk that would need a successor to finish is too big.
- **More than one step needs commits.** Such a chunk runs under separate working copies or separate machines, never in one shared working tree.
- **What it costs.** The work branch is known good only as of the last join. Finished steps of an open checkpoint are on their chunk branches: resumable, not merged. Merges are later and bigger, so disjoint ownership and wiring-first carry more weight.
- **Clean-up.** Once a checkpoint's commit is pushed, the lead deletes the chunk branches it merged, after confirming each is fully merged: a remote chunk's branch on the remote, a sub-agent chunk's branch locally.

### 6. The proof

For each acceptance criterion, name **the test that proves it** and **a one-line change to the code (or other artifact under test) that should make that test fail**. If the file doesn't exist yet, describe the break by the code it changes ("in `parse_due`, return the input unparsed"), not by a line number. List the commands that check the whole build: lint, type check, tests, and any manual steps.

The protocol the plan must state:

- **Break-it check.** Once a test is written, make the one-line change, confirm the test fails *for the stated reason*, then undo the change with the exact reverse edit. **Never** undo it by resetting, checking out, or stashing files, because that destroys other work in progress in the same tree. The lead runs these at checkpoint close, once no sub-agent is running. A temporary break that is reverted before the commit is verification, not writing code. The lead confirms the revert by reading the diff: the break must not appear in it. An edit tool that refuses because the text is not unique has not failed: widen the context and make the same reverse edit. If the widened edit still refuses, or the file no longer holds the break as it was made, the lead stops and asks; it never resets.
- **Check the actual files, never the sub-agent's report.** A report is only a claim. Before each commit, read the diff, confirm it touches only the files the task owns, and rerun the proof command yourself. Anything that doesn't match goes back to its sub-agent or gets fixed; it is never accepted on trust.
- Run the checks. A failing one goes back as part 5 says, bounded as it says. Commit only when they all pass. A check that **could not run** is written down by name with the reason. It is never skipped silently and never described as passing.
- **Before calling it done, use it the way a user would**, through its real entry point (the CLI command, the page, the API call, the job trigger), and confirm that normal use around it still works. If the repo has verification assets that cover the change, run /spx:verify; if it cannot be invoked, read its SKILL.md under this plugin's `skills/` folder and follow it.

### 7. Review, then hand over

When the plan is written, give it to a **fresh sub-agent** to review, using [reviewer-brief.md](reviewer-brief.md). The reviewer reads the plan file itself, not your summary, because the agent that wrote the plan can't see its own wrong assumptions. It returns findings on four questions only: **does the plan serve the goal, is it complete, is it safe, and can it be built correctly the first time.**

**If you can't dispatch a sub-agent, don't review your own plan in its place.** Set "Review: owed" on the Status line, and paste the whole of reviewer-brief.md (the brief and its "After the review" rules) into the plan's last appendix. Rule 2 of the template's protocol then makes the review the lead's first act, before checkpoint 1.

**Write every finding and how it was resolved into the plan's Review section, never only into the chat.** Fix the plan. Every blocker and should-fix is either fixed or declined with a reason; a nit may be declined without one. If fixing a blocker or should-fix changed a task, a checkpoint or a proof, run the review again on the revised file with a new reviewer, up to two rounds. A should-fix still open after the second round goes to the user as a question; a blocker still open is handled by the next paragraph first.

**A second round that still finds a blocker means the plan is not converging.** Patching it and handing over sends the lead fixes no one has reviewed. Find what produced the blockers instead. If it is the plan's breadth, split it into plans that each work alone; a split changes scope, so agree it with the owner first. If it is detail that reading can't verify, give that detail a check that runs before the build relies on it (part 3). Once the change is made (for a split, only after the owner has agreed to it), record in part 7 which you did, set the Status line to `Review: round 3 owed`, and have one more new reviewer read the changed file. That review is the last one: it does not start a new count of two rounds. Anything still open after it goes to the user.

#### The execution graph, after the review

Once the review has converged, how the plan is split and run is designed as a step of its own, by a **fresh sub-agent**, using [execution-graph-brief.md](execution-graph-brief.md). You do not design it yourself, for the same reason you do not review your own plan.

1. **Dispatch the designer.** Give it the plan's path, never a summary, and the runners on offer: the ones your session can start, plus any the repo's house rules or the owner named. For each runner say its isolation model, whether it costs money, whether it sends the brief to an outside service, and whether it can dispatch workers of its own. The designer edits nothing.
2. **It returns one to three execution graphs.** Each one gives its checkpoints and joins, its chunks with their steps and tasks, the runner and isolation model of each chunk, a drawing of the graph as a timeline (time left to right, a lane for each worker, a node for each task, a bar for each join; a Mermaid flowchart when the timeline would be too wide), how it **leans** (`max parallel`, `least parallel`, or `balanced`: how much of the work runs side by side) with what that buys and gives up against the others, what it changes about how well the work gets checked, what it costs and risks, and what it needs that the plan lacks. When there is more than one they lean differently. One always starts no remote agent, when the plan can be built that way, so that spending nothing outside the session is always on offer; it is usually the `least parallel` one. It recommends one.
3. **The owner picks.** Show the graphs as returned, each with its drawing and its lean, then the designer's recommendation, and your own view if it differs. Then wait. A single graph is shown and confirmed too. Never write the graph in, and never hand over, before the pick.
4. **Record it.** The pick goes in part 1's **Decisions** as confirmed, in the owner's words, naming every runner the graph uses. That row is the owner's agreement to any remote runner in it.
5. **Write it in.** Write the picked graph into part 4 (its drawing, its lean, and the Chunks block if it has chunks) and into part 5: the isolation model and its rule lines, and, if part 4 has a Chunks block, the Runners table (with a column for every runner in use, the in-session sub-agent included), the chunks-and-remote-agents block and the template's chunk brief appendix, which the lead fills for each chunk when it dispatches. The rule lines keep their `<branch>`, `<commit>` and `<path>` placeholders; the lead fills them for each worker. Keep the *Under a maestro* bullet on remote agents only when the graph has a remote runner. Add to part 3 any task the graph needs, such as a wiring task; where its NEEDS asks for a checkpoint, add that to part 4 with a check of its own and move the task into it; and note the graphs not picked in their appendix. Delete what the graph does not use: the rule lines of isolation models no runner uses, the example runner columns that are not in use, and every "fill in only when" block that does not apply. Then set `Graph: picked` on the Status line.
6. **Safety check.** The graph was written after the review, so send the changed file to one **new** fresh reviewer. Send the reviewer brief whole, with one line added at its top: "Answer question 3 only. Under the other three, write 'not reviewed'." Record its findings in part 7 and fix them. One round; anything still open goes to the owner. Never hand over before it is back.

**If you can't dispatch a sub-agent,** set `Graph: owed` and leave part 4 without a split. The lead reads only the plan, so keep in it, unfilled and as the template has them, everything the pick may need: part 4's execution graph and Chunks blocks, all three isolation rule lines, the Runners table, the chunks-and-remote-agents block, the remote-agents bullet under *Under a maestro* when there is a parent, and the chunk brief appendix. Paste execution-graph-brief.md, with the runners on offer filled in, into the plan's appendix for it. Rule 2 of the template then has the lead run the designer, ask for the pick, fill those blocks and delete the ones the pick does not use, before checkpoint 1.

**Assumed decisions.** Mark every decision you made without the user as *assumed* in part 1. List the assumptions in your hand-over message and get them confirmed or corrected before the user clears the context. An assumption the lead builds on is a decision nobody made.

Save the plan as one file. End by telling the user to clear the context and run it in a fresh session, and give them the exact prompt:

> Read `<plan path>` in full, then run it as the lead, following its part 5.

Under a maestro, this last step is different: see *Under a maestro*, below.

## Under a maestro

When the plan has a parent session (a `maestro` running this item as one of its children), the planner and the lead are separate child sessions, and the parent stands in for the user. Part 5 of the plan says so when it applies, using the block in the template. Without a parent session none of this applies and the skill behaves as written above.

- **Who writes, who runs.** A planner child writes the plan and has it reviewed. A fresh lead child runs it. The planner does not become the lead. The parent starts the lead only after it has relayed the plan's *assumed* decisions to the owner and they are confirmed, so the hand-over message lists them and marks the review as recorded. Under a parent, the work branch is the branch the parent's brief gave, which is also where the plan file is committed. Confirmed means confirmed by the owner: an answer the parent gave as its own call is recorded as *assumed*, with the parent named, and is relayed before the lead starts.
- **The execution graph goes to the parent.** The planner sends the designer's graphs to the parent as one `QUESTION`, each with its drawing and its lean, and waits for the pick. A pick that starts remote agents must be the owner's, relayed in the owner's words: a lead's remote agents are the parent's grandchildren: they count against its spend ceiling, but it cannot see what they spend.
- **The planner's closing message goes to the parent.** Part 7's "tell the user to clear the context and run it in a fresh session" does not apply. The planner sends the parent a `DONE` that lists the assumed decisions and says where the plan's review is recorded, then stops; the parent relays the assumptions and starts the lead.
- **"Stop and ask the user" means one message to the parent.** Every place this skill or the plan says to stop and ask the user (an assumed decision, a scope conflict, a check still failing after its diagnosis, an irreversible step) becomes one message to the parent, one question at a time, sent as `QUESTION`. The lead waits for the answer, then continues. A question from a sub-agent reaches the owner only through the lead and then the parent.
- **Hand-over goes through the parent.** At the context limit, at a checkpoint boundary, the lead first brings the Status line and Progress log up to date. It then sends `BLOCKED` with `needs: hand-over` and `head:` (the full pushed head), states that everything is committed and pushed, and stops. It never starts its own successor: the parent starts the next lead on the same plan and branch, once it has confirmed that head on the remote. If the parent replies that the head is not there, the lead pushes and sends the hand-over again.
- **The final report is a `DONE` message.** It carries `pr:` and `head:`, the pull request and its head commit. The full report (what shipped, the evidence, anything that could not be verified, by name) goes in the PR body, not in the message.
- **How a message is sent.** Every message to the parent is sent as a message (in a Claude Code cloud session, `send_message` to the session id `@parent`; as a sub-agent, the hand-back). A final chat reply never reaches the parent.
- **Message shape.** Each message starts with its word, `DONE`, `QUESTION` or `BLOCKED`, followed by lines `pr:`, `head:`, `check:`, `needs:`, `link:` and `question:` as they apply; `question:` holds the question, the options and the recommendation, and goes only with `QUESTION`. A hand-over request is `BLOCKED` with `needs: hand-over` and `head:`, and states that everything is committed and pushed.

The lead still proves each checkpoint itself, as in part 6. The parent runs its own merge gate on the PR afterwards: two layers, both kept.

## Watched by another session

Sometimes the lead is started and watched by another session that is not a maestro, such as the session that wrote the plan, which keeps the owner informed. The owner follows that session, not the lead's. The lead then sends that session one short message (in a Claude Code cloud session, `send_message` to its session id) for each of these:

- `QUESTION`: every stop-and-ask, word for word, with its options and the lead's recommendation, sent before the lead asks in its own session (for example, before it opens a question card). The lead still waits for the answer as part 5 says.
- `CHECKPOINT`: each checkpoint closed, with its commit and its check result.
- `PR`: each pull request opened or closed.
- `BLOCKED`: anything that stops it, such as a check still failing after its diagnosis, a hand-over, or a refused push or branch.
- `DONE`: the final report, with the PR link.

Each message starts with its word, as the maestro's messages do. An answer counts only if it is the owner's: given in the lead's own session, or relayed with the owner's words quoted. The watcher's own view is not an answer; the lead keeps waiting and says so in one more `QUESTION` message that repeats the question. Nothing else changes: the plan's rules and stop points stay as written. Part 5 records the watcher with the block in the template, which spells out every message, because the plan is the lead's only source.

## Quick reference

| Part | The plan must contain | The test |
|---|---|---|
| 1 Goal | The goal in plain words, checkable acceptance criteria, non-goals, decisions | Could a stranger tell "done" from "not done"? |
| 2 Read first | `path:lines` with reasons, doc sections, code to copy, verified commands, quoted rules | Could someone new build from the file alone? |
| 3 Tasks | Owned files or regions, change, code to copy, pitfalls, proof command, machine needs, parallel or wait reason; a check for any detail reading can't verify | Do any two parallel tasks own the same thing? |
| 4 Checkpoints | Groups that work on their own, each with a named check, riskiest first; after the pick, the execution graph and its chunks | Could the work stop after any checkpoint? Do any two chunks own the same thing? |
| 5 How it runs | The lead protocol from the template, adapted; each runner and its isolation model | Does the lead ever write code or trust a report? Do workers ever share a working copy and version control? Did the owner agree to every remote runner? |
| 6 Proof | Criterion → test → one-line break; full-build commands; real-entry-point check | Has every test been seen to fail? |
| 7 Review | Fresh-reviewer findings and their resolutions, in the file; the execution graph the owner picked | Does any finding live only in the chat? Did the owner pick the graph? |

## Common mistakes

| Mistake | What happens | Fix |
|---|---|---|
| "As discussed above" or "the approach we agreed" in the plan | The fresh session has no idea what that means | Write out what was agreed |
| Tasks split by layer (backend, frontend, tests) | Parallel sub-agents edit the same files and overwrite each other | Split by ownership; lay the wiring down first, or add an integration task |
| A shared-tree brief that says only "don't commit" | A sub-agent's stash or checkout rewrites other agents' files | Copy the isolation model's rule into every brief word for word |
| A remote agent's "all checks pass" is merged | The lead never saw the checks run; a wrong chunk lands on the work branch | Read the pushed diff, then rerun the chunk's checks yourself at the join |
| The planner picks the runners itself | The owner pays for remote agents nobody offered a cheaper path to | The designer proposes, the owner picks, and the pick is a Decisions row |
| Proof is "tests pass" | Tests that can't fail pass too | One test per criterion, each seen to fail |
| Commands recalled, not run | The builder's first step fails | Run each command while planning and copy it exactly |
| The lead makes "just one small fix" itself | Its context fills up with code and it loses track of the coordination | Even a one-line fix goes to a sub-agent |
| A sub-agent's "done, all tests pass" is accepted | Unverified or out-of-scope edits get committed | Read the diff, check file ownership, rerun the proof |
| Undoing a break-it change with a reset or checkout | Another task's uncommitted work is wiped | Undo with the exact reverse edit |
| Review findings left in the chat | They disappear when the context is cleared | Every finding goes in part 7 |
| Building a task board, shared database or sandbox fleet | Infrastructure nobody needed yet | The plan file is the board. Scale up only when you hit a real limit |

## Adapting it

- **Your stack.** Nothing in this skill names a language, framework or VCS. "Commit" means your version control's durable checkpoint. "Test" means whatever executable check proves the behaviour: a unit test, a contract check, a `curl` with an expected response, a linter rule, a plan or dry-run diff for infrastructure.
- **Your project rules.** If the project defines "the full check" (one CI-equivalent command, say), the plan uses it as the final gate in part 6, and part 5's stop conditions add whatever the project says needs a human: production config, shared environments, migrations, spending money.
- **Coordinating sessions.** A coordinating session (one tracking several projects or work streams) can use this skill to turn each agreed piece of work into a plan, then start one fresh lead session per plan. Each plan stays self-contained, so leads never need the coordinator's context.
