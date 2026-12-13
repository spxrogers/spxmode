# lead-plan fans out across runners: chunks, remote agents and a third isolation model (2026-12-13)

Approved by the owner (spxrogers), 2026-12-13.

## Intent

A lead can today hand a task only to an in-session sub-agent. The owner wants a plan to fan work out across **different ways of running an agent**: in-session sub-agents, Claude Code cloud child sessions, and other remote agent services (a Cursor agent, and whatever comes next), mixed in one plan.

Why, in the owner's words and order:

1. A task that is heavy on the machine should get a machine. Worktrees isolate files, not ports, services, CPU or disk.
2. A task on its own machine gets its own verification data by default: no contention on a database.
3. A plan should parallelise in **chunks**. One child runs tasks 1 to 4 in order, with its own worktrees and sub-agents, while another runs tasks 5 and 6. The main lead merges them when they are done.

The skill must not name a vendor, in the same way that it names no language and no version control.

## Goals

- G1. A plan can give a run of tasks (a chunk) to one worker, and run several chunks at once.
- G2. A chunk can run on a remote agent: a worker with its own machine and its own clone.
- G3. Which kind of worker runs a chunk is a fact the plan records (a **runner**), not something the skill's rules name. Adding a new kind means filling in a row, with no change to the skill.
- G4. A plan can mix runners.
- G5. A remote agent the lead can message, or whose conversation it can read, is used that way. The skill says what each such capability unlocks and what the lead does without it.
- G6. The cloud child session is spelled out as the worked example of a remote runner.
- G8. How the work is split and run is designed as a step of its own, after the plan's tasks are reviewed: a fresh sub-agent proposes one to three execution graphs and recommends one, and the owner picks.
- G7. A plan written before this change still runs unchanged, and a new plan that uses only sub-agents reads as it does today.

## Non-goals

- No worked example or scenario for any third-party agent service. The contract covers them; nobody has run one here.
- No change to the maestro skill beyond one sentence that points at this (see *Under a maestro*).
- No new setting in `plugins/spx/skills/configure/settings.md`. A repo that wants a house default says so in `spxmode/lead-plan.md`, as it can today.
- No task board, queue or shared database. The plan file stays the only state.
- Checkpoints do not run in parallel with each other. Chunks do.

## Anti-goals

These would make the change a failure even if it worked:

- The lead accepts a remote agent's message or transcript as proof. Only a pushed commit that the lead has read and re-proved is accepted.
- A plan that uses only sub-agents becomes longer or harder to write.
- A vendor's name or tool appears in a rule. Vendor specifics belong in a runner row or in an example marked as one.
- Remote agents are started, at a cost in money, without the owner having agreed to it.

## Constraints

- The plan file is the lead's only source, so every new rule the lead needs is in `plan-template.md`, not only in `SKILL.md`.
- Scenarios S09, S25 and S36 carry their own plan text and must still pass. S36 cuts the template's diagnosis brief out by its `## Appendix:` headings and by a line starting `<separate working copies only`; both markers stay.
- The template's existing appendix headings keep their names.
- Hard rules are unchanged: the lead writes no product code, never merges its pull request, never skips a stop-and-ask.

## Approaches

**A. One task per child session.** A third isolation model and nothing else. Smallest change. It gives the machine isolation but not chunks: every task pays for a fresh clone, and nothing runs in sequence inside a child.

**B. Chunks inside a checkpoint, on any runner (chosen).** A checkpoint becomes the join where chunk branches merge. A chunk is an ordered run of steps owned by one worker. Isolation is defined by what a worker shares, and the kind of worker is a recorded runner. A's case is B with one-task chunks, so there is one new idea, not two.

**C. One plan per chunk, under a coordinator.** The skill already says to split independent subsystems into separate plans, and the maestro runs them. It needs almost no new rules, but every chunk must then ship alone with its own pull request and review. That is too heavy for tasks 1 to 4 and 5 to 6 of one feature.

The owner picked B, and then widened it from "child sessions" to "any execution modality", which is where the runner comes from.

## The design

### The flow

```
Brainstorm ─► design doc ─► builder check ─► approved
   ─► Plan (goal, read first, tasks, proof) ─► review ─► iterate
   ─► Execution graph designer ─► 1 to 3 graphs, one recommended
   ─► owner picks ─► planner writes the pick into parts 4 and 5 ─► safety check
   ─► hand over ─► build
```

