# maestro, rebuilt: one main chat, one session per story, one page (2026-12-22, rewritten 2026-12-24)

Status: waiting for the owner's approval.

This replaces today's `plugins/spx/skills/maestro/` and the maestro section of [the first design](2026-12-02-spxmode-design.md). It serves the goal in [the stack map](2026-12-24-spxmode-stack.md). The longer first version of this design is in git history. Project names in examples are invented.

## Intent

The owner wants to "speak to as little concurrent sessions as possible", see all work in flight on one page, and answer open questions there in a batch. They found today's maestro and the first version of this design over-complicated.

Four decisions by the owner shape it:

- **The main chat owns the state.** "The session owning the work should actually message pass updates back and the main chat owns updating the workspace state", so that writes do not collide and the main chat is never stale (2026-12-24).
- **A clean workspace is a P1.** Keeping the tree of sessions in order and archiving what is finished is part of the job: no "stale sessions that finished days ago lingering".
- **Labels, not maestros under maestros,** group the work.
- **Their message is the only trigger** for acting on answers.

## Goals

- G1. One chat is enough to steer everything.
- G2. The page is right, and shows where every story is.
- G3. The main chat's context stays small, however much work is running.
- G4. The main chat can be lost and replaced.
- G5. Work that can progress always keeps moving.
- G6. A finished session leaves the sidebar the same day, at every level of the tree, and no unsaved work is lost by it.

## Non-goals

- The owner's own web app, live chat inside the page, and starting work from the page.
- Work on the owner's own computer, and spend tracking.

## Anti-goals

- The skill grows back into a rulebook. Today's is over 10,000 words.
- An answer the owner saved is lost, used twice, or acted on after it went stale.
- One waiting question holds up unrelated work.
- The owner has to tidy the sidebar by hand.
- The owner's private ways of working end up in a project's repo.

## Approaches

**A. Every story's session writes to the page itself.** The main chat carries less, but several sessions write at once, and the main chat does not know what the page says. The owner rejected it.

**B. The main chat is the only writer (chosen).** Story sessions send it short updates. Nothing collides, and the chat, the files and the page always agree. The cost is that every update passes through the main chat, so updates have to be few and short.

## The shape

```
owner ── main chat ──┬── story session ── its own agents
          (maestro)  ├── story session ── its own agents
              │      └── story session ── its own agents
              ▼
      workspace files ──► the page
```

| Word | Means |
|---|---|
| **Main chat** | A session with `/spx:maestro` turned on |
| **Story** | One piece of work that can be finished by itself |
| **Story session** | The one session that holds a story now, and speaks for it |
| **Label** | An epic, a theme or a project. A story can have several |

### The main chat

It agrees the work with the owner, starts a session for each story, keeps the state, brings questions to the owner and passes answers back. **It does no work and no investigation itself.** To learn something, it asks a story session or starts a short-lived agent.

### Story sessions

A story session takes its story along the whole sequence: plan, build, test, review, verify, approve, merge and deploy, and production checks where the repo has them. It delegates in turn, so that its own context lasts too. Its builders and reviewers report to it, never to the main chat.

A story may pass from one session to the next, such as from a planner to a lead. The session that holds it starts the next and tells the main chat. From then on, the new one speaks for the story.

The owner can open any story's chat and talk there.

## Updates

A story session messages the main chat only when:

- the story moves to another step, or finishes a checkpoint;
- it needs the owner, or something else blocks it;
- the owner decided something in its chat;
- it is done.

```
UPDATE family-db
step: build
now: Moving old data
checkpoints: 1 of 3
open sessions: <the lead's id>, <a reviewer's id>
decided: <the owner's words, when they settled something here>
```

- The first word is `UPDATE`, `QUESTION`, `BLOCKED` or `DONE`.
- **Each update gives the story's whole position,** not only what changed. A lost or late one does no harm: the next one corrects it, and an older one is ignored.
- A few lines at most. Detail goes in the plan or the pull request, and the update links to it.
- No progress chatter. The main chat checks on a session only when it has been quiet for `checkin_minutes`.
- **A session that has died is replaced.** If it does not answer and is not working, the main chat starts a new one from the story's file, plan and branch. If the change is already merged, the new one starts at following the deploy.

**What the main chat does with one:** writes the file, copies it to the page, and moves on. It tells the owner only when something needs them, something finished, or the plan changed. When the owner asks how things are going, it reads the files, not its memory.

## The state

