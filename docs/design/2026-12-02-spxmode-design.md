# spxmode: design

**Status:** approved by the owner on 2026-12-03; v1 built on this branch. Rulings made during the
build are dated in place.
**Date:** 2026-12-02. **Owner:** spxrogers.

## Intent

spxmode is the owner's own bundle of agent skills: one published Claude Code plugin that holds
how he already runs agents, so every repo of his starts from the same place and none carries its
own fragmented copies.

It was prompted by formalizing the workflow when incorporating components of pstack (Cursor's plugin of agent skills, `cursor/plugins`, MIT, © Lauren Tan).
A session on one of the owner's private projects tried several pstack skills for real: a comment
pass on one package (+309 / −871 lines, judged net positive by an independent reviewer) and a TLA+
model of a queue's delivery lease, which found an ordering bug the database-backed tests had never
hit. The owner wants
those, his established review loop, his orchestration flow and his new plan-execution flow in one
place.

Why now: the same setup has been typed by hand into orchestration runs across 5+ projects, private
and public. review-loop has been extracted and vendored into repos as copies, but is still not
strongly referenced.

## Goals

1. One plugin, `spx`, in one repo and marketplace, `spxrogers/spxmode`. A repo declares the
   marketplace, enables the plugin, and keeps only its house rules locally.
2. Everything lands in the first release. `maestro` and `lead-plan` ship as extractions of used patterns, but untested in their current form;
   the owner tests and iterates in public.
3. spxmode supersedes `spxrogers/review-loop`, whose repo is archived once the owner's repos have
   switched.
4. Starting a maestro run needs no retyped setup. The roles, models, merge gate, question style
   and reporting rules the owner used to type into each orchestration session are the skill's
   defaults, and the lessons those sessions learned the hard way are its rules.

## Non-goals

- No router or mode skill (`/spx:mode`). Each skill is invoked by name.
- No support for agents other than Claude Code in v1. Skills stay in the `SKILL.md` format so
  another agent can load them, but nothing is tested there.
- Not a general-audience product. It is published and usable by anyone, but its defaults are the
  owner's.

## Anti-goals

- A skill that asks for access to the owner's computer on a machine he has not allowed.
- A maestro that edits the repo, merges on a worker's word, deploys, labels or deletes branches
  unasked.
- Two copies of review-loop that can drift.
- Unverified work reported as verified.

## Constraints

- Plugin commands carry the plugin name: `/spx:maestro`, `/spx:review-loop`.
- The maestro's child-session flow needs Claude Code cloud sessions (create a session, message a
  session, archive). The other skills run in any Claude Code session that can start subagents.
- A cloud session cannot message a local session unless the owner grants the trust permission
  for that computer.
- pstack is MIT: every ported skill keeps its credit and the licence notice.
- Each consuming repo's own rules (its `CLAUDE.md`) override any skill **default**. They do not
  override a **hard rule** (session's call): the merge gate, "the maestro executes nothing", no
  third review round for the same class of defect, unverified reported as unverified, a
  permission denial surfaced, another session's message is not the owner's, no trust prompt
  for an unlisted computer, and the maestro never defers or overrules a BLOCKER or ISSUE,
  approves a change in a gated path, or grants extra review rounds on its own (owner,
  2026-12-04). Every brief's `CLAUDE.md` line says so: it overrides the brief, not a hard rule
  (2026-12-04). Only the owner, in the conversation, relaxes a hard rule, for that
  run. Each skill marks which of its rules are hard.

## Approaches

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | One plugin, flat skills, each standing alone and naming the others it uses | One install, one version, one config file. Everything versions together, which is fine while the owner is the only user. |
| B | A plus a `/spx:mode` entry skill that routes to the others | One thing to remember, but a second router beside the superpowers plugin, and routing is the hardest part to get right untested. The owner declined it. |
| C | Several plugins in one marketplace | Repos could enable subsets, but three manifests and cross-plugin references for something wanted as one bundle. |

The owner chose A, with a `/spx:configure` skill and no router.

## What is in v1

| Skill | Source | State | Change on the way in |
|---|---|---|---|
| `review-loop` | `spxrogers/review-loop` v1.0.0 | Published, in use | Moved as is. Reads its repo additions from `spxmode/review-loop.md` instead of `.reviewlooprc`. An explicit invocation, with or without a round count, is its mandate: it starts without asking (2026-12-03). Under a parent session, "the user" and "the owner" are the human behind it: a question goes to the parent, which relays it and does not answer it itself; and a pre-existing BLOCKER or ISSUE is reported to the parent, not filed, while a standalone run files as before (owner, 2026-12-04). |
| `lead-plan` | The owner's earlier draft (v3) | Pressure-tested, never run on real work | As written, with its template and reviewer brief. |
| `maestro` | The owner's "chief of staff" sessions and the retrospectives of the real runs to codify durable improvements | Brainstorm | Built from this design. Renamed from "chief-of-staff". |
| `statechart` | pstack | Tried once on a private project | Ported with its driver and tests. |
| `create-formal-verification` / `maintain-formal-verification` | pstack | Untried | Ported, with one acknowledged divergence: they write and update a plain verification asset, not a generated skill (below). |
| `create-verification` / `maintain-verification` | pstack | Untried | Ported with the same divergence; builds on a repo's existing harness first. |
| `verify` | New | New | Runs verification assets by name, or the ones that cover the current diff. |
| `how` | pstack | Untried | Ported: a read-only worker explores the code and explains how a subsystem works, for a senior engineer new to that area. With `why` and `blast-radius` it completes pstack's trio. |
| `why` | pstack | Untried | Ported; reads the repo's decision records first when `spxmode/spxmode.toml` names them. |
| `correct` | pstack | Untried | Ported. |
| `blast-radius` | pstack | Untried | Ported. A script it writes to measure reach lives in a scratch location and is not left behind: it is a report-only skill (2026-12-04). |
| `comment-adjudicator` | Written on a private project this week as `comment-pass`, after pstack's `no-comments` | Piloted on one package | Renamed (each comment gets a verdict: keep, cut, or turn into a check); made stack-neutral (below). |
| `gauntlet` | New | New | One command that takes a diff or PR through every check and ends in GO, HOLD or NO-GO, or `GO-PARTIAL` or `HOLD-PARTIAL` when a stage was skipped (below). |
| `configure` | New | New | Sets a repo up and changes its settings later (below). |
| `visual-check` | New | New | Added in 0.5.0 (owner, 2026-12-12). Renders what a change built, compares it with the design references the work names, and loops until they match; also the gauntlet's fourth stage (below). |

Ported skills drop their references to pstack's other skills (`poteto-mode`, `arena`, `unslop`,
`architect`) or point at the spx equivalent.

