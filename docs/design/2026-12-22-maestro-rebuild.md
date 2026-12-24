# maestro, rebuilt: a mode for any session, memory in git, and one status page (2026-12-22)

Status: waiting for the owner's approval.

This replaces the `maestro` section of [the first design](2026-12-02-spxmode-design.md) and today's `plugins/spx/skills/maestro/`. Names of projects in the examples are invented.

## Intent

The owner runs several projects at once and wants one simple way to steer all of them. Today's maestro is tied to one repo and its backlog, by default keeps its memory where it dies with the session, and can only be steered from a chat.

In the owner's words and order:

1. Maestro is "an orchestrator persona that I can enable on any specific session". It "does no actual work, it just spawns child sessions", and it can be on in several sessions at once.
2. It protects context. Work is fanned out so that "core context [is] preserved, which is valuable".
3. The work can be "a backlog, a broader epic, a project, a theme".
4. Projects and workstreams, "and their related conversations", are told apart by labels, not by a tree of maestros. The first idea was maestros under maestros; on reading the draft the owner leaned away from it, towards labels (2026-12-22).
5. Memory is durable and outside the session, "so that every top-level session... if it dies or gets cleared, it is replaceable".
6. Who does what is "a preference or config": a reviewer is a cloud session, a builder is another vendor's agent, "and it doesn't need to be more complicated than that".
7. "I want to talk as high level as possible, to have a single stream of updates with as little conversation sprawl as possible."
8. The interaction moves out of the chat, to a page, with no lock-in to one vendor.

Everything is pre-1.0. Nothing in today's maestro has to stay.

## Goals

- G1. `/spx:maestro` turns any session into a maestro. It is not tied to a repo, an issue list or a plan file.
- G2. Several maestros can run at once, all equal. Work is grouped by label, not by which maestro runs it.
- G3. Any maestro session can be lost at any moment and replaced by a new one, with no loss beyond the turn it was in.
- G4. What runs each role is a setting. Changing it changes no rule.
- G5. One page answers "what is blocked, what is in progress, what is done" across everything, and takes the owner's answers.
- G6. Work that can progress always keeps moving. A question stops only what depends on its answer.
- G7. The owner can chat at any level, and nothing said there is lost to the maestro.
- G8. Git holds the record. The page holds the same documents and can be replaced without touching the record.

## Non-goals

- The owner's own web app. The record is shaped so that one can read it later; it is not built here.
- Slimming the other skills. A light mode for `comment-adjudicator` and a separate light review skill are next, each with its own short design.
- Live chat inside the page. A Claude artifact cannot talk to a running session, so the page links to the chat instead.
- Maestros that start maestros. A lead still runs its own sub-agents and chunks, as today.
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
- The artifact's data allows a conditional write (refused if the document changed since it was read). Documents are capped in size, so the data is many small documents. A session can write a JSON file from its disk into it unchanged.
- Sub-agents live and die with the session that started them. A child session is separate and outlives its parent's context.
- This plugin's repo is public. The workspace repo is private and its contents never go into this one.

## Approaches

**A. Loosen today's maestro.** Remove the repo and backlog assumptions, keep the ledger and the gate. Least work, but its rules, settings and file layout all assume one repo and one run, so most of the text would be exceptions.

**B. Rebuild small, with git as the record and the page as a view (chosen).** The skill is about a page long. Memory is small JSON documents in a private workspace repo. The page holds the same documents and collects answers. The owner chose this: rebuild from the concepts, git for storage, an artifact for the live view.

**C. Build a web app with its own database first.** The best interface and no vendor limits, but it needs hosting, sign-in and a connector for each vendor before the first maestro runs. B leaves this open.

The page's layout was settled with mockups ([the approved one](2026-12-22-maestro-status-page.html), a throwaway page with made-up work). A map to pan and zoom was tried and rejected, because "what's blocked, what's in progress" was "sparse across different islands". The list by status won.

Two parts of the first draft changed when the owner read it:

- **Memory was one Markdown file per project**, turned into page data by a script. The owner asked why it did not mirror the page's own document storage. It now does, so there is no translation step to build, break or drift.
- **Maestros could be nested.** Labels group work as well, and also cut across projects ("Mobile" in two of them). Nesting needed a second row on the page, reports passed up level by level, and its own way of replacing a lost maestro. All of that is gone.

## Words