In the owner's private workspace repo, next to the ways of working ([the stack map](2026-12-24-spxmode-stack.md) has its layout):

```
state/stories/<id>.json
state/questions/<id>.json
state/labels/<id>.json
```

- **A story:** title, labels, step, what is happening now, checkpoints, links (chat, plan, pull request), who holds it, every session still open under it, the merged commit, whether it has the repo's turn, when a second look is due, a short log, and the time of its last update.
- **A question:** its story, the choices, what the session recommends, what is waiting on it, the chat that the owner must open to answer it (if any), and later the answer in the owner's words. An answered question is the record of that decision.
- **A label:** its name and a one-line goal.

**Only the main chat writes these.** It saves the file, pushes it, and copies the same file to the page. If the page and the files ever differ, the page is written again. The page writes one thing of its own: the owner's answers and notes, which the main chat reads and then saves here.

maestro needs a workspace, and offers to set one up.

## The page

[The mockup](2026-12-22-maestro-status-page.html) sets the look: counts at the top, a round filter button beside them, the label chooser as a sheet from the bottom, items that open for detail.

- **A section of open questions comes first.** Every question waiting for the owner is there, whichever story it is from: the recommendation, what is waiting on it, the choices, and a box for the owner's own words beside them.
- **Progress uses the owner's sequence:** plan, build, test, review, verify, approve, merge and deploy, check production. Each story shows where it is on that line. A repo that deploys nothing ends at merge, and work that is not a change to code can have steps of its own.
- **Stories by status:** Blocked, In progress, Up next, Done. A switch groups them by label instead. A story sits under its first label. By status, a story that waits only on the owner is shown as its question, not twice.
- **The filter** takes any number of labels and shows the stories that have all of them.
- **A story's detail:** its open questions, its progress with checkpoints, its latest activity, how many of its sessions are open, and a link to its chat.
- It never loses an answer that is saved or half typed, and shows when it was last updated.

### Answering

1. The owner answers as many questions as they like. Each is saved, and can still be changed.
2. They tell the main chat, in any words, that they are done.
3. It reads all the answers, checks that each question still stands, saves them, and sends each to its story.
4. If something changed while a question waited, it asks again and says what is different.

Each answer is used once. A question is updated or withdrawn when the facts behind it change. The main chat never opens a blocking question dialog, because that would stop updates from arriving.

## Approvals and merging

- **What the owner says in a story's chat settles that story's own matters.** Approving a merge, starting new work or using a runner that is not in the settings needs the main chat or the page.
- **Merging follows the `release-and-check` skill** ([rules](2026-12-24-check-rework.md), [deploying and production](2026-12-24-verify-and-release.md)). Where a repo asks first, the main chat merges once the owner says yes, because the yes was given there. One yes covers a whole stack: the main chat merges it from the bottom up, and the story session prepares each PR and says when it is ready. Where a repo is set to `on-go`, the story session merges by itself and reports it.
- **What a session reports is a claim.** Before a merge, the main chat checks the short facts itself: the commit, its checks and the verdict.
- **After the main chat merges,** it tells the story session at once, with the commit. If anything is left (deploying, production checks), the story session carries on. If not, the story is closed (*Keeping the tree clean*).
- **Merges take turns.** Every story session asks the main chat for its turn before merging, `on-go` included. One story at a time has a repo's turn, until its merge is live, or checked if it was risky. This needs nothing from the owner.
- A refused permission is shown to the owner with a link to that chat, never worked around.

## Keeping the tree clean

**Whoever starts a session closes it,** as soon as its result has been used, not at the end of the story:

| Session | Closed when | By |
|---|---|---|
| A builder's chunk | Its work is merged into the story's branch | The story session |
| A reviewer | Its verdict is in, its fixes are pushed, and the owner has answered anything that points to its chat | The story session |
| A planner, or a lead that handed over | The next session has confirmed that it has started | The session that took over |
| The story session | The story is done or dropped | The main chat |
| An old main chat | The new one has taken over | The new main chat |

**Closing a story.** The story session closes everything under it and sends `DONE`. The main chat then checks that nothing is left under it, and archives from the bottom up, the story session last. Archiving a session does not archive the ones it started, so each level is checked.

**Without a maestro,** the chat where the owner planned is theirs, and is never archived for them. The lead reports to it when everything is done, and that chat then archives the lead.

**Before a session is archived:** it is not working, everything it made is pushed, and no open question points to its chat. When that holds, it is archived without asking. An archived session can be opened again; work that was never pushed cannot be got back.