## Where the work runs: invokers and workers

Skills that go off and do big work run in a subagent and report back, so the main session's
context holds the result and not the work (owner, 2026-12-03).

**The rule.** A skill whose product is a report, an asset or a set of edits runs as a worker. A
skill that orchestrates others or converses with the owner stays in the main session.

| Runs as a worker (eleven) | Stays in the main session (six) |
|---|---|
| `verify`, `how`, `why`, `blast-radius`, `statechart` | `maestro`, `lead-plan`, `review-loop`, `gauntlet`, `visual-check` (they orchestrate) |
| `create-verification`, `maintain-verification`, `create-formal-verification`, `maintain-formal-verification` | `configure` (it asks the owner questions) |
| `correct`, `comment-adjudicator` | |

**The shape: a thin invoker and a plugin agent.** Each of the eleven is two files. The skill is a
short invoker that runs in the main session: it resolves the settings, turns what the owner said
into a self-contained brief, and dispatches the worker. The method lives in a plugin agent,
`agents/<skill>-worker.md` (addressed as `spx:<skill>-worker`), which is the only place that
loads it.

This was chosen over the skill format's own `context: fork`. A forked skill sees none of the
conversation, only its text and arguments, so "why did we do it this way?" would arrive with no
"this". An invoker can carry that context into the brief, apply a value given at invocation, and
ask the owner a question before it dispatches.

**Rules that go with it.**

- **Questions come back, not sideways.** A subagent cannot ask the owner anything. A worker that
  hits a decision only the owner can make returns it in its report, and the invoker asks.
- **Decisions before edits.** `correct` runs in two passes: the worker first returns the mistake
  classes it found with a proposed fix for each; the owner picks; a second dispatch makes the
  changes, and only those: CI wiring and the instruction file's rule table are part of a fix only
  when the first pass proposed them, and "run it again each time the operator corrects you" is
  when to rerun the skill, not a standing duty (2026-12-04). Its hard rule says so, as
  `lead-plan`'s and `comment-adjudicator`'s now mark theirs (2026-12-04). `comment-adjudicator`'s worker edits, proves that only comments and strings changed,
  and returns the diff stat and its reviewer's verdict.
- **No pointless nesting.** Subagents nest at most three deep. An invoker that is already running
  inside a subagent runs the method inline, by reading the worker's file, and does not dispatch.
  It finds that file under the plugin's root, two levels above its own base directory, never in
  the repo it works on (2026-12-03).
- **Who may start a skill** (2026-12-03, revised the same day). The flag
  `disable-model-invocation` stays only on skills no other agent runs: `maestro`, `configure` and
  `correct` are started by the owner, with the command. It is dropped wherever another agent is
  expected to run the skill as a step, because the flag made a session answer "run review loop"
  with "you must type the command", and it cannot tell a brief's or a plain-words ask from the
  model's own idea. Those costly skills (`gauntlet`, `lead-plan`, `review-loop`,
  `visual-check` and `comment-adjudicator`) carry a fixed *Start check* paragraph instead, held byte for byte by
  the check script, and a line of their usual asks. They start on a clear ask (the
  owner by name in plain words or as the command, a parent session's brief, another spx skill's
  step), and a by-name ask always starts, whatever the change's size; the size examples in each
  skill's "usual asks" line belong to an ask that does not name it (2026-12-04). In doubt, the session asks the operator once, naming the cheaper option, and waits. The
  operator is the owner, or the parent session when there is one. Skills whose product is a
  report or an asset (`how`, `why`, `blast-radius`, `verify`, `statechart` and the four
  verification skills) start whenever the request fits. A skill that runs another and cannot invoke it reads that skill's
  `SKILL.md` under the plugin's `skills/` folder and follows it. A brief or plan that goes to
  another session names the plugin, `spx`, and gives the sender's plugin root as an absolute path,
  falling back to the installed spx plugin's `skills/<name>/SKILL.md` where that path is absent;
  at kickoff the maestro confirms child sessions will have the plugin (the repo's settings declare
  the marketplace and enable it), and says so on the run card if not (2026-12-03).
- **A worker reports, it does not narrate.** Its reply is the result, the evidence and where it
  is, what could not be done, and any question for the owner.

## `spxmode/`: a repo's house rules

Each repo keeps its own conventions in one folder at the repo root, `spxmode/` (the shape is the
session's call, at the owner's ask for the most agent-efficient form; the owner chose to keep
everything inside the folder):

- **`spxmode/spxmode.toml`**: short. A block of settings in TOML, one `key = value` per line under
  a `[<section>]` table per skill, and nothing else. It was `spxmode/spxmode.md`, `key: value` lines
  under `## <section>` headings, until 0.3.0: settings are structured data, so they take a data
  format with real strings, integers and arrays rather than Markdown that only looked like one
  (owner, 2026-12-12). A clean break: no skill reads or converts the old file, and the repos that
  had one were converted by hand with the release. It holds settings only: a skill finds its
  instruction file below by its name, so no line points at one (2026-12-03). With every setting at its default there is no
  `spxmode/spxmode.toml`, whether or not instruction files exist. Every spx skill reads this file,
  so it stays small.
- **`spxmode/<skill>.md`**: optional, one file per skill, holding that skill's longer
  repo-specific instructions (`spxmode/review-loop.md`, `spxmode/maestro.md`). A skill reads only
  its own file, so a review does not load the maestro's rules and the reverse.

