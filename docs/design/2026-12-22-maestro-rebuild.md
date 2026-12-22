# maestro, rebuilt: a mode for any session, memory in git, and one status page (2026-12-22)

Status: waiting for the owner's approval.

This replaces the `maestro` section of [the first design](2026-12-02-spxmode-design.md) and today's `plugins/spx/skills/maestro/`. Names of projects in the examples are invented.

## Intent

The owner runs several projects at once and wants one simple way to steer all of them. Today's maestro is tied to one repo and its backlog, by default keeps its memory where it dies with the session, and can only be steered from a chat.

In the owner's words and order:

1. Maestro is "an orchestrator persona that I can enable on any specific session". It "does no actual work, it just spawns child sessions", and its children can be maestros themselves.
2. It protects context. Work is fanned out so that "core context [is] preserved, which is valuable".
3. The work can be "a backlog, a broader epic, a project, a theme".
4. Memory is durable and outside the session, "so that every top-level session... if it dies or gets cleared, it is replaceable".
5. Who does what is "a preference or config": a reviewer is a cloud session, a builder is another vendor's agent, "and it doesn't need to be more complicated than that".
6. "I want to talk as high level as possible, to have a single stream of updates with as little conversation sprawl as possible."
7. The interaction moves out of the chat, to a page, with no lock-in to one vendor.

Everything is pre-1.0. Nothing in today's maestro has to stay.

## Goals

- G1. `/spx:maestro` turns any session into a maestro. It is not tied to a repo, an issue list or a plan file.
- G2. A maestro can start other maestros. Several top-level maestros can run at once, and none of them is "the main one".
- G3. Any maestro session can be lost at any moment and replaced by a new one, with no loss beyond the turn it was in.
- G4. What runs each role is a setting. Changing it changes no rule.
- G5. One page answers "what is blocked, what is in progress, what is done" across everything, and takes the owner's answers.
- G6. Work that can progress always keeps moving. A question stops only what depends on its answer.
- G7. The owner can chat at any level, and nothing said there is lost to the levels above.
- G8. Git holds the record. The page can be replaced without touching it.

## Non-goals

- The owner's own web app. The record is shaped so that one can read it later; it is not built here.
- Slimming the other skills. A light mode for `comment-adjudicator` and a separate light review skill are next, each with its own short design.
- Live chat inside the page. A Claude artifact cannot talk to a running session, so the page links to the chat instead.
- Starting work from the page. The owner starts a session and turns maestro on.
- Work on the owner's own computer (today's `device.md`, `local_relay`, `trusted_computers`). It can come back later as a runner page.
- Spend tracking and `spend_ceiling`. A sub-agent costs money as a session does, so cost no longer decides which one is used.

## Anti-goals

Any of these would make the rebuild a failure even if it worked:

- The skill grows back into a rulebook. Today's is over 10,000 words across its files.
- The owner has to look in several places to learn what is blocked.
- An answer the owner saved is lost, used twice, or acted on after it went stale.
- Status is typed by hand and drifts from the truth.
- One waiting question holds up unrelated work.
- The owner's private ways of working end up in a project's repo.

## Constraints

- Claude cloud sessions come first. Everything has to work from a phone.
- An artifact page cannot message or start a session, and cannot be assumed to read git. It can keep shared data that sessions read and write.
- The artifact's data allows a conditional write (refused if the document changed since it was read). Documents are capped in size, so the data is many small documents.
- Sub-agents live and die with the session that started them. A child session is separate and outlives its parent's context.
- This plugin's repo is public. The workspace repo is private and its contents never go into this one.

## Approaches

**A. Loosen today's maestro.** Remove the repo and backlog assumptions, keep the ledger and the gate. Least work, but its rules, settings and file layout all assume one repo and one run, so most of the text would be exceptions.

**B. Rebuild small, with git as the record and the page as a view (chosen).** The skill is about a page long. Memory is plain files in a private workspace repo. The page shows a copy and collects answers. The owner chose this: rebuild from the concepts, git for storage, an artifact for the live view.

**C. Build a web app with its own database first.** The best interface and no vendor limits, but it needs hosting, sign-in and a connector for each vendor before the first maestro runs. B leaves this open.

The page's layout was settled with mockups ([the approved one](2026-12-22-maestro-status-page.html), a throwaway page with made-up work). A map to pan and zoom was tried and rejected, because "what's blocked, what's in progress" was "sparse across different islands". The list by status won.