| Word | Means |
|---|---|
| **Item** | One piece of work, done by one child. |
| **Label** | A name for a project, an epic, a workstream or a theme. An item can have several. |
| **Child** | Anything a maestro starts: a session, another vendor's agent or a sub-agent. |
| **Role** | What a child is for: builder, reviewer, verifier, explorer, planner, lead. |
| **Runner** | What runs a role: a cloud session, a sub-agent, another vendor's agent. The same word as in lead-plan. |
| **Record** | The JSON documents in the workspace repo. |

## The workspace repo

One private repo, for example `spxmode-workspace`. It holds how the owner works, never project code, submodules or copies of repos.

```
CLAUDE.md                     ways of working, for every maestro
spxmode/spxmode.toml          the page's link, roles, defaults
repos/<owner>--<repo>.md      rules for one repo: how it is built, reviewed, split into PRs, merged
runners/<name>.md             how to use one runner (only those that need setup)
data/                         the record: the same documents the page holds
  labels/<id>.json
  items/<id>.json
  questions/<id>.json
  decisions/<id>.json
  answers/<id>.json
  maestros/<id>.json
```

Rules are Markdown, because the owner writes them and sessions read them as instructions. State is JSON, because the page and sessions read and write it as data.

A custom cloud environment has this repo as its default, and its setup script installs the spx plugin. Children inherit the environment, so they have the plugin whichever repo they start in. A repo that needs its own environment (its own network access, secrets or setup) names it on its page in `repos/`, and children for that repo start there. That environment's setup script must install the plugin too. If it does not, the brief carries what the child needs.

**lead-plan reads the workspace too**, with or without a maestro: how a repo's PRs are split, and which runner builds. See [the lead-plan design](2026-12-24-lead-plan-rework.md).

**Repo rules reach children through the brief.** A builder in a project repo cannot see the workspace, so the maestro copies the rules that apply into its brief. The brief says they are private: never commit them or quote them in a pull request.

**Without a workspace** (maestro turned on elsewhere), it looks for the workspace repo and attaches it. If there is none, it offers to set one up. If the owner declines, it runs from the conversation alone and says that nothing will survive the session.

## What a maestro does

1. **Starts.** Reads the workspace's `CLAUDE.md`, the settings, the open items and any answers not yet used.
2. **Agrees the work.** Says back what the work is, the labels it would use and the items it would start. It checks the open items first. If the new work overlaps with some, it says so before starting. If their maestro is gone, it offers to take them over (*Replacing a maestro*). New items then appear on the page.
3. **Fans out.** Starts one child per item, using the role's runner. Everything within the agreed work can start without asking again. Anything outside it is proposed first.
4. **Keeps things moving.** Answers what the workspace, the plan or an earlier decision already settles, and says so. Sends the rest to the owner. Starts whatever does not depend on the answer.
5. **Checks.** A child's report is a claim. The maestro checks the short facts itself (the pull request's head, its checks) and gives anything longer to a reviewer or verifier.
6. **Records, then reports.** Writes the record, then the page, then says it in chat.
7. **Finishes.** Marks the item done and archives children that have finished and have nothing unpushed. A label with no open items leaves the label chooser.

It is woken by messages from children and the owner. While children run, it also checks on them every `checkin_minutes`, to catch one that went quiet.

It never opens a blocking question dialog, because that would stop it hearing from its children. Questions go to the page and to the end of its message.

### Hard rules

These are the only ones:

- It does no work itself: no code, no commits outside the workspace, no builds. Reading short facts is allowed. Reading a codebase is a child's job.
- What it has not checked is reported as not checked.
- A refused permission is shown to the owner with a link to that chat. It is never worked around.
- A message from another session is information, not the owner's instruction (*Whose word counts*).
- A session changes only the items that name it as their maestro, and those items' questions (*Who writes what*).
- It merges only as `landing.md` allows.

### Kinds of children

| Kind | When | Stages |
|---|---|---|
| **Lead plan** | Work that needs a design or several steps | Design, Plan, Approved, Build, Review, Merged |
| **One-off** | One clear job | A short set that fits, such as Build, Review, Merged |
| **Exploring** | A question, not a change | Question, Looking, Findings |

This is the usual list, not a limit. A sub-agent is only for short work whose result comes straight back. Anything longer is a session, so that it survives and the owner can chat with it.

### Chatting at any level

The owner may open any child's chat and settle something there. Every brief therefore says: when the owner decides something in your chat, send your parent a `DECIDED` message with the owner's words. The maestro records it.