Splitting this way keeps what every skill loads to a few dozen lines, and puts the long prose
(a review's repo-specific angles can run to pages) where only the skill that needs it pays for it.

These files add a repo's conventions; they cannot loosen a skill's hard rules. `.reviewlooprc` is
retired: its content moves to `spxmode/review-loop.md`, and review-loop no longer reads the old
file (a clean break, no fallback).

Settings in v1, by heading: `review-loop` (round budget); `visual-check` (its round budget, 2026-12-12); `maestro` (run-card defaults: work
source and filters, ledger backend, `local_relay` and `trusted_computers`, review depth thresholds,
spending ceiling, models, and `found_defects`, 2026-12-04); `verification` (`existing_harnesses`, and where its verification assets
live); `gauntlet` (the fast and full check commands, and what a GO does); `tools` (whether the repo pins its own Java and TLC); `records` (where decisions
live, for `why`).

**Precedence, for every setting of every skill** (owner, 2026-12-02):

1. What the owner says when invoking the skill, or during the run ("`/spx:review-loop` with 5
   rounds"), or what a parent session's brief gives (2026-12-04). It applies to that run only and
   is never written to the repo's files.
2. The repo's `spxmode/spxmode.toml`.
3. spxmode's default.

A skill says in one line which values came from the invocation. The defaults, and every
setting's allowed values, are in `skills/configure/settings.md`, and every skill's fixed
house-rules paragraph says where that file is, so a skill running on the defaults can read them
(2026-12-03). For the maestro, the kickoff run
card is where a run's overrides are shown and changed.

**Only what differs is written.** `spxmode/spxmode.toml` holds only the settings a repo has changed
from spxmode's defaults. The file every skill reads stays as small as it can be, and a default
that changes in spxmode reaches every repo without an edit. Because the file alone does not show
the full picture, `configure` and the maestro's run card both show every setting in force,
defaults included.

### `/spx:configure`

One skill for a repo's first setup and for every later change (owner, 2026-12-02; it replaces the
earlier `setup`).

- **First run in a repo:** creates `spxmode/`, then walks the options. On any run, first or later,
  an existing `.reviewlooprc` is converted into `spxmode/review-loop.md` (2026-12-03).
- **Later runs:** shows the current values and changes only what the owner picks.
  `/spx:configure maestro` walks one section.
- **The walk:** one question at a time through the question dialog. Each shows the default first,
  marked as recommended, then the other choices with a line on what each means. A "keep the rest
  as they are" choice ends the walk early: the settings not yet asked keep their current values,
  the defaults on a first run (2026-12-03).
- **At the end:** shows the full result once, then writes `spxmode/spxmode.toml`, or deletes it when
  nothing differs from the defaults.

## maestro

A maestro turns one session into the coordinator for one repo. It takes well-defined work from a
source of truth, fans out to workers, answers their questions, relays to the owner only what is
the owner's call, merges behind its own gate and archives workers when done. The owner talks only
to the maestro.

**Kickoff.** `/spx:maestro` reads `CLAUDE.md`, `spxmode/spxmode.toml`, the repo's merge settings and the work
source, then shows a triage list and a one-screen run card of the settings in force. It asks
anything it cannot work out, one question at a time. It starts nothing until the owner gives a go
that names what it covers, and it echoes "starting X, Y, Z".

**Workers** (the brainstorm's run card, kept): the maestro picks per item. Cloud child sessions for
independent builds; in-session sub-agents for reviews and tightly linked plan steps. Outside a
cloud session it has only in-session sub-agents, says so at kickoff, and skips the archive step.
A sub-agent reports through its hand-back, a child session by message.

**Fallback check-in** (from the brainstorm, kept): one sweep every 60 minutes, only while children are
running.

**Defaults** (from the brainstorm's agreed list, unchanged unless noted):

- Roles and models: the maestro runs on the session's own model (`session`, the setting's
  default; 2026-12-04, this line brought into line with the skill); Opus at medium effort builds; Sonnet at high effort
  reviews and tests; Fable at medium effort for investigations, audits, second opinions and stuck
  reviews, falling back to Opus at high effort (owner, 2026-12-03: Fable at high effort costs too
  much to be the default, and some plans have no Fable access). A model setting may list more
  than one choice; the first one the session can use wins, and the run card says which is in
  force.
- The maestro executes nothing in the repo, except an edit the owner explicitly asks it to make.
- The maestro is the only merger, behind a gate: a `gauntlet` GO (or a HOLD the owner has signed
  off) on the exact head commit (for the two light review tiers, a clean light review on that head
  instead: *Review depth*, below, 2026-12-03), that head containing current main (checked by the maestro), a
  file-list check, the PR's own checks green on that commit (it waits for running ones, and asks
  the owner about a failed one; a PR with no checks passes, 2026-12-04), a passed device check
  for an item that needs the device, and a squash with the full expected head SHA.
  The file-list check guards against a merge carrying something the owner did not agree to: his
  go on an item covers the sensitive files its own description calls for; a sensitive file it did
  not call for goes to him, and any other unexpected file goes back to the worker to remove or
  justify. Lockfiles, migrations, dependency manifests and `CLAUDE.md` are sensitive in every
  repo, and `spxmode/maestro.md` adds to them (owner, 2026-12-04). For the risky tier,
  the investigator's second opinion is back on that head with no open finding (2026-12-03).
- Children report by message to their parent session; a final chat reply never arrives.
- Each child is archived once its PR merges or its report is relayed, with its whole tree:
  archiving a session does not archive the sessions it started, so the maestro lists the child's
  descendants, confirms each is finished with nothing left to push, archives from the leaves up,
  the child last, and records them on the child's ledger line. A descendant still working, and
  every session above it, stays open and is reported, never cut off; the finished rest is
  archived. The fallback sweep also finds idle sessions whose
  parent is archived: those under a child of the run are archived the same way, any other is
  reported (2026-12-07, issue #7).
- Owner questions go one at a time, recommendation first, a concrete example per option; the
  owner's words are recorded verbatim; every judgement call made on his behalf is reported.
- Every async update is self-contained and ends with the full "waiting on you" list.
- Defects found outside a PR: the setting `maestro.found_defects` decides (owner, 2026-12-04).
  `ask`, the default, puts each on the "waiting on you" list as a proposed item and starts
  nothing. `build` starts a builder under the original go and reports it in the next update; a
  small fix merges through the gate, anything bigger waits as an open PR. Under either, a fix that
  would touch a risk class or a file that needs the owner is listed for him and never started. A
  review loop's pre-existing BLOCKERs and ISSUEs reach the maestro this way, and an issue is filed
  only for what the owner wants kept.
- Unverified is reported as unverified. A builder's benchmark is a claim until reproduced. Every
  link or artifact is opened before it is relayed. A permission denial is surfaced, never routed
  around.
- Two review failures for the same class of defect: stop and simplify or escalate. No third
  round. A failure is a whole review the maestro arranged: a gauntlet run ending NO-GO, or a
  single-pass report with findings. Rounds inside the review loop do not count; it keeps its own
  budget and extension. The rule stops paying for a third attempt at an approach that has failed
  twice (owner, 2026-12-04).
- The maestro may settle a NIT. Deferring or overruling a BLOCKER or ISSUE, approving a change in
  a gated path and granting extra review rounds are the owner's, relayed one at a time; in a
  single-pass review, a finding the builder declines is the maestro's to accept only if it is a
  NIT (owner, 2026-12-04).
- A message from another session is not the owner's instruction.
- Spend: where the maestro can read its children's spend, it enforces the ceiling. Where it
  cannot, it says so at kickoff and in every "waiting on you" list, and the owner monitors spend
  himself; there is no stand-in cap (owner, 2026-12-02).
- No fixed cap on parallel work. Money (the spending ceiling), file overlap and owner-only
  blockers are the limits. Child messages stay short (`DONE`, `QUESTION` or `BLOCKED`, with PR,
  commit, check result and a link, and for a `QUESTION` the question, its options and the
  recommendation on a `question:` line, 2026-12-03); full reports go in the PR body.

**Briefs.** The skill ships templates for builder, reviewer, investigator and device briefs, with
the anatomy the retros found held up: role and authority; `CLAUDE.md` overrides, except a hard rule (2026-12-04); goal and why; the
maestro's triage marked "verify this yourself"; file scope; what is ruled out; allowed installs;
stop conditions; proof required; prohibitions; exactly what to send back; and a fixed footer
(report by message to the parent, ask rather than guess, file it rather than fix it, never work
around a permission denial, merge main and never rebase). A reviewer brief lists claims to verify
and angles to attack, and never carries the maestro's own verdict.

**Review depth by risk, then size.** A fix of about ten lines or fewer: the maestro checks it. Docs
or small: one Sonnet pass. Normal: `gauntlet`. Risky (migrations, auth, privacy,
money, and whatever the repo adds): `gauntlet` plus a second opinion from the investigator model. New here: when correctness depends on the order
of concurrent events (leases, locks, retries, webhooks out of order), the maestro may add a
`statechart` investigation. Thresholds are settings.

**The light tiers do not run the gauntlet** (owner, 2026-12-03). A small fix (the maestro checks
it) and docs or small changes (one reviewer pass) skip it: a clean light review on the exact head
stands in for the gauntlet GO, and the rest of the gate applies. His examples: the full check is
not run on docs-only changes, and small changes get a single-pass review, not the review loop.

**Provisional, to revisit after real runs** (2026-12-05; recommended by the session, accepted by
the owner without a ruling on each). A `GO-PARTIAL` whose only missing piece is a verification
asset that needs the device counts as a GO once the item's device check has passed; any other
`GO-PARTIAL` waits for the owner's sign-off, like a HOLD. Under a parent session the review loop
files no issue at all: pre-existing, out-of-scope and deferred findings are reported to the
parent. A review loop that runs out of rounds inside a gauntlet is a NO-GO under a parent too,
and more rounds are the owner's call. A single-pass review survives a merge of main that changes
none of the item's own files. When a builder has ended, a fresh one is briefed on the same branch
with the findings. Under a parent, a plan's work branch is the branch the parent's brief gave.

**Risk always wins over size** (owner, 2026-12-04). The light tiers exist so a gauntlet is not
spent on a change that cannot hurt, so a change in a risk class is never a light tier, whatever its
size. "Small" in the second tier has no number: it is the maestro's call, and the tier is shown per
item at triage, where the owner can change it, as he can the route.

**A single-pass reviewer only reports** (owner, 2026-12-04). It never edits. The builder makes the
fixes, and the maestro reads that fix diff itself before the gate; a fix bigger than a small fix,
or one in a risk class, moves the item up to the gauntlet tier. A gauntlet reviewer owns the
branch, because the review loop fixes its own findings and re-reviews them.

**Large planned items: a lead under a maestro.** When an item needs two or more checkpoints, or
tasks that can run in parallel, the maestro runs it through `lead-plan`. Anything smaller gets a
plain builder. With `maestro.source: plans`, a `lead-plan` plan whose review is recorded starts a
lead directly; anything looser is a description and goes to a planner first (2026-12-04). Four
rules make the join work (owner, 2026-12-02):

- **The route is shown at triage, and the owner can change it.** Each item on the triage list is
  marked `builder` or `lead-plan`, with the reason in a few words. The owner can flip either way
  per item ("run 4 as a plain builder", "use a lead for 2"), and his choice wins over the
  threshold.
- **A planner child writes the plan; a fresh lead child runs it.** The maestro does not write
  plans, because that reading belongs in a worker's context. It checks the plan's review is
  recorded, relays the plan's assumed decisions to the owner, and starts the lead only after
  they are confirmed. Confirmed means by the owner: an answer the maestro gave as its own call
  is recorded as assumed, with the maestro named, and relayed before the lead starts
  (2026-12-04).
- **The lead hands over through the maestro.** At its context limit the lead brings the plan up
  to date and sends `BLOCKED` with `needs: hand-over` (2026-12-04: the skills' form, which this line had
  drifted from), stating that everything is committed and
  pushed and giving the head. The maestro first fetches and confirms that head is on the remote;
  if it is missing, it tells the old lead to push, and neither starts the successor nor archives,
  so two leads never write one branch. Only then does it start the successor on the same plan and
  branch, replace the session on the item's ledger line, and archive the old lead (2026-12-03).
- **The lead's "user" is the maestro.** Wherever the plan says to stop and ask the user, the
  lead messages its parent, one question at a time. Its final report is a `DONE` message with
  the PR and head commit, and the full report goes in the PR body. A sub-agent's question
  reaches the owner only through the lead and then the maestro.

The lead still proves each checkpoint, and the maestro still runs its own merge gate on the PR:
two layers, both kept.

### The ledger

One ledger per run, the same fields in every backend: one line per child with six fields
(session, role, item, PR, head commit, state; 2026-12-04, `item` added here to match the skill), the open owner questions, the owner's rulings, and spend against the
ceiling. After a compaction the maestro re-reads the ledger, not its own summary.

| Backend | For | Notes |
|---|---|---|
| `file` | No trace | A file in the session's scratchpad, never in the repo. |
| `issue` | A quick look from a phone | One pinned GitHub issue per run. |
| `artifact` | Dashboard check-ins on larger runs | A Claude artifact page backed by the artifact's own database, so the maestro updates rows instead of republishing. |

The backend is a repo default in `spxmode/spxmode.toml`, overridable per run.

### Device work

The maestro decides at triage whether a run needs the owner's Mac, and batches device checks into
windows ("4 checks ready, about 40 minutes, when can the Mac be up?"). It always knows, and tells
the owner, which session is the branch's one writer at any moment (the ledger's `owns branch`,
2026-12-04: so named to keep it apart from the builder role), and never starts work on a branch
another session owns.

**When an item needs the device, and what that holds up** (owner, 2026-12-04). Only when its
behaviour cannot be exercised in the cloud container: a native mobile screen, hardware on USB. If
the container can run it end to end (a web app, a CLI), that is enough and the item is never
marked; the device is never the default. A marked item does not merge until its device check has
passed: it is a merge-gate condition. The result holds for the last commit that changed the item's
own files, so merging main into the branch needs no new window; the gauntlet verdict is still on
the exact head.

The setting is `local_relay`: how work reaches a session on the owner's own computer.
`trusted_computers` lists the machines where the maestro may raise the trust prompt.

| `local_relay` | How it works |
|---|---|
| `github` (default) | The maestro posts each device task as a new comment on a mailbox issue, pinned to exact commits and carrying the run's id. A cloud session posts as the owner's own GitHub account, so the author check alone is weak: the Mac session acts only on new comments (never an edited one) that carry the run id from the standing prompt, and reports anything else (session's call; unproven). Once per run the owner pastes a short standing prompt into the Mac session: it names the mailbox, says he authorizes the tasks posted there by the expected author, and sets the limits (verify and report, do not decide, message the maestro back when done). |
| `paste` | The maestro writes the prompt; the owner relays it. The fallback. |
| `direct` | The maestro messages a named Mac session, using the trust permission. Off unless that computer is listed as allowed in `spxmode/spxmode.toml` or on the run card. For a listed computer the maestro raises the trust prompt itself, but first asks the owner in the conversation and waits for his yes (owner, 2026-12-02). It never raises the prompt for a computer that is not listed. |

## gauntlet

The owner's standing way of vetting a change, as one command (owner, 2026-12-03): everything
needed for confidence to merge. "Run this change through the gauntlet. Merge on GO." It runs in the main session and each stage is one of the other
skills.

**Stages, in order:**

1. **`fast_check`**, if the repo sets one: a quick command such as a lint. A repo's full suite can
   take a quarter of an hour, so it does not run here.
2. **`comment-adjudicator`**, first on purpose: stale or conflicting comments have stalled
   reviews, and tidy comments save review rounds. Its scope in this mode is the hunks the diff
   changed and their enclosing functions, plus any comment elsewhere in those files that the
   change made false. It still proves only comments and strings changed, comparing each edited
   file with its version at the commit the stage started from, never the merge base, which lacks
   the diff's own code change (2026-12-03); its own independent review and full check are left to
   the stages below.
3. **`review-loop`** to convergence. A gauntlet run is the review loop's explicit invocation and
   mandate: it starts without asking or offering an alternative, and the gauntlet passes its
   target and the request that started it as the mandate (2026-12-03).
4. **`visual-check`**, after the review and before the stages that walk the app (owner,
   2026-12-12). It applies only to UI work that names a design reference; anything else is `not
   applicable`, which is not a failure and not a skipped stage. A gauntlet run is its clear ask,
   and the gauntlet passes its target, the base commit and the request that started the run. Its
   section is below.
5. **`maintain-verification`** (both kinds) for the assets that cover the diff.
6. **`verify`** for those assets, `drive` and `formal`.
7. **`full_check`**, if the repo sets one: its whole suite, once, on the final commit. Like
   `fast_check`, an unset check does nothing: the gauntlet never infers a command. The report's
   row for an unset check says "not set", so a GO never implies a suite ran when none did.

**Stops.** A stage that fails ends the run as NO-GO, naming the stage and the evidence. A
maintain pass that concludes "the asset did not drift, the code has a bug" is a NO-GO. A fix made
after the review (for a failed verification or a red full check) goes back through `review-loop`
as a review of that fix, then `verify` and the full check again; it does not rerun `visual-check`
(owner, 2026-12-12). After two such loops the run stops and reports. A `visual-check` that ends
`not matched` or `regressed` is a failed stage, and its report goes up with the NO-GO.

**Who fixes** (owner, 2026-12-04). The fix loop is for a gauntlet the owner ran: it exists so a
small slip does not cost a whole rerun. Under a parent session the gauntlet never fixes: it returns
NO-GO with the failure, and the parent sends it back to the builder, because the session that
reviews does not write the product code. The review loop inside the gauntlet still fixes its own
findings, under a parent too, and so does the visual check, whose fixes one agent checks at the
end (owner, 2026-12-12). A code bug found by a maintain pass is NO-GO in both cases: the
pass's job is the asset, and it found the code wrong. The report's `fix loops` row appears only
when a fix loop ran: no row means none ran, so a run under a parent, or one that passed first
time, carries no row that reads like a stage with nothing in it (owner, 2026-12-12, issue #26).

**Stage edits are pushed** (2026-12-03). A stage that edits files (`comment-adjudicator`, the
maintain skills, each fix) commits its edits on the target's branch, and pushes them when the
target is a PR, before the next stage starts. `review-loop` and `visual-check` commit and push
their own fixes (`visual-check` pushing by the same PR-only rule), so the gauntlet commits nothing for them. The verdict names the head the stages ran on, pushed
when the target is a PR (2026-12-03).

**Coverage gaps.** A changed area that no verification asset covers is listed in the report with
an offer to run `create-verification`. The gauntlet never creates one itself. A gap is a changed
non-test source path that no asset's `covers` matches, so test files are not gaps (2026-12-03).

**Holds.** A repo lists holds in `spxmode/gauntlet.md`: a label, the paths that trigger it, and
what to show the owner. Examples: a UI hold on the app's screen paths, showing the screenshots
and video the `drive` verifications captured, and the visual check's screenshots and report; a schema hold on the database paths, showing the
migration and what reads the changed columns. A hold never stops the stages from running. It
changes a clean result from GO to HOLD, with the evidence, until the owner signs off.

**Verdict.** One report: each stage with its result and evidence, the coverage gaps, the holds,
and the verdict line. A plain GO promises that every verification asset that covers the diff
actually ran and passed: a covering asset that could not run (a missing secret, no emulator) makes
the verdict `GO-PARTIAL` (or `HOLD-PARTIAL`, or NO-GO as the other rules give). A `visual-check`
that ends `partial` or `could not run` does the same, and is listed under *Not run*; one that
ends `not applicable` leaves the verdict plain (2026-12-12). The one exception is
the comment-adjudicator's proof done by eye where no comparer ships: that stays GO, with its row
marked unverified, because the review loop and the full check run after it (owner, 2026-12-04).
That line is always three tokens, `GAUNTLET
<GO|HOLD|NO-GO|GO-PARTIAL|HOLD-PARTIAL> <full head SHA>` (2026-12-03), so a parent can read it
and check the SHA against the PR's head. On GO it reports "ready" and merges nothing, unless the
repo sets `on_go: merge`, which merges with the method the repo's host settings allow, squash where
there is a choice, passing the full expected head SHA (2026-12-03). Under a maestro it never merges: the maestro does. A target with no PR
is never merged (2026-12-03).

**The PR's own checks.** Some repos gate pull requests with hosted CI, and others run their suite
in the session as `full_check` because hosted minutes are scarce; a repo normally does one or the
other. So the gauntlet also looks at the checks running on the PR's head commit, reports their
state in a row of their own, and before any merge:

- checks still running: it waits for them to finish, for at most an hour (the `pr_check_wait_minutes`
  setting, default 60). Past that it merges nothing, stops waiting, and reports that the checks
  are too slow to wait on, naming the ones still running;
- all green, or none configured: it merges (when `on_go: merge` applies);
- any red: it does not merge. It reports which check failed and asks the owner what to do.

It never merges over a pending or failed check. The maestro, as the merger under it, follows the
same rule.

The owner can skip or narrow a stage at invocation ("gauntlet without review-loop"); the report
says which stages did not run, and a run with a skipped stage is never reported as a plain GO: its
verdict is `GO-PARTIAL`, or `HOLD-PARTIAL` when a hold applies, never "GO (partial)" (2026-12-03).

## visual-check

Added in 0.5.0. Nothing in the gauntlet compared what renders against the design: the review loop
reads code, and `verify` walks the app against the repo's own recipes. `/spx:visual-check
[target]` renders what a change built, compares it with the design references the work names (a
Claude Design, a Figma link, a reference page URL or image files), and loops until they match. It
runs in the main session, on its own or as the gauntlet's fourth stage. The approved design is
`docs/superpowers/specs/2026-12-12-visual-check-design.md`; where this section is shorter, the
spec and the skill's own files hold the detail.

**The rulings.**

- **Where in the gauntlet** (owner, 2026-12-12). Stage 4: after `review-loop`, because the review
  catches the larger code bugs first and its fixes can move the UI; before
  `maintain-verification`, because the maintain and verify stages walk the finished app and
  should walk the UI in its final form.
- **Who reviews the stage's fixes** (owner, 2026-12-12). One read-only agent at the end, never the
  review loop: "it should be a single agent that asserts the before and after of the UI fixes did
  not regress or introduce any new issues or blockers". It is dispatched only when the stage
  made an edit. It gets the commit the stage started from, the final commit, the diff between
  them and both sets of screenshots, and its last line is `REGRESSION: CLEAN` or `REGRESSION:
  FOUND`. On a real finding the main session makes the smallest fix and dispatches it once more.
- **No house-rules file of its own** (owner, 2026-12-12). The skill defines no sections for
  `spxmode/visual-check.md` and depends on none. Whether a change is UI work is the agent's call;
  references come from the work, never from repo configuration, since one repo can carry several
  kinds by workstream; how to launch comes from the repo's existing instructions; viewports come
  from the app and the references; tolerances are sane defaults, "good and great. not pedantic".
  It still carries the fixed house-rules paragraph every spx skill does, because that is how it
  reads its one setting.
- **Rounds and the extension** (owner, 2026-12-12). Three rounds, the `visual-check.rounds`
  setting (default 3, an integer from 1 to 9). When the budget runs out with a BLOCKER or ISSUE
  open, the main session writes a post-mortem and one background judge answers `JUDGE: GO` or
  `JUDGE: NO-GO`. A GO grants exactly one more round, not the review loop's two.

**When it applies.** Two tests, in order, before anything is launched: the change is UI work, and
the work names a design reference. If either fails the result is `not applicable`, at no cost.
Then a reference must open, and the session must be able to launch the app, take screenshots and
dispatch sub-agents; failing those is `could not run`.

**A round.** At most four read-only checkers, one per journey or screen group, launched together.
Each compares the build at the round's commit with the references and reports mismatches as
BLOCKER, ISSUE or NIT, by a rubric of the skill's own. The checker's test is "would the designer
send this back?", not "is every pixel equal?". The main session audits each finding, fixes the
accepted BLOCKERs and ISSUEs, and commits. A NIT never keeps the loop running. A mismatch the
reference cannot settle is not a finding to fix: it awaits the owner's answer.

**Results.** The standalone report's last line is `VISUAL-CHECK <TOKEN> <full head SHA>`.

| Result | Meaning | In the gauntlet |
|---|---|---|
| `matched` | A round had no BLOCKER or ISSUE after the audit, and the regression check was clean or not needed. | The stage passed. |
| `partial` | As `matched`, on the references that opened; at least one could not be opened. | Passed, with the unopened reference under *Not run*: the verdict is partial. |
| `not matched` | The rounds, and the extension if granted, ended with a BLOCKER or ISSUE open; or the judge refused. | A failed stage: NO-GO. |
| `regressed` | The regression checker's second `FOUND` survived the audit; or, once the stage had edited, it could not finish checking its own fixes (a launch one repair did not restore, or screenshots or sub-agents lost). | A failed stage: NO-GO. |
| `not applicable` | The change is not UI work, or the work names no design reference. | Not a skipped stage: the verdict stays plain. |
| `could not run` | No reference could be opened, the app could not be launched, or the session cannot take screenshots or dispatch sub-agents. | Listed under *Not run*: the verdict is partial. |
| `skipped` (gauntlet row only) | The owner said "gauntlet without visual-check". | As any skipped stage. |

**Under a parent session.** As the review loop does, it fixes its own findings, and a question for
the owner goes to the parent. A `not matched` or `regressed` result goes up with its report.

**Not in it.** Judging a design's quality, pixel-diff tooling, accessibility audits beyond what a
reference specifies, and creating, running or editing verification assets.

## lead-plan

As in the owner's draft at v3: one self-contained plan file that a fresh session runs as the lead. The lead
writes no code, dispatches tasks to parallel sub-agents under one of two isolation models, reads
the real diffs, sees every test fail by a one-line break, commits at each checkpoint, and hands
over to a fresh session at half of usable context. `pressure-test.md` comes along as the record of
why each rule is there. It gains one section, "Under a maestro", holding the lead's side of the
four rules above.

**A standalone lead** (owner, 2026-12-04). The plan names a work branch, a slot in the template's
status line that the planner fills in, never the base branch itself. The lead commits checkpoints
there and pushes as it goes. Done is the branch pushed and a PR opened against the base, with the
final report in its body; the lead never merges it. Under a maestro nothing changes. A successor
lead accepts any number of plan-only commits after the last checkpoint commit, and the hand-over
note is committed and pushed with or without a parent (2026-12-04). The skill marks its hard rules:
the lead writes no product code, nothing merges without the owner, and its stop-and-ask points
hold (2026-12-04).

## Verification: assets and a runner

**A divergence from pstack, on purpose** (owner, 2026-12-03). pstack's create skills generate a
repo-local *skill*. That ties the output to one agent harness's skill format and skill directory.
spxmode keeps pstack's method and changes the output and how it is run: a verification is a plain
Markdown **asset** in the repo, and one spx skill, `verify`, runs any of them. An asset is
portable (any agent or person can follow it), reviewable in an ordinary diff, and needs no skill
directory.

**Where they live.** `spxmode/verifications/<name>/verification.md`, with any helper scripts,
models and feature map beside it, and an index at `spxmode/verifications/INDEX.md`:
one line per asset holding its name, kind, `covers` and `use_when`. `verify` selects from the index
alone and opens only the assets it will run, so it never walks the folder. The create and maintain
skills keep the index in step with the assets. A repo can
move the folder with the `verification.dir` setting.

**Front matter**, the same six fields on every asset:

| Field | Holds |
|---|---|
| `name` | The asset's name, equal to its folder |
| `kind` | `drive` (walks the real app the way a user does) or `formal` (a model checked by a tool) |
| `covers` | The paths or globs of the code it verifies; a directory covers everything under it (2026-12-03) |
| `use_when` | One line: the change or doubt that should make someone run it |
| `confirmed_at` | When it was last confirmed to describe the code: a UTC timestamp, such as `2026-12-03T14:05:00Z` |
| `confirmed_at_hash` | The commit it was confirmed against |

**Body.** A `drive` asset has pstack's sections: Launch, Doctor, Drive, Evidence, Cleanup, and a
feature map. A `formal` asset states the property and the harm in one plain sentence each, names
the tool, the bounds and what is left out, gives the one command that runs it, and records a
broken variant the check was seen to catch. It records the tool version it was confirmed with; a
run on another version still runs and says so (2026-12-03).

**The skills.**

- `create-verification` interviews the repo, builds on the harnesses it already has, writes a
  `drive` asset and proves it once end to end before handing it over.
- `create-formal-verification` picks the property where a bug costs most and tests reach least,
  verifies it, and writes a `formal` asset. `statechart` checks a TLA+ model and draws it, with
  the shortest path to each broken rule.
- `maintain-verification` and `maintain-formal-verification` find assets whose `covers` paths
  changed since `confirmed_at_hash`, bring them back in line, and say for each failure whether the
  asset drifted or the code has a bug.
  The hash is exact, but a squash merge can leave it unreachable. When it is, they fall back to
  commits to the covered paths since `confirmed_at`, and say so.
  With nothing selected they report every asset as "not checked", never "clean"; in any run, an
  asset they did not select is reported "not checked" too (2026-12-03).
- **`verify`** runs assets. `/spx:verify a,b` runs the named ones; with no argument it runs every
  asset whose `covers` matches the current diff, and says which it chose and which it skipped. A
  `drive` asset is followed as written; a `formal` one is handed to its tool (`statechart` for
  TLA+). A name missing from the index, or an index line whose file is gone, is reported with a pointer to
  `maintain-verification`; `verify` does not go searching. It reports evidence per asset, names anything it could not run, and never edits an
  asset or the code.

**What replaces a skill's self-announcement.** A generated skill told agents when to use it. Here
the index and each asset's `covers` and `use_when` do that for `verify`, and three skills call
`verify` at the right step: `lead-plan` before calling work done ("use it through its real entry
point"), `gauntlet` as its sixth stage, and `review-loop` when a claim needs a live
check.

## comment-adjudicator

The rule: delete is the default, and a comment stays only if it fits one of three classes: an
invariant nothing enforces; a present-tense fact that would otherwise cause a gotcha; or
agent-efficiency prose that a fresh sub-agent, without the pass's reasoning, confirms is worth its
cost. Named patterns are cut on sight, history is deleted rather than rewritten as "X would
happen", and a doc pointer stays only where the doc is the live source of truth and nothing
enforces the rule. A rule a test or lint enforces is not restated in prose, and the check's
failure message carries the reason. The independent reviewer looks for over-keeping as hard as
for a lost invariant (2026-12-08: the rule was "a present-tense invariant or a reason the code
cannot express", which let passes on a private project keep most of their prose; that project's
owner replaced it with this test, and it moved here as the default). The skill sorts every comment in a scope, moves reasons into
failure messages, greps the whole repo for references into a comment before deleting it, proves
that only comments and strings changed, and gets an independent review on a different model.
A standalone run's full check is the value the owner gives, else `gauntlet.full_check` if the
repo sets it, else none, reported "not set" and never inferred (2026-12-03).
When a rule's check, and so its failure message, lives outside the scope: a diff-scoped run under
a gauntlet edits nothing outside the diff's files, keeps the comment and says so; an owner-scoped
run may edit the check's file and names it. A standalone run leaves its edits uncommitted for the
owner unless asked to commit; a gauntlet commits them itself. Comments noticed during other work
are not an ask: they are mentioned in one line, with nothing started and no question waited on
(2026-12-04).
The worker runs as a sub-agent and cannot dispatch, so it hands its independent review and its
class-3 checks back to the skill: after it returns, the skill (which can dispatch) runs the
reviewer and a fresh class-3 check per comment cut unconfirmed, restores a comment only on a clear
yes, and sends the fixes back to the worker, which re-runs the proof and the full check. A skill
that is itself nested reports both as not done, as before; `scope: diff` is unchanged (2026-12-08:
standalone runs had shipped with no review and every class-3 comment cut unless the caller
noticed). Also (2026-12-08): a comment cut because "a test holds it" is cut only after the rule
is broken in a scratch copy and the check fails, since passes judged that by reading and cut rules
no test caught; the repo's additions reach the worker quoted verbatim, since a paraphrase can
invert a rule; the one-line-copy exception excludes edits to the code the comment sits
on and cross-references to a sibling site; kept comments and rewritten failure messages must be
true (a message for every case it covers), and the reviewer checks both; how a lookup normalizes
keys is a class-2 example; and a Go comment counter (`commentwords`) gives lines and words before
and after.

Stack-neutral in spxmode: the proof step ships a comparer for Go (the one used in the pilot). For a
language with no comparer, the pass says so and reports that step as unverified. The Go comparer
never ignores import paths, struct tags, directives or a cgo preamble, and with `-strings` it lists
every changed string for the worker to check (2026-12-03).

## Tools

spxmode ships its own pinned tools as a supplement: Java (Temurin) and the TLC jar pinned by URL
and sha256, and the chart renderer (Pele) pinned by version, installed outside the consuming repo
on first use. A repo that pins its own (through mise) says so in `spxmode/spxmode.toml` and its pins are used
instead. `tools.java` and `tools.tlc` are independent: a repo can pin one and take spxmode's other,
and the statechart driver learns the repo's choice through the `SPX_TOOLS` environment variable
(2026-12-03). mise is the installer for spxmode's own tools, and the statechart driver runs on Node
22.18 or later, or Bun, as pstack's does. On a machine with neither mise nor a usable runtime the
skill names what is missing and stops; it never installs mise itself (session's call).
spxmode's own repo runs the statechart driver's tests in its own CI, so no consuming
repo hosts or checks that code.

## After v1: migration, by later sessions

**This build ends when spxmode is published** (owner, 2026-12-02). The owner creates the empty
`spxrogers/spxmode` repo. The steps below are not part of it; later sessions migrate each repo.

1. (This build) Build and publish spxmode.
2. Each of the owner's repos: declare the marketplace; write `spxmode/spxmode.toml` (and
   `spxmode/review-loop.md` from `.reviewlooprc` where one exists); delete its vendored copies of `review-loop` and any local skill spxmode
   replaces; run `create-verification` to write the repo's verification assets, which drive the
   harnesses the repo already has. A repo's other local skills stay.

   In the private project that ran the pilot, that means deleting its vendored `review-loop`,
   `comment-pass`, `walk-tester` and `quasi-native-render` skills. Its verification assets
   drive the tooling those two used (a recorded walk of the web app, and a react-native-web
   render of mobile components), which stays. Its own skills `park`, `resume`, `auto-pilot`,
   `deploy-pr-preview` and `upgrade-atlas` stay; whether `auto-pilot` gives way to `maestro` is a
   later question.
3. Archive `spxrogers/review-loop` with a pointer to spxmode.

## Unproven in v1, to be tested in real use

- `maestro` and `lead-plan` in this format end to end.
- The `github` mailbox: whether a local session acts on mailbox tasks after the standing prompt.
  On a public repo the author check carries the weight.
- The `artifact` ledger, and whether a local session can read an artifact.
- How the maestro reads each child's spend to enforce the ceiling.
- Every ported pstack skill except `statechart`.
- `visual-check`, new in 0.5.0 (2026-12-12).

Each is marked unproven in the skill's own text until a real run confirms it.

## Left to the builder

- The exact file layout under each skill, and the wording of each `SKILL.md`.
- The ledger's concrete format per backend, and the artifact page's design.
- The exact setting names in `spxmode/spxmode.toml`, and the wording of `configure`'s questions.
- How ported skills are adapted from Cursor's tool names to Claude Code's.
- The versioning scheme and the CI for the driver's tests.