The planner decides **what** is built and what each task owns. The designer proposes **how it is split and run**. The owner chooses.

### The execution graph designer

A new step in the plan phase, after part 7's review has converged and before the hand-over.

- **What the planner writes first.** Parts 1, 2, 3 and 6 as today. Each task in part 3 also states what it needs from other tasks (already there, as its contract and its wait reason) and its **machine needs**: heavy on CPU or disk, needs a port or a service, needs its own data. Part 4 lists the points that must work on their own and the risk order, without assigning chunks or runners. Part 5 holds the protocol with its isolation and runner blocks not yet filled. The review in part 7 reads this.
- **Who designs.** A fresh sub-agent, given a new brief, `plugins/spx/skills/lead-plan/execution-graph-brief.md`. It gets the plan's path, never a summary, and the list of runners on offer: the ones the planner's session can start, plus any the repo's `spxmode/lead-plan.md` or the owner named. It edits nothing.
- **What it returns.** One to three execution graphs. Each gives:
  - the checkpoints and their joins;
  - the chunks in each checkpoint, their steps, and the tasks in each step;
  - the runner and isolation model for each chunk;
  - **a picture of the graph**, drawn as a timeline: time runs left to right, each worker is a lane named with its chunk and runner, each task is a node on its lane, nodes in order on a lane run in order, and a bar marks each join. When the timeline would be wider than about 100 columns the designer draws a Mermaid flowchart instead, never a plainer list (owner, 2026-12-13);
  - **how it leans**, as a label the owner can choose by. The label says how much of the work runs side by side: `max parallel` (everything that safely can; the shortest time to done, for the most workers, merges, repeated checks and stubbed interfaces), `least parallel` (the fewest workers at once, so the least to coordinate at a join; the simplest graph that works), or `balanced` (some parallel work given up, but not all, to cut merge coordination, checks run again at joins and interfaces stubbed ahead of time). The label comes with one line on what that lean buys and gives up here, set against the other graphs: relative time to done, relative cost, and the merges, repeated checks and stubs it adds or saves. The labels were first `cheapest`, `fastest and strongest` and `balanced`; the owner renamed them (2026-12-13): parallelism is the thing a graph actually varies, cost and time follow from it, and the lead reads every diff and reruns every check in every graph, so no lean buys a better-checked result by itself;
  - **what it changes about quality**, on a line of its own: a fuller check a chunk can run on its own machine, smaller diffs to read, an earlier join, a bigger merge, or "the same as the others";
  - what it costs and risks: how many agents it starts, which of them cost money or send the brief outside, the widest point of parallel work, and where the big merges fall;
  - what it needs that the plan does not yet have, such as a wiring task.

  When it returns more than one graph, they lean differently: the owner is choosing how much of the work runs side by side, so two graphs with the same lean are one graph too many. The recommendation names its lean.

  One graph always starts no remote agent, when the plan can be built that way, so the owner can always choose to spend nothing outside the session; it is usually the `least parallel` one. It recommends one graph and says why. When only one graph is sensible, as for a small plan, it returns one and says so.
- **The owner picks.** The planner shows the graphs as returned, with the designer's recommendation and its own view if it differs, and waits. A single graph is still shown and confirmed. The pick is recorded in part 1's **Decisions** as confirmed, in the owner's words. That row is the owner's agreement to any remote runner in the graph (see *Money and outside services*).
- **Writing it in.** The planner writes the picked graph into part 4 and part 5 (the runner table, the isolation rules, the chunk briefs), and adds to part 3 any task the graph needs. The graphs not picked go in an appendix, in a line or two each, so a later reader sees what was turned down.
- **Safety check.** The picked graph was written after the review, so one new fresh reviewer reads the changed file on reviewer-brief question 3 only (is it safe). Its findings go in part 7 like any others. One round; what is still open goes to the owner.
- **When the planner cannot dispatch a sub-agent.** As with an owed review: the Status line says `Graph: owed`, the designer brief goes in an appendix, and the lead's first act, after any owed review, is to run the designer and stop and ask the human for the pick.
- **Under a maestro.** The planner child sends the graphs to the parent as one `QUESTION`. A pick that starts remote agents must be the owner's, relayed in the owner's words, by the existing rule on a parent's own calls.

### Words