**The sweep** catches what was missed: a crash, a session that never reported, a child whose parent is already gone. It runs when maestro is turned on, when the last open story closes, and once a day while the main chat has work.

- It looks for sessions whose story is closed, or that no open story lists, and archives those that pass the checks above. **A session listed under an open story is never swept,** even when the one that started it is gone.
- One that cannot be archived safely becomes an open question, with the reason and a recommendation. It never just stays there.
- Sessions the owner opened themselves are never archived without asking. Those idle for a week are offered together, as one question.
- **A short-lived agent does the listing** and returns only what needs attention. Listing about 75 sessions takes a large share of a chat's context, which is what the main chat has to protect.

Every session is named and tagged with its story, such as `family-db · review`, so that a stray can be traced even when its parent is gone. For another vendor's agents, the runner's page says how to stop and close one.

## Roles

```toml
[roles]
planner  = "cloud-session"
builder  = "cloud-session"
reviewer = "cloud-session"
explorer = "sub-agent"
```

`cloud-session` and `sub-agent` are built in. Any other name points to `runners/<name>.md`, which says how to start, message, read and stop it. A repo's page can choose differently. Naming a runner here is agreement to use it. If one cannot start, the owner is asked. A runner that cannot send messages is read by the session that started it, which reports for it.

A sub-agent is for short work whose result comes straight back. Anything longer is a session.

**Rules reach sessions through their brief.** The main chat puts in the ways of working that apply, marks them private, and says never to commit or quote them. Each session starts in the repo its work is in.

## Replacing the main chat

The owner opens a new session and turns maestro on. It reads the files, looks at each open story's session and branch, corrects what is out of date, tells each session to report to it from now on, and runs the sweep. The same steps serve after a crash, a clear, or a chat that has grown too long. If the old main chat still seems to be alive, it asks the owner first.

**More than one main chat** is possible, such as a coordinator for one project. Each story names the one main chat that writes it, so they still never write the same file. All the open stories in one repo belong to the same main chat, because it gives out that repo's turns. The page shows them all. Whichever one the owner tells "done" reads all the answers, and passes on those for another's stories.

## What changes in the plugin

- `skills/maestro/` is replaced by `SKILL.md`, a page on the state, the page template and one short brief. `SKILL.md` stays under 1,000 words, and `scripts/check.mjs` enforces it.
- maestro stays something only the owner starts.
- `/spx:configure` sets up the workspace. The `maestro` settings keep `checkin_minutes`, gain `page`, and lose the rest. `roles` is shared by every skill.
- lead-plan: under a maestro, the planner brainstorms with the owner in its own chat, and approvals become questions on the page. `UPDATE` takes the place of `CHECKPOINT`.
- Scenarios S03, S04, S06, S08, S16 and S24 test the old maestro and are retired or rewritten, and S09 is updated. New ones cover: a late update that is ignored, a batch of answers, a stale question, a question that does not stop other work, a decision made in a story's chat, a new main chat taking over, a story three levels deep that is closed completely, a session with unpushed work that is not archived, a stray whose parent is gone, two stories ready to merge at once, and a story session that dies after its merge.

## Prove first

| | Assumption | If it fails |
|---|---|---|
| P1 | A session can copy its files to the page, and read the answers saved there | Questions are answered in chat, and the page only shows |
| P2 | A cloud session can push to the workspace's main branch without asking each time | The state lives on a branch of its own |
| P3 | A session started in a project repo has the plugin | The brief carries what it needs |
| P4 | A story session can start the next one, and that one can message the main chat | The main chat starts every session |
| P5 | A new main chat can read and message the old one's sessions | It reads their branches and starts replacements |
| P6 | A session can list and archive sessions that its children started | Each story session has to close its own, and strays become a question |
| P7 | It can be seen that a session is stuck on a permission prompt | The page marks it as quiet, with a link |

Then the build: the state and the main chat first, used from chat alone, then the page.

## Calls made by the author, for the owner to check

1. **Story sessions start their own reviewers and the next session.** The main chat hears only the result.
2. **An update gives the whole position each time,** so that a lost one does not matter.
3. **Merging asks first** unless a repo is set otherwise.
4. **The state is pushed straight to the workspace's main branch,** without pull requests.
5. **What the owner says in a story's chat settles that story only.**
6. **Finished sessions are archived without asking,** except those the owner opened. The sweep runs daily, and a week is the limit for the owner's own idle chats.