## Words

| Word | Means |
|---|---|
| **Body of work** | What one maestro looks after: a project, an epic, a backlog, a theme. It may span repos or have none. |
| **Item** | One piece of a body of work, done by one child. |
| **Child** | Anything a maestro starts: a session, another vendor's agent, a sub-agent or a maestro. |
| **Top-level maestro** | One that no other maestro started. |
| **Role** | What a child is for: builder, reviewer, verifier, explorer, planner, lead, maestro. |
| **Runner** | What runs a role: a cloud session, a sub-agent, another vendor's agent. The same word as in lead-plan. |
| **Work file** | The memory of one body of work. |

## The workspace repo

One private repo, for example `spxmode-workspace`. It holds how the owner works, never project code, submodules or copies of repos.

```
CLAUDE.md                     ways of working, for every maestro
spxmode/spxmode.toml          the page's link, roles, defaults
repos/<owner>--<repo>.md      rules for one repo: how it is built, reviewed, merged
runners/<name>.md             how to use one runner (only those that need setup)
work/<slug>.md                one work file per body of work
work/done/<slug>.md           finished ones
inbox/<id>.md                 answers and notes picked up, not yet acted on
```

A custom cloud environment has this repo as its default, and its setup script installs the spx plugin. Children inherit the environment, so they have the plugin whichever repo they start in. A repo that needs its own environment (its own network access, secrets or setup) names it on its page in `repos/`, and children for that repo start there. That environment's setup script must install the plugin too. If it does not, the brief carries what the child needs.

**Repo rules reach children through the brief.** A builder in a project repo cannot see the workspace, so the maestro copies the rules that apply into its brief. The brief says they are private: never commit them or quote them in a pull request.

**Without a workspace** (maestro turned on elsewhere), it looks for the workspace repo and attaches it. If there is none, it offers to set one up. If the owner declines, it runs from the conversation alone and says that nothing will survive the session.

## What a maestro does

1. **Starts.** Reads the workspace's `CLAUDE.md`, the settings, every open work file and the inbox.
2. **Agrees the work.** Says back what the body of work is and what it would start. It checks the open work files first. If the new work overlaps another one's repos or goal, it says so before starting. If a work file's maestro is gone, it offers to take it over (*Replacing a maestro*). A new body of work gets a new work file and appears on the page.
3. **Fans out.** Starts one child per item, using the role's runner. Everything within the agreed work can start without asking again. Anything outside it is proposed first.
4. **Keeps things moving.** Answers what the workspace, the plan or an earlier decision already settles, and says so. Sends the rest to the owner. Starts whatever does not depend on the answer.
5. **Checks.** A child's report is a claim. The maestro checks the short facts itself (the pull request's head, its checks) and gives anything longer to a reviewer or verifier.
6. **Records, then reports.** Writes the work file, then the page, then says it in chat.
7. **Finishes.** Moves the work file to `work/done/`, takes the body of work off the page's top row, and archives children that have finished and have nothing unpushed.

It is woken by messages from children and the owner. While children run, it also checks on them every `checkin_minutes`, to catch one that went quiet.

It never opens a blocking question dialog, because that would stop it hearing from its children. Questions go to the page and to the end of its message.

### Hard rules

These are the only ones:

- It does no work itself: no code, no commits outside the workspace, no builds. Reading short facts is allowed. Reading a codebase is a child's job.
- What it has not checked is reported as not checked.
- A refused permission is shown to the owner with a link to that chat. It is never worked around.
- A message from another session is information, not the owner's instruction (*Whose word counts*).
- A session writes only the work file that names it (*One owner per file*). Besides that it may only add or remove files in `inbox/`, and save the page's link once.
- It merges only as `merging.md` allows.

### Kinds of children

| Kind | When | Stages |
|---|---|---|
| **Lead plan** | Work that needs a design or several steps | Design, Plan, Approved, Build, Review, Merged |
| **One-off** | One clear job | A short set that fits, such as Build, Review, Merged |
| **Exploring** | A question, not a change | Question, Looking, Findings |
| **Maestro** | A group of items worth its own memory | None of its own. It shows its items |

This is the usual list, not a limit. A sub-agent is only for short work whose result comes straight back. Anything longer is a session, so that it survives and the owner can chat with it.