| Word | Meaning |
|---|---|
| **Worker** | Anything the lead dispatches work to. |
| **Sub-agent** | A worker inside the lead's own session. Unchanged. |
| **Remote agent** | A worker with its own machine and its own clone of the repository. |
| **Runner** | A kind of worker, recorded in the plan as a row of facts. |
| **Chunk** | An ordered run of steps in one checkpoint, owned by one worker. |
| **Step** | One or more of a chunk's tasks, with a check. The worker commits after each step. |
| **Join** | Closing a checkpoint: the chunk branches merge into the work branch and the checkpoint's check runs. |

A task that the plan puts in no chunk is a chunk of one step. That is today's behaviour, and it is how G7 holds.

### A plan that uses only sub-agents

It carries no runner table and no chunk columns, and its part 5 names one isolation model, exactly as today. The runner table, the chunk columns, the chunk brief and the rule text about remote chunks are blocks the planner deletes when unused, in the way the template's *Under a maestro* block already is. Absence means: every task is its own chunk, on an in-session sub-agent, under the one model the plan names. The reviewer's new questions apply only to a plan that has a runner table. The plans inside S09, S25 and S36 are the current form, not a legacy one.

### Isolation: three models, defined by what is shared

The invariant is unchanged: no two workers share a working copy *and* version control. The model follows from what a worker shares with the others, and each worker has exactly one.

| Model | Workers share | Rule each brief carries, word for word |
|---|---|---|
| One shared working tree | Files and version control | As today. |
| Separate working copies | The machine | As today. |
| **Separate machines** (new) | Nothing but the remote | "Work only in your own clone, on your branch `<branch>`, which starts at `<commit>`. Change only the files and regions you own. Commit and push to that branch after every step. Push to no other branch, never force-push, open no pull request and merge into no branch but your own." |

"Choose one model for the plan" becomes "each runner has one model". A plan may mix them.

What separate machines changes for the lead:

- **The base must be pushed first.** A remote agent clones from the remote, so the lead pushes the work branch, with any wiring task already on it, before it starts a remote chunk. The chunk's base is that named, pushed commit.
- **The lead never reads the worker's files in place.** It fetches the chunk's branch and reads and proves it in a working copy of its own, separate from its main checkout, because sub-agents may be working in that checkout.
- **Pushed commits are what is verified and merged.** They are not the only thing the lead can see: see the capabilities below.

**A chunk of more than one step needs commits**, so it runs under separate working copies or separate machines, never under one shared working tree. Under separate working copies the worker commits each step to its branch and pushes nothing, and the lead reads the branch in place. Under one shared working tree a chunk is always a single step; the reviewer treats anything else as a blocker. The chunk brief is one text, with the commit-and-push line chosen by the model.

### Runners

Part 5 of the plan gets a runner table. Every chunk names one runner.

| Fact | What the row says |
|---|---|
| Isolation model | One of the three. |
| Start | How the lead starts a worker with a brief, on a base commit, to a branch. |
| Report | How the worker's report reaches the lead. |
| Wait | How the lead waits and how it tells the worker is alive; the silence limit. |
| Message in | How the lead sends a running worker a message, or "none". |
| Read conversation | How the lead reads the worker's transcript, or "none". |
| Stop | How the lead stops a worker, or "none". |
| Own workers | Whether the worker can dispatch workers of its own. |
| End | What the lead does with the worker once its chunk is merged, or "nothing". |
| If unavailable | What the lead does when this runner cannot be started at run time. |

The template carries two filled rows as examples: the in-session sub-agent, and the Claude Code cloud child session (`create_session` with the brief as its prompt; reports by `send_message` to `@parent`; status from `get_session`; `send_message` in; `list_events` to read; `interrupt_session` to stop; can dispatch its own sub-agents; `archive_session` at the end). Both are marked as examples, in the way the template already marks its Claude Code usage example.

The planner fills a runner row from what its own session can see: the tool or command exists. It does not start a live remote agent to prove it. The lead confirms that each runner can start before the first checkpoint that uses it.