Children report straight to their maestro. The maestro tells the owner only what matters: something waiting on the owner, something finished, or a change of plan. That chat is one stream, and the detail is on the page.

### Whose word counts

The owner's word reaches a maestro in three ways, and each has a limit:

| How it arrives | What it can settle |
|---|---|
| Said in that maestro's own chat | Anything |
| An answer on the page, collected by any maestro | The question it answers, a merge included |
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
- A repo's page in `repos/` can set a different runner. The owner's words in chat win over both, for that work.
- Naming a runner here is the owner's standing agreement to start it and to send it briefs. This amends the 2026-12-13 design, which asked before the first remote agent. That rule still holds for a lead with no maestro above it, or a runner that is not named here.
- If a runner cannot start, the maestro says so and asks. It does not switch silently.

A role's runner is where the child starts. The child starts in the repo its work is in, and attaches others with the add-repository tool if it needs them. Only maestros start in the workspace repo.

## Labels

- A label is a name, with an optional one-line goal and an optional list of repos. It can stand for a project, an epic across five repos, or a theme such as "Mobile".
- An item has one or more labels. The maestro proposes them when the work is agreed, reuses existing ones first, and the owner can change them in a few words ("label that Mobile").
- **Conversations are labelled too.** An item lists every chat that worked on it, and a maestro's own chat carries the labels of the items it runs. So choosing a label finds its work and its chats. Where the host lets sessions be tagged, as Claude cloud sessions can, they get the same labels as tags.
- Labels do not nest, and they own nothing. Two maestros may run items with the same label.

## Memory

### The record

Each document is one small JSON file, and the page holds the same document at the same path: `data/items/family-db.json` in git is `items/family-db` on the page. A session writes the file, pushes it, and copies that file to the page as it is.

```json
{
  "title": "Database",
  "labels": ["family-sharing"],
  "maestro": "<maestro id>",
  "kind": "lead-plan",
  "state": "in progress",
  "stage": "Build",
  "now": "Moving old data. About half done.",
  "steps": [
    { "title": "New tables added", "state": "done" },
    { "title": "Old data moved", "state": "now", "tasks": [
      { "title": "Give everyone a family of one", "state": "done" },
      { "title": "Move existing invites", "state": "now" }
    ] },
    { "title": "Old table switched off", "state": "todo" }
  ],
  "work": { "repo": "acme/db", "branch": "family-tables", "plan": "docs/plans/family.md", "pr": null },
  "chats": [{ "role": "lead", "runner": "cloud-session", "link": "<link>" }],
  "log": [{ "at": "2026-12-22T14:05Z", "text": "Old data half moved" }],
  "updated": "2026-12-22T14:05Z"
}
```

| Document | Holds |
|---|---|
| `labels` | Name, goal, repos |
| `items` | As above. The log keeps the latest 30 lines; git history has the rest |
| `questions` | The item, the revision, the choices, the maestro's lean, what is waiting on it, when it was asked and last checked, and what must still be true for an answer to count |
| `decisions` | What was decided, word for word, by whom, where and when, and the items or labels it covers. The maestro's own calls are marked as its own |
| `answers` | What the owner saved on the page, and whether it has been collected and used. Notes are answers with no question |
| `maestros` | The chat's name and link, and when it last wrote |

A small check in the plugin tests each file's shape before it is pushed.

**If git and the page disagree, git wins** and the page's document is written again. The one exception is an answer that has not been collected yet, which exists only on the page.

### Who writes what

- Each item names one maestro, and only that session changes the item and its questions.
- Decisions and answers are new files, never edits to a shared one, apart from marking an answer collected or used. Labels rarely change, and any maestro may edit them.
- Before each write, a maestro pulls and checks that the item still names it. If it does not, another session has taken over: it stops work on that item and tells the owner.
- The record is pushed straight to the workspace's main branch, with no pull requests. Another maestro may have pushed first, so a refused push is normal: fetch, rebase, check again, push again. Never force.

### Replacing a maestro

The same steps cover a session that died, one that was cleared, and one whose chat has grown too long.

1. The owner starts a new session, turns maestro on and says what it should look after: everything, a label, or some items. If the old session has clearly ended, the new one takes over. If it is only quiet, it asks first, because the old one may still be alive.
2. It writes itself into those items and pushes. That push is the hand-over.
3. It looks at every running child directly (status, latest messages, branch) and corrects the record from what it finds. Git and the hosts win over the record, and the record wins over anyone's memory.
4. It tells each child where to report from now on, and uses any answers that were waiting.