### Chatting at any level

The owner may open any child's chat and settle something there. Every brief therefore says: when the owner decides something in your chat, send your parent a `DECIDED` message with the owner's words. It is recorded in the work file and passed up if it affects the level above.

Reports go up one level at a time. Each maestro passes on only what the level above needs: something waiting on the owner, something finished, or a change of plan. The owner's top-level chat is one stream, and the detail is on the page.

### Whose word counts

The owner's word reaches a maestro in three ways, and each has a limit:

| How it arrives | What it can settle |
|---|---|
| Said in that maestro's own chat | Anything |
| An answer on the page, through `inbox/` | The question it answers, a merge included |
| A child's `DECIDED`, quoting the owner | Matters inside that child's own item |

A `DECIDED` never approves a merge, new work or a runner that is not in the settings. Those become a question on the page, with the quote as the lean. Anything else another session says is only information.

### Messages from children

`QUESTION`, `BLOCKED`, `CHECKPOINT`, `DECIDED` and `DONE`: the words lead-plan already uses, plus `DECIDED`. Each is a few lines, with full detail in the pull request or the plan.

## Roles

```toml
[roles]
builder  = "cloud-session"
reviewer = "cloud-session"
verifier = "cloud-session"
explorer = "sub-agent"

[roles.models]            # optional; a runner's own default otherwise
builder = "<model> <effort>"
```

- `cloud-session` and `sub-agent` are built in. Any other name points to `runners/<name>.md`, which holds the facts lead-plan already asks of a runner (how it is isolated, started, messaged, read and stopped, how long it may stay silent, whether it can start workers of its own, and what to do at the end or if it cannot start), plus the connector it needs.
- A repo's page in `repos/` can set a different runner. The owner's words in chat win over both, for that body of work.
- Naming a runner here is the owner's standing agreement to start it and to send it briefs. This amends the 2026-12-13 design, which asked before the first remote agent. That rule still holds for a lead with no maestro above it, or a runner that is not named here.
- If a runner cannot start, the maestro says so and asks. It does not switch silently.

A role's runner is where the child starts. The child starts in the repo its work is in, and attaches others with the add-repository tool if it needs them. Only maestros start in the workspace repo.

## Memory

### The work file

Plain Markdown with a fixed shape, readable by a person, a new session or a future app. It ships with a small script that checks the shape and turns the file into the page's data, so that a model never retypes status.

```markdown
---
title: Family sharing
status: active                      # active | done | stopped
maestro: <session link>             # the one session that writes this file
parent: none                        # or the slug of the work file above
repos: [acme/db, acme/api, acme/web, acme/ios, acme/android]
updated: 2026-12-22T14:05Z
---

## Goal
People can share one account with their family.

## Items
### database: Database
kind: lead-plan · state: in progress · runs on: cloud-session
chat: <link> · repo: acme/db · branch: family-tables · plan: docs/plans/family.md
stage: Build
now: Moving old data. About half done.
steps: [x] New tables added · [>] Old data moved · [ ] Old table switched off

## Questions
### q7 rev 2: Should the apps ask to see people's contacts?
item: mobile · state: open · asked: 2026-12-22T11:00Z · checked: 2026-12-22T14:00Z
true while: the invite screen has no contact picker
lean: No. People can share an invite link instead.
choices: No, use a link | Yes, ask
waiting on it: mobile, try-together

## Decisions
- 2026-12-21, owner, in chat: "family of one for everyone who has no family"

## Log
- 2026-12-22T14:05Z database: old data half moved
```

The owner's decisions are kept word for word. The maestro's own calls are marked as its own. The log keeps the latest 30 lines; git history has the rest.

### One owner per file

- Each work file names one session, and only that session writes it. No two sessions edit the same work file, so their changes never overlap.
- Before each write, a maestro pulls and checks that the file still names it. If it does not, another session has taken over: it stops, tells the owner, and starts nothing more.
- Work files are pushed straight to the workspace's main branch. There are no pull requests for memory. Another maestro may have pushed first, so a refused push is normal: fetch, rebase, check again that the file still names this session, and push again. Never force. If two maestros collect the same answer, the second finds its inbox file already there and moves on.

### Replacing a maestro

