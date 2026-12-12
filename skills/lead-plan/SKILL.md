---
name: lead-plan
description: You MUST use this before any creative work - creating features, building components, adding functionality, modifying behavior, or planning anything new - to agree what to build first (it brainstorms the design with the user, then pauses to ask whether to keep going). Also use when the intent for a multi-step change has been agreed and the build is too big to do safely in the current conversation; when the work should be handed to a fresh session that coordinates sub-agents; or when asked to "brainstorm this", "write the plan", "plan this for a fresh session", "make this runnable", or "hand this off". Use this rather than a general brainstorming or plan-writing skill. Use before any implementation code is written.
---

# Lead plan

**House rules.** If the repo has `spxmode/spxmode.toml`, read it, and read `spxmode/lead-plan.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

**Two phases.** This skill first brainstorms what to build, then plans the build for a fresh session. The brainstorm phase is light: it starts whenever the description fits, with no clear ask and no question about starting. The plan phase is costly, and the start check below guards it alone: in the check, "this skill" means the plan phase, and arriving because the description fit a piece of creative work starts the brainstorm phase, not the check. A "keep going" at the pause after the brainstorm, when the pause said keeping going means writing the lead plan, is a clear ask for the plan phase.

**Start check.** Start this skill only on a clear ask, because it is costly or it changes things. A clear ask is one of: the user asks for it by name, as `/spx:lead-plan` or in plain words; a parent session's brief names it; another spx skill runs it as one of its steps. A plain-words ask is as good as the slash command: never tell the user to type the command instead. If you are here for any other reason (the description seemed to fit, or the ask could mean something smaller), ask the operator once whether this skill is what they want, name the cheaper option if there is one, and wait for the answer. The operator is the user, or the parent session when there is one.

**Usual asks.** For the plan phase: "write the plan", "lead-plan this", "plan this for a fresh session", "make this runnable", "hand this off", a maestro's planner brief, or "keep going" at a pause that said keeping going means writing the lead plan. A by-name ask always starts. In doubt: an ask that does not name this skill, such as "plan this", when the intent is agreed and the work may be small enough to finish in this conversation. For those, ask, and offer to build it here. When the intent is not agreed yet, run the brainstorm phase instead: its pause asks the question.

**Unproven:** this skill has been pressure-tested by ablation but not yet run on real work in this form.

**Hard rules:** when a brainstorm produces a design doc, nothing is built before the user approves it, and the pause that follows is never skipped unless the approval itself chose the route (a spike the user agreed to is built before any doc and stays throwaway; a user who opts out of the questions ends the brainstorm with no doc and no pause); the lead writes no product code; the lead never merges its pull request into the base; a stop-and-ask point in the plan is never skipped.

## Overview

This skill turns an idea into agreed intent, and agreed intent into **one plan file**. The brainstorm phase settles what to build with the user and writes it down as a design doc. The plan phase turns that intent into the plan file. A fresh session then runs that file as the **lead**. The lead writes no code: it gives each task to its own sub-agent, checks the actual files, runs the checks, commits, and records progress in the plan. Any later session can resume from the file.

```
Brainstorm ──► pause: keep going? ──► Plan ──► clear context ──► Run (fresh session = lead) ──► Verify
└──── this skill, same session ────────────┘
                     └─► stop here, or build it here when it is small