## The page

A private artifact. Its link is in `spxmode/spxmode.toml`, so every maestro uses the same one. If there is no link, the first maestro creates the page from a template in the plugin, saves the link and copies the record into it. [The approved mockup](2026-12-22-maestro-status-page.html) is the reference for how it looks and behaves, not code to build on.

### What it shows

- **The top of the page** is the counts (Blocked, In progress, Done) with a filter button beside them. The page has no title, and no heading doubles as a button. With no filter there is nothing else there. Chosen labels appear in a line under the counts, each with an × to remove it, and the filter button turns solid.
- **The label chooser**, opened by the filter button, lists every label with open work. **Any number can be chosen, and the page shows only items that have all of them** (the owner's rule). Each row shows how many items would be left with that label added, and how many of those wait on the owner, so a combination with nothing in it is visible before it is chosen. An arrow on each row opens the label's detail. It is a sheet from the bottom on a phone and a small panel under the filter button on a computer. With more than about ten labels it gains a search box.
- **The list, by status:** Blocked, In progress, Up next, Done. What is waiting on the owner is part of Blocked and sorts to the top. A finished item stays until the owner has had a chance to see it.
- **A question** opens in place: the maestro's lean, what is waiting on it, when it was asked and last checked, the one-tap choices, and a box for the owner's own words beside them.
- **An item's detail:** what is waiting on the owner, then **Progress** (the stages, then the checkpoints, with the current one's tasks), then **Activity**, with **Open chat** at the top. Its labels are shown too, and tapping one filters the page to that label.
- **A label's detail:** its goal, the maestro chats that run its work, every item with how far along it is, and the latest activity.
- **The box at the bottom** is only for notes, about the item or label on screen.

### Answers

1. The owner answers as many questions as they like. Each is saved on the page as **Ready** and can still be changed.
2. Nothing happens until the owner tells a maestro, in any words, that they are done. **That message is the only trigger**, and any maestro will do.
3. That maestro collects every ready answer and note, whichever maestro they are for. It saves each to `data/answers/`, pushes, and only then marks it collected on the page. A crash in between leaves it to be collected again under the same id, not lost. If two maestros collect the same answer, the second finds the file already there and moves on.
4. It messages the maestro that runs each item. If that session has clearly ended, the collecting maestro takes the item over and says so.
5. The item's maestro checks that the question is still open at that revision and still true, records the decision, marks the answer used, and acts. An answer already marked used is ignored, so each one is used once.
6. If things changed, it does not act. It asks again as a new revision, quoting what the owner said and what is different.

**Questions are kept fresh while they wait.** A long gap between question and answer is normal. When something a question depends on changes, the maestro updates or withdraws it.

**A note** on an item goes to that item's maestro. One on a label goes to every maestro running work with that label. With several labels chosen, it goes to the maestros running items that have all of them. One left under Everything is for whichever maestro collects it.

### Rules for the page

- It never loses an answer that is saved or half typed, whatever else updates.
- A document it cannot read is hidden with a notice. It never blanks the page.
- It shows when each maestro last wrote, so that a dead one is visible.
- It writes only answers. Everything else on it comes from the record.

A future web app reads the same JSON from git and writes answers to the same place. It needs nothing from the artifact.

## How lead-plan fits

A lead plan is the most common kind of child. lead-plan keeps its rules, with these changes:

- **The Status line gains `Stage:`** (plan, approved, build or review). Before the plan file exists the stage is Design, which the maestro knows from the planner's messages. Merged is read from the host. This, the Checkpoints table and the Progress log are what the page's Progress shows. Once there is a plan they are taken from it, never set separately. The owner's current tracker shows why: a card says "merged" while its steps still say Build.
- **`CHECKPOINT` is also sent to a maestro.** Today only a watching session gets it.
- **The design stage runs under a maestro.** Today lead-plan skips its brainstorm there and settles the brief with the parent. Now, when the intent is not agreed yet, the planner brainstorms with the owner in its own chat. The page shows it as waiting on the owner, with a link to that chat.
- **Its approvals become questions on the page:** the design, the choice of execution graph, and each decision the plan only assumed. The stage is Approved when all of them are settled, and only then does the lead start.
- **"Under a maestro" is rewritten** for the new messages, roles and runners. Planner and lead stay separate sessions.