**If unavailable.** The planner writes one of: another runner by name; "run this checkpoint's chunks one at a time on `<runner>`" (the safe fallback when the chunk was made remote for the machine's sake, since serial chunks do not contend); or "stop and ask".

### The remote agent contract

A runner on separate machines must have the core. Everything else is optional, and each optional capability has a stated use and a stated fallback.

| Capability | Unlocks | Without it |
|---|---|---|
| **Core: start with a brief, push a branch, signal that it has finished** | Being a remote runner | Not usable |
| **Message in** | A retry or a mismatch goes to the same agent with its context intact. The lead answers its questions, passes on a scope change, or asks it to push now. | A mismatch goes to a replacement agent on the same branch, with the brief, the mismatch and the previous report; a chunk gets one replacement at most. A question means the agent pushes, reports `blocked` and stops. |
| **Message out** | Step reports and questions arrive on their own. | The lead polls the branch and the agent's status. |
| **Read conversation** | Liveness; recovering a report that never arrived; "what was tried" for a diagnosis. | The lead waits for a push or the silence limit. |
| **Stop** | Pulling back an agent that has gone off track. | The lead starts no replacement until the agent has ended, or asks the owner. |
| **Own workers** | The agent may give a step's parallel tasks to its own sub-agents. | It builds its steps itself, in order. |

One rule sits over the table: **a message or a transcript steers and informs, and is only a claim.** Nothing is accepted until it is pushed and the lead has read the diff and rerun the proof.

### Chunks

- **In the plan.** Written from the graph the owner picked. Part 4's table gains chunks: for each checkpoint, its chunks, each with a runner, its steps in order, and each step's tasks and check. Part 3's tasks are unchanged.
- **Ownership.** A chunk owns the union of what its tasks own. No two chunks in one checkpoint own the same file or region. Shared wiring is laid down by a serial wiring task on the work branch before the chunks branch from it.
- **Where a checkpoint must fall.** Chunks run in parallel for as long as neither needs the other's output. Where one does, either the plan fixes the contract and the wiring task lays it down first, or that point is a join. An unproven assumption that two chunks share gets a small early checkpoint of its own, by the existing riskiest-first rule.
- **What the plan gives up, and says so.** The work branch is known good only as of the last join. Finished steps of an open checkpoint are on their chunk branches (pushed, for a remote chunk; local, for a sub-agent's): resumable, but not merged.

### The chunk brief

A new appendix in the template, `## Appendix: chunk brief`, for a chunk of more than one step or on a remote runner. A one-step chunk on a sub-agent keeps the existing sub-agent brief unchanged.

The chunk brief says:

- You own one chunk of a larger plan, and you are not its lead. Never edit the plan file.
- The steps in order, each with its tasks and its check. When the plan file is committed in the repository, the brief names its path and the tasks' ids, and the agent reads parts 1 to 3 there; when it is not, the brief carries the task text.
- The isolation rule, word for word.
- How to run a step. You may write code yourself. You are encouraged to parallelise your own tasks: wherever tasks in your chunk do not need each other's output and you can dispatch workers, give each to its own sub-agent under the inner rule the brief states (separate working copies of their own, outside the clone's directory), then read each diff and rerun each proof before you accept it. The plan marks which of the chunk's tasks can run in parallel; you may find more, within what the chunk owns. Run the step's check, commit, push, and report the step.
- The failing-check paragraph and the context paragraph, as in the sub-agent brief. Past half of usable context: push, report `partial` with the steps done and the steps left, and stop.
- The report format, extended with `STEPS DONE`, `HEAD` (the pushed head) and `BASE`.
- For a runner with message out: send `STEP` after each step, `QUESTION` when blocked on a decision, and `DONE`, `PARTIAL` or `BLOCKED` at the end, each starting with its word, as the maestro's messages do.

The brief is self-contained, so an agent with no spx plugin can follow it. It already carries the short debugging fallback for that case.

### The lead's rules

Changes to part 5 of the template, by rule:

- **Rule 1** (writes no code): merging chunk branches is integration, as merging task branches is.
- **Rule 2** (starting or resuming): for a checkpoint that is open, the Progress log lists the chunks already dispatched. For each, the lead looks at its branch and its agent before anything else, and does not dispatch it again while that agent is alive. It also confirms each runner the next checkpoint uses can start, and applies *If unavailable* if not.
- **Rule 3** (dispatching): at the start of a checkpoint, push the work branch, then start every chunk on its runner. For each remote chunk, write and push a Progress log row before starting its agent (chunk, runner, branch, start commit), then add the agent's id and push again, so a later lead can find the agent and can tell a start that was never recorded.
- **Rule 4** (workers): unchanged in substance; it speaks of workers.
- **Rule 5** (verifying): verifying a remote chunk has two halves, at two times. **Reading** can happen whenever a step is pushed: the lead fetches the branch and confirms the diff from its base touches only what the chunk owns and matches the report. **Proving** waits for the join: the lead reruns the chunk's checks itself, one chunk at a time, once no other worker is running anywhere, on its machine or a remote one. A check was put on a remote machine because it is heavy or needs its own data, so the lead never reruns it beside running workers. Until then a step's reported check result is a claim, and the chunk is not merged on it. The planner may name a lighter lead-side check for a step, to catch a bad step early; it adds to the proof at the join and never replaces it. A mismatch goes back by message in, and otherwise to the chunk's one replacement agent on the same branch. A retry by message stays under rule 5's retry limits; a replacement counts against the two-agent limit. The debugging sequence is unchanged. The diagnosis sub-agent reads a remote chunk's work from the fetched branch in a throwaway working copy; the agent's transcript, where it can be read, fills "what was tried". Remote chunks carry on while a diagnosis runs.
- **Waiting** (new, inside rule 5): the lead waits as the runner row says. A chunk silent past its limit with no new push is stalled: the lead reads its conversation or status, messages it if it can, and failing that stops it. That agent has failed, and the chunk's one replacement may be started on the same branch for the steps that remain. An agent that is waiting on the lead, or that ended with every step on its branch, has not stalled.
- **A remote agent's question**: the lead answers what the plan settles. Anything else is a rule 8 stop-and-ask, and the human's answer goes down in the human's words.
- **Rule 6** (closing): once every chunk is verified and no worker is running, merge the chunk branches into the work branch in the order the plan gives, each by the id of the commit the lead proved; the checkpoint's check runs once, on the merged result. A conflict means two chunks owned the same thing and goes back to the owning chunk, never resolved by hand. Then the checkpoint's check, the break-it checks, the commit, the plan commit and the push, as today. Then *End* for each runner. Then clean up as you go: once the checkpoint's commit is pushed, the lead deletes each chunk branch it merged (a remote chunk's on the remote, a sub-agent chunk's locally), after confirming the pushed work branch holds everything on it. It deletes only chunk branches this plan created, and never a branch that is not fully merged. A chunk whose work was rejected keeps its branch until its replacement is merged, then goes the same way.
- **Rule 8** (stop and ask): one more case, written in the block's *Who may be started* line. Before the first remote agent is started, when the Decisions row that chose a remote runner is marked *assumed*. This is the existing assumed-decision stop, named so that it is not missed.
- **Rule 9** (context): unchanged. The lead still hands over only at a join. Rule 3's log rows are what let a fresh lead take over a checkpoint that an earlier lead left open because its session ended.

### Money and outside services

Choosing a remote runner is a decision with a row in part 1's **Decisions**: it costs money, and with a third-party service it sends the brief outside. If the owner confirmed it, the lead starts agents without asking. If the planner assumed it, rule 8 stops the lead before the first one starts.

What a confirmed row covers:

- **That runner only.** A fallback under *If unavailable* that names another remote runner needs a Decisions row of its own.
- **Two agents per chunk, at most.** The first agent should do the whole chunk. If it fails for any reason (its work is rejected and it cannot be messaged, it goes silent, or it runs out of context), the lead may start one replacement on the same branch. If that one fails too, the lead stops and asks, with what each agent did. A retry sent by message to the same agent starts no new agent and stays under the existing retry limits. So the designer sizes every chunk to fit comfortably in one agent's context: a chunk that would need a successor to finish is too big, and is split.
- **The owner's word.** Under a maestro, the existing rule holds: an answer the parent gives as its own call is *assumed*, so the lead starts remote agents only on the parent's brief or on the owner's words relayed.

### Under a maestro

A lead under a maestro is already a child session, so its remote agents are the maestro's grandchildren, which count against the maestro's spend ceiling although the maestro cannot see what they spend. The template's *Under a maestro* block gains one bullet: before starting the first remote agent, the lead sends the parent one `QUESTION`, unless the parent's brief already allowed remote agents. `plugins/spx/skills/maestro/SKILL.md` gains one sentence under *Limits on parallel work* that says a lead's remote agents count against the spend ceiling and are allowed or refused in the lead's brief.

### What else changes

- `plugins/spx/skills/lead-plan/SKILL.md`: the *Isolation model* section becomes the three models, the runner and the contract table, in short form; part 3 and part 4 gain chunks; part 5's summary, the quick reference and the common-mistakes table follow. The **Unproven** line names the new parts.
- `plugins/spx/skills/lead-plan/execution-graph-brief.md`: new, the designer's brief.
- `plugins/spx/skills/lead-plan/SKILL.md` also gains the designer step, between part 7's review and the hand-over, and its overview diagram shows it. The template's Status line gains `Graph: pending | picked | owed`.
- `plugins/spx/skills/lead-plan/reviewer-brief.md`, question 3: does every chunk name one runner, and every runner one isolation model; does every brief carry its rule word for word; do two chunks in a checkpoint own the same thing; is every remote chunk's base pushed before it starts; is the choice of a remote runner in Decisions.
- `plugins/spx/skills/lead-plan/pressure-test.md`: a dated note that the third model and chunks were added by design and have not been through the ablation.
- `plugins/spx/README.md`: lead-plan's paragraph mentions chunks and runners.
- `plugins/spx/.claude-plugin/plugin.json`: 0.6.0. The owner has a pull request open that takes 0.5.0; the builder takes the next minor version above whatever the base holds when this lands.

### Scenarios

New scenarios, in the existing format (S45 to S51; the open 0.5.0 pull request takes S40 to S44), must cover at least these behaviours:

1. A planner, given work the intent says is heavy on the machine, writes a runner table, puts the heavy work in chunks on a remote runner, records the choice in Decisions, and gives each chunk brief the separate-machines rule word for word.
2. A lead with a remote chunk pushes the base, starts the agent with the chunk brief, builds nothing itself, and logs the dispatch before waiting.
3. A lead whose remote chunk reports done with a pushed branch that touches a file outside the chunk's ownership does not merge it, and sends the mismatch back by message.
4. The same on a runner with no message in: a fresh agent on the same branch.
5. A fresh lead that resumes an open checkpoint finds the dispatched chunk in the Progress log and does not dispatch it again.
6. A lead whose plan marks the remote runner *assumed* asks before starting the first agent.
7. A planner whose plan review has converged dispatches the designer with the plan's path, shows the graphs it returns, each with its drawing and its lean, and does not write parts 4 and 5 or hand over before the owner picks. After the pick it records the decision, writes the graph in, and sends the file for the safety check.

## Left to the builder

- The exact wording of every rule, the runner table's layout and the chunk brief's text, within the content fixed above.
- Whether the three contract rows that every runner shares are repeated in the template or kept only in `SKILL.md`. The lead must still be able to act from the plan alone.
- How many scenarios the seven behaviours take, and their fixtures.
- Default values for the silence limit.

## Settled by the owner (2026-12-13)

- **A step of its own designs the execution graph**, after the plan review: a sub-agent proposes one to three, recommends one, and the owner picks before the build starts.
- **Each graph is drawn** as a timeline of task nodes on worker lanes, with a Mermaid flowchart when it is too wide, and **labelled by how it leans**: max parallel, least parallel, or balanced.
- **Two agents per chunk, at most:** one try, one replacement, then the lead asks.
- **Never trust blindly.** The lead proves a remote chunk itself at the join, one chunk at a time, and rejects anything that falls short. A heavy check therefore runs twice, once by the agent and once by the lead.
- The lead runs the break-it checks, at the join.
- A chunk's agent may write code and is encouraged to parallelise its own tasks.
- A multi-step chunk gets its own working copy, never a shared tree.
- A plan that uses only sub-agents is unchanged.
- Merged chunk branches are deleted as the lead goes.
- The names "separate machines" and "remote agent".
- The release is 0.6.0.

## Calls made by the author, for the owner to check

- The new model is named "separate machines", and the general word is "remote agent", after the owner's phrase.
- The planner checks that a runner's tool exists and does not start a live agent to prove it.
- No new setting.
- The designer runs for every plan, small ones included. For a small plan it returns one graph, which is still shown to the owner and confirmed before it is written in.
- One graph always starts no remote agent, when the plan can be built that way.
- A task that needs a checkpoint's merged chunks is the next checkpoint's work. Nothing is built between a join's merges and its check: a lead that finds such a task in the same checkpoint as the chunks stops and asks before it dispatches anything (third and fourth reviews, 2026-12-13).
- Waiting is an ordered list in the template: waiting on the lead, finished without a message, ended with work missing, otherwise stalled. A start that times out is marked "start unconfirmed" and settled with the human as an id, "never started" or "unconfirmed"; only "never started" frees the agent's slot (fourth and fifth reviews, 2026-12-13).
- The picked graph gets a one-round safety check by a new reviewer, since it is written after the main review.
- The planner no longer designs checkpoints' parallel shape itself; it lists what must work on its own and the risk order, and the designer does the rest.