```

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

Fill in [plan-template.md](plan-template.md). Besides the seven parts it carries a Status line, two living sections the lead keeps up to date (Progress log, Changes during the build), the sub-agent brief and the diagnosis brief. Every section is required. "N/A because …" is acceptable; an empty section is not.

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

**Split the work by ownership, not by layer.** Each task owns its files, or, under separate working copies (part 5), named regions of a shared file. No two tasks in the same checkpoint own the same file or region. For each task write: what to change, the exhaustive list of what it owns, the existing code to copy (`path:line`), known pitfalls, and **the command that proves it works**. Mark which tasks can run in parallel. When a task has to wait, say what it waits for and why. Cut the tasks so that as many run in parallel as ownership allows.

**A task says what the builder cannot decide alone, and no more.** That is the files, the names and signatures, the values the intent fixes, and the test that proves it. The builder writes good code once it knows those, so a function body that the signature and the test already determine does not belong in the plan: a plan longer than the code it describes has written the code. The opposite failure is a line that decides nothing ("handle edge cases", "add validation", "write tests for this"). One test catches both: could the builder write exactly one reasonable thing from this?

**Where one task uses what another makes, the plan fixes the contract**: the exact names, signatures and types, written into both tasks. Parallel sub-agents never see each other's work, so the plan is the only place they can agree. A function with one name in the task that makes it and another in the task that calls it is a bug the plan wrote.

**Files that every task wants to touch are the usual cause of collisions:** dependency manifests and lockfiles, generated code, central registries (routers, barrel and index files, DI wiring, enum lists), migration or schema sequences, shared config, snapshot files. Give each of these to exactly one task. If several tasks need it, add a serial **integration task** at the end of the checkpoint that makes those edits and regenerates whatever is generated, once. Under separate working copies there's usually a better shape: lay the shared wiring down first as a serial **wiring task** (registry entries, stubs, imports), so each parallel task only fills in its own region.

**Detail that reading can't verify names the check that proves it.** Some tasks must pin code-level detail: workflow steps, config, an exact command sequence. Depth is fine, but whether such detail is right can't be settled by reading it, and each review round finds more gaps in it. So the task names the check that proves that detail before the build relies on it, such as a linter, a dry run or a scratch pull request, and the checkpoint runs it.

Size every task to fit comfortably in a sub-agent's context: a handful of files and one clear bar. If a task's description runs past about a screen, split it.

### 4. Checkpoints

Group the tasks into checkpoints. Each checkpoint must deliver something that **works on its own**: the build is green, its check passes, and the work could stop there without leaving anything broken. Name the check that proves it. Build one checkpoint at a time: run its check, commit, write the result and the evidence into the plan, and only then start the next.

Put risk first. If one checkpoint's failure would invalidate the rest of the plan (an unproven API, a performance assumption, a migration on real data shapes), it goes earliest.

If the change is a single step, skip checkpoints. (If that is the case, also re-read *When not to use*.)

### 5. How it runs

The plan carries its own run protocol, written to the lead. Part 5 of the template has the full text. Adapt the specifics, such as commit conventions and stop conditions this project requires, and keep every rule. In short:

- The lead **writes no code**, except the temporary break-it edit in part 6. At the start of each checkpoint, every task that can run in parallel goes to its own sub-agent, all at once.
- Each brief names the task, **what it owns and only that**, the bar to meet and the report format, and carries the isolation model's rule (below) word for word.
- **Only the lead** integrates the work, runs the checkpoint's check, commits to the plan's work branch and pushes it as it goes, and writes the result into the plan.
- **Done** is the work branch pushed and a pull request opened against the base, with the final report in its body. The lead never merges it: the merge is the owner's, so nothing lands on the base that he has not seen.
- Anything that comes up that isn't in the plan goes **into the plan before anyone builds it**.
- Checkpoints run one at a time. At each checkpoint boundary, the lead first brings the Status line and Progress log up to date. Then it hands over to a fresh session if its context is past **half of usable**, **unless** all that remains is the final checkpoint and it is no bigger than the one just closed. In that case it finishes. Usable is 80% of the model's window. The lead measures its context from the harness's own record of token usage, if there is one: the latest turn's input plus both cache counts, against the window for the model the record names. Failing that, a compaction counts as past half. Failing both, it hands over after N checkpoints, a number the planner sets. The plan is built for these hand-overs, so a fresh lead loses nothing.
- Sub-agents measure themselves the same way. Past half of usable, a sub-agent stops at a safe point and reports `partial`, and the lead gives the remainder to a fresh sub-agent.
- **A check that fails for no plain reason gets a root-cause hunt before a fix, and the hunt is bounded.** The retry brief tells the task's sub-agent to find the root cause first, following the debugging guide, within its ownership and the isolation rule, which win over the guide. If that retry's check fails too, the lead dispatches one diagnosis sub-agent with the plan's diagnosis brief: it owns nothing and changes no tracked file, and under one shared working tree nothing else is dispatched while it runs. Its proposed fix goes to the task that owns the files it names, as that task's last retry. If the diagnosis proposes no fix or asks a question, or the check still fails after that last retry, the lead stops and asks, with the diagnosis report. One diagnosis per failing check. A failing checkpoint check that no single task owns goes straight to the diagnosis. The guide is `superpowers/skills/systematic-debugging/SKILL.md` in this skill's folder, the systematic-debugging skill from obra/superpowers. The plan carries its absolute path in part 2, and the lead confirms that path exists before the first checkpoint.
- The plan is the lead's only source. Any rule from this skill that the lead must follow has to be written into the plan.

#### Isolation model

Parallel sub-agents never share a working copy *and* version control. Choose one model, write it into part 5, and copy that model's rule word for word into every sub-agent's brief.

- **Separate working copies** (git worktrees, or your version control's equivalent). Use this when it's available. Each sub-agent works only in its own copy and commits only to its own branch. Tasks that edit the same file change separate regions of it, and the shared wiring is laid down first, as a serial task. The lead merges, then reruns the checks on the merged result.
- **One shared working tree.** Tasks own disjoint files. Sub-agents run **no version-control commands at all**. "Don't commit" isn't enough: stash, checkout, reset and restore rewrite files other agents are editing. Only the lead commits.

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

**Assumed decisions.** Mark every decision you made without the user as *assumed* in part 1. List the assumptions in your hand-over message and get them confirmed or corrected before the user clears the context. An assumption the lead builds on is a decision nobody made.

Save the plan as one file. End by telling the user to clear the context and run it in a fresh session, and give them the exact prompt:

> Read `<plan path>` in full, then run it as the lead, following its part 5.

Under a maestro, this last step is different: see *Under a maestro*, below.

## Under a maestro

When the plan has a parent session (a `maestro` running this item as one of its children), the planner and the lead are separate child sessions, and the parent stands in for the user. Part 5 of the plan says so when it applies, using the block in the template. Without a parent session none of this applies and the skill behaves as written above.

- **Who writes, who runs.** A planner child writes the plan and has it reviewed. A fresh lead child runs it. The planner does not become the lead. The parent starts the lead only after it has relayed the plan's *assumed* decisions to the owner and they are confirmed, so the hand-over message lists them and marks the review as recorded. Under a parent, the work branch is the branch the parent's brief gave, which is also where the plan file is committed. Confirmed means confirmed by the owner: an answer the parent gave as its own call is recorded as *assumed*, with the parent named, and is relayed before the lead starts.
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
| 3 Tasks | Owned files or regions, change, code to copy, pitfalls, proof command, parallel or wait reason; a check for any detail reading can't verify | Do any two parallel tasks own the same thing? |
| 4 Checkpoints | Groups that work on their own, each with a named check, riskiest first | Could the work stop after any checkpoint? |
| 5 How it runs | The lead protocol from the template, adapted; the isolation model | Does the lead ever write code or trust a report? Do sub-agents ever share a working copy and version control? |
| 6 Proof | Criterion → test → one-line break; full-build commands; real-entry-point check | Has every test been seen to fail? |
| 7 Review | Fresh-reviewer findings and their resolutions, in the file | Does any finding live only in the chat? |

## Common mistakes

| Mistake | What happens | Fix |
|---|---|---|
| "As discussed above" or "the approach we agreed" in the plan | The fresh session has no idea what that means | Write out what was agreed |
| Tasks split by layer (backend, frontend, tests) | Parallel sub-agents edit the same files and overwrite each other | Split by ownership; lay the wiring down first, or add an integration task |
| A shared-tree brief that says only "don't commit" | A sub-agent's stash or checkout rewrites other agents' files | Copy the isolation model's rule into every brief word for word |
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