1. The owner starts a new session and turns maestro on. It finds a work file whose maestro has ended or no longer answers, and offers to take over. The owner's yes is needed, because a quiet session may still be alive.
2. It writes its own session into the file and pushes. That push is the hand-over.
3. It looks at every running child directly (status, latest messages, branch) and corrects the file from what it finds. Git and the hosts win over the file, and the file wins over anyone's memory.
4. It tells each child where to report from now on, and works through the inbox.

**A lost nested maestro** is replaced by its parent, by the same steps. If its session has clearly ended, the parent goes ahead and reports it. If it is only quiet, the parent asks the owner first.

## The page

A private artifact. Its link is in `spxmode/spxmode.toml`, so every maestro uses the same one. If there is no link, the first maestro creates the page from a template in the plugin and saves the link. [The approved mockup](2026-12-22-maestro-status-page.html) is the reference for how it looks and behaves, not code to build on.

### What it shows

- **Top row:** Everything, then one entry per top-level maestro. "Everything" is only a view. Choosing a maestro that has nested ones shows a second row: "All of Family sharing, Mobile apps". Counts include nested work, and nested items show their path ("Family sharing › Mobile apps").
- **The list, by status:** Blocked, In progress, Up next, Done. What is waiting on the owner is part of Blocked and sorts to the top. A finished item stays until the owner has had a chance to see it.
- **A question** opens in place: the maestro's lean, what is waiting on it, when it was asked and last checked, the one-tap choices, and a box for the owner's own words beside them.
- **An item's detail:** what is waiting on the owner, then **Progress** (the stages, then the checkpoints, with the current one's tasks), then **Activity**, with **Open chat** at the top.
- **A maestro's detail:** the same, with its list of work in place of checkpoints.
- **The box at the bottom** is only for notes, to the item or maestro on screen.

### Answers

1. The owner answers as many questions as they like. Each is saved on the page as **Ready** and can still be changed.
2. Nothing happens until the owner tells a maestro, in any words, that they are done. **That message is the only trigger**, and any maestro will do.
3. That maestro collects every ready answer and note, whoever they belong to. It writes each to `inbox/`, pushes, and only then marks it picked up on the page. A crash in between leaves it to be collected again under the same id, not lost.
4. It messages each owning maestro. If that session is gone, the answer waits in the inbox for its replacement.
5. The owning maestro checks that the question is still open at that revision and still true (`true while`), records the decision in its work file, acts, and deletes the inbox file. An id it has already recorded is ignored, so each answer is used once.
6. If things changed, it does not act. It asks again as a new revision, quoting what the owner said and what is different.

**Questions are kept fresh while they wait.** A long gap between question and answer is normal. When something a question depends on changes, the maestro updates or withdraws it.

**A note** goes to the maestro it was left on. One left under Everything belongs to whichever maestro collects it, which passes it on.

### How data gets there

- The page's data is a copy, made by the script from the work file after it is pushed. Only answers not yet picked up live on the page alone.
- Each maestro writes only its own documents: one per body of work, item and question. Answers are written by the page, and marked by whichever maestro collects them.
- A page update never loses an answer that is saved or half typed. Data the page cannot read hides that entry with a notice, and never blanks the page.
- The page shows when each maestro last wrote, so that a dead one is visible.

A future web app reads the same work files from git and writes answers to `inbox/`. It needs nothing from the artifact.

## How lead-plan fits

A lead plan is the most common kind of child. lead-plan keeps its rules, with these changes:

- **The Status line gains `Stage:`** (plan, approved, build or review). Before the plan file exists the stage is Design, which the maestro knows from the planner's messages. Merged is read from the host. This, the Checkpoints table and the Progress log are what the page's Progress shows. Once there is a plan they are copied from it, never set separately. The owner's current tracker shows why: a card says "merged" while its steps still say Build.
- **`CHECKPOINT` is also sent to a maestro.** Today only a watching session gets it.
- **The design stage runs under a maestro.** Today lead-plan skips its brainstorm there and settles the brief with the parent. Now, when the intent is not agreed yet, the planner brainstorms with the owner in its own chat. The page shows it as waiting on the owner, with a link to that chat.
- **Its approvals become questions on the page:** the design, the choice of execution graph, and each decision the plan only assumed. The stage is Approved when all of them are settled, and only then does the lead start.
- **"Under a maestro" is rewritten** for the new messages, roles and runners. Planner and lead stay separate sessions.

## Merging

`merging.md` is read only when an item ends in a pull request. It keeps the core of today's gate:

- A review by someone who did not build it, on the exact head commit: `/spx:gauntlet` by default, or one reviewer pass for docs and small changes. Changes to migrations, sign-in, privacy or money always get the gauntlet.
- The head contains the current main branch, its checks are green, and no unexpected files are in it.
- The merge names the full commit, so that the host refuses it if the head moved.
- **A merge of main into the branch does not start over.** The review and the owner's yes both still hold if that merge touched none of the pull request's own files and the checks are green on the new head. If it did touch them, the change is reviewed again, and the owner is asked again only if the pull request's own diff changed.
- **Who decides** is a rule per repo, `merge = "ask"` (the default) or `"on-go"`. With `ask`, it is a question on the page.
- Two failed reviews for the same kind of problem stop the item and go to the owner.

## What changes in the plugin

- `skills/maestro/` is replaced: `SKILL.md` (about a page), `memory.md`, `page.md`, `merging.md`, the page template, the script, and one short brief shape in place of five. `ledger.md`, `run-card.md`, `messages.md`, `device.md` and `briefs/` go.
- `SKILL.md` stays under 1,000 words, and `scripts/check.mjs` enforces it.
- Maestro loses `disable-model-invocation`, so that a parent can start a nested one. Its description says to start it only when the owner or a parent's brief asks.
- `/spx:configure` sets up a workspace. In the catalog, the `maestro` section keeps `checkin_minutes`, gains `page` and loses the rest, and a `roles` section is new. A project repo's own `spxmode/` stays for the other skills.
- `gauntlet`, `review-loop`, the start-up guide and the README follow. There is no migration for old settings: an old key is named and ignored.
- Scenarios S03, S04, S06, S08, S16 and S24 test the old maestro and are retired or rewritten. S09 is updated. New ones cover: overlapping work, taking over, collecting for another maestro, a stale answer, an answer collected twice, a question that must not stop other work, and a decision made in a child's chat.

## Prove first

Each of these is an assumption the design rests on. They are tested with throwaway pieces before the build starts.

| | Assumption | If it fails |
|---|---|---|
| P1 | Several sessions can read and write one page's data, and read what the page saved | Each maestro has its own page, with one index page |
| P2 | A cloud session can push to the workspace's main branch without asking each time | Memory lives on one fixed branch named `memory` |
| P3 | A child started in a project repo has the plugin, and does not depend on the workspace | The brief carries the rules it needs |
| P4 | A maestro can see that a child is stuck on a permission prompt | The page marks a child that has gone quiet, with its chat link |
| P5 | A new session can read and message the old one's children | It reads their branches and starts replacements |
| P6 | A child can be started as a maestro from its first message | The brief points it to the skill file |
| P7 | One runner from another vendor can be started, read and stopped | It is left out, and roles use the built-in runners |

## Order of the build

1. The proofs above.
2. The workspace, work files, roles, `merging.md`, the maestro itself and the lead-plan changes, used from chat alone. Until the page exists, its questions are asked in chat.
3. The page.

Step 2 is useful without step 3, so the owner can run real work on it early.

## Left to the builder

- The exact fields of the work file and the page's documents, as long as the script can check them.
- The script's language (the repo's other scripts are Node) and how its output reaches the page.
- How long a finished item stays on the page.
- The wording of briefs and messages.
- How a third level of nesting looks in the second row.

## Calls made by the author, for the owner to check

The owner has not said these. Each is a proposal.

1. **Merging asks first** unless a repo's rules say otherwise. Today's maestro merges by itself after a clean gauntlet. A yes survives an unrelated merge of main, so the owner is not asked twice for the same change; today that needs a whole new gauntlet.
2. **Builders start in the project repo**, not in the workspace with the project added. It keeps the owner's private rules out of a builder's reach, and the owner's "add repo" idea still covers a child that needs several.
3. **Naming a runner in the settings is permission to use it**, with no question each time.
4. **Spend limits and work on the owner's own computer are dropped** for now.
5. **Memory is pushed straight to main** in the workspace, without pull requests.
6. **Taking over from a quiet maestro needs the owner's yes.** A parent may replace a nested one by itself only when its session has clearly ended.
7. **No blocking question dialogs** in a maestro. Questions appear on the page and at the end of its message.
8. **What the owner says in a child's chat settles that item only.** Merges, new work and new runners still need the page or the maestro's own chat.