## Merging

The rules are shared with every other skill, in the `landing.md` that [the Check design](2026-12-24-check-rework.md) describes. In short:

- A review by someone who did not build it, on the exact head commit: `/spx:gauntlet` by default, or the short four-lens review for small changes. Changes to migrations, sign-in, privacy or money always get the gauntlet. A visual change is looked at before it merges.
- The head contains the current main branch, its checks are green, and no unexpected files are in it.
- The merge names the full commit, so that the host refuses it if the head moved.
- **A merge of main into the branch does not start over.** The review and the owner's yes both still hold if that merge touched none of the pull request's own files and the checks are green on the new head. If it did touch them, the change is reviewed again and the owner is asked again.
- **Who decides** is a rule per repo, `merge = "ask"` (the default) or `"on-go"`. With `ask`, it is a question on the page.
- Two failed reviews for the same kind of problem stop the item and go to the owner.

## What changes in the plugin

- `skills/maestro/` is replaced: `SKILL.md` (about a page), `memory.md`, `page.md`, the page template, the check for the record, and one short brief shape in place of five. `ledger.md`, `run-card.md`, `messages.md`, `device.md` and `briefs/` go.
- `SKILL.md` stays under 1,000 words, and `scripts/check.mjs` enforces it.
- Maestro stays owner-only (`disable-model-invocation`), because nothing but the owner starts one.
- `/spx:configure` sets up a workspace. In the catalog, the `maestro` section keeps `checkin_minutes`, gains `page` and loses the rest, and a `roles` section is new. A project repo's own `spxmode/` stays for the other skills.
- `gauntlet`, `review-loop`, the start-up guide and the README follow. There is no migration for old settings: an old key is named and ignored.
- Scenarios S03, S04, S06, S08, S16 and S24 test the old maestro and are retired or rewritten. S09 is updated. New ones cover: overlapping work, taking over, collecting for another maestro, a stale answer, an answer collected twice, a question that must not stop other work, and a decision made in a child's chat.

## Prove first

Each of these is an assumption the design rests on. They are tested with throwaway pieces before the build starts.

| | Assumption | If it fails |
|---|---|---|
| P1 | Several sessions can write one page's data from files, and read what the page saved | One maestro writes the page for all, from git |
| P2 | A cloud session can push to the workspace's main branch without asking each time | The record lives on one fixed branch named `record` |
| P3 | A child started in a project repo has the plugin, and does not depend on the workspace | The brief carries the rules it needs |
| P4 | A maestro can see that a child is stuck on a permission prompt | The page marks a child that has gone quiet, with its chat link |
| P5 | A new session can read and message the old one's children | It reads their branches and starts replacements |
| P6 | One runner from another vendor can be started, read and stopped | It is left out, and roles use the built-in runners |

## Order of the build

1. The proofs above.
2. The workspace, the record, roles, `landing.md`, the maestro itself and the lead-plan changes, used from chat alone. Until the page exists, its questions are asked in chat.
3. The page.

Step 2 is useful without step 3, so the owner can run real work on it early.

## Left to the builder

- The exact fields of each document, as long as the check covers them and the page and git share them.
- The check's language (the repo's other scripts are Node).
- How long a finished item stays on the page.
- The wording of briefs and messages.

## Calls made by the author, for the owner to check

The owner has not said these. Each is a proposal.

1. **Merging asks first** unless a repo's rules say otherwise. Today's maestro merges by itself after a clean gauntlet. A yes survives an unrelated merge of main, so the owner is not asked twice for the same change; today that needs a whole new gauntlet.
2. **Builders start in the project repo**, not in the workspace with the project added. It keeps the owner's private rules out of a builder's reach, and the owner's "add repo" idea still covers a child that needs several.
3. **Naming a runner in the settings is permission to use it**, with no question each time.
4. **Spend limits and work on the owner's own computer are dropped** for now.
5. **Memory is pushed straight to main** in the workspace, without pull requests.
6. **Taking over from a quiet maestro needs the owner's yes.** One that has clearly ended does not.
7. **No blocking question dialogs** in a maestro. Questions appear on the page and at the end of its message.
8. **What the owner says in a child's chat settles that item only.** Merges, new work and new runners still need the page or the maestro's own chat.
9. **Rules stay in Markdown** (`CLAUDE.md`, `repos/`, `runners/`). Only state is JSON.
10. **Labels are flat**, and the maestro proposes them.
