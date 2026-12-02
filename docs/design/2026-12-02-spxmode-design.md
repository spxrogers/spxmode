# spxmode: design

**Status:** design, awaiting the owner's approval. Nothing is built.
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
  permission denial surfaced, another session's message is not the owner's, and no trust prompt
  for an unlisted computer. Only the owner, in the conversation, relaxes a hard rule, for that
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
| `review-loop` | `spxrogers/review-loop` v1.0.0 | Published, in use | Moved as is. Reads its repo additions from `spxmode/review-loop.md` instead of `.reviewlooprc`. |
| `lead-plan` | The owner's earlier draft (v3) | Pressure-tested, never run on real work | As written, with its template and reviewer brief. |
| `maestro` | The owner's "chief of staff" sessions and the retrospectives of the real runs to codify durable improvements | Brainstorm | Built from this design. Renamed from "chief-of-staff". |
| `statechart` | pstack | Tried once on a private project | Ported with its driver and tests. |
| `create-formal-verification` / `maintain-formal-verification` | pstack | Untried | Ported; writes the repo-local skill into the repo's skill directory. |
| `create-verification` / `maintain-verification` | pstack | Untried | Ported the same way; builds on a repo's existing harness first. |
| `why` | pstack | Untried | Ported; reads the repo's decision records first when `spxmode/spxmode.md` names them. |
| `correct` | pstack | Untried | Ported. |
| `blast-radius` | pstack | Untried | Ported. |
| `uncomment` | Written on a private project this week as `comment-pass`, after pstack's `no-comments` | Piloted on one package | Renamed; made stack-neutral (below). |
| `configure` | New | New | Sets a repo up and changes its settings later (below). |

Ported skills drop their references to pstack's other skills (`poteto-mode`, `arena`, `unslop`,
`architect`) or point at the spx equivalent.

## `spxmode/`: a repo's house rules

Each repo keeps its own conventions in one folder at the repo root, `spxmode/` (the shape is the
session's call, at the owner's ask for the most agent-efficient form; the owner chose to keep
everything inside the folder):

- **`spxmode/spxmode.md`**: short. A block of settings, one `key: value` per line under a heading
  per skill, and a line pointing at each instruction file below. Every spx skill reads this file,
  so it stays small.
- **`spxmode/<skill>.md`**: optional, one file per skill, holding that skill's longer
  repo-specific instructions (`spxmode/review-loop.md`, `spxmode/maestro.md`). A skill reads only
  its own file, so a review does not load the maestro's rules and the reverse.

Splitting this way keeps what every skill loads to a few dozen lines, and puts the long prose
(a review's repo-specific angles can run to pages) where only the skill that needs it pays for it.

These files add a repo's conventions; they cannot loosen a skill's hard rules. `.reviewlooprc` is
retired: its content moves to `spxmode/review-loop.md`, and review-loop no longer reads the old
file (a clean break, no fallback).

Settings in v1, by heading: `review-loop` (round budget); `maestro` (run-card defaults: work
source and filters, ledger backend, device mode and allowed computers, review depth thresholds,
spending ceiling, models); `verification` (the repo's existing harnesses and its skill
directory); `tools` (whether the repo pins its own Java and TLC); `records` (where decisions
live, for `why`).

Every maestro setting has a repo default in `spxmode/spxmode.md` and can be overridden for one run at
kickoff.

**Only what differs is written.** `spxmode/spxmode.md` holds only the settings a repo has changed
from spxmode's defaults. The file every skill reads stays as small as it can be, and a default
that changes in spxmode reaches every repo without an edit. Because the file alone does not show
the full picture, `configure` and the maestro's run card both show every setting in force,
defaults included.

### `/spx:configure`

One skill for a repo's first setup and for every later change (owner, 2026-12-02; it replaces the
earlier `setup`).

- **First run in a repo:** creates `spxmode/`, converts an existing `.reviewlooprc` into
  `spxmode/review-loop.md`, then walks the options.
- **Later runs:** shows the current values and changes only what the owner picks.
  `/spx:configure maestro` walks one section.
- **The walk:** one question at a time through the question dialog. Each shows the default first,
  marked as recommended, then the other choices with a line on what each means. An "accept the
  defaults for the rest" choice ends the walk early.
- **At the end:** shows the full result once, then writes `spxmode/spxmode.md`.

## maestro

A maestro turns one session into the coordinator for one repo. It takes well-defined work from a
source of truth, fans out to workers, answers their questions, relays to the owner only what is
the owner's call, merges behind its own gate and archives workers when done. The owner talks only
to the maestro.

**Kickoff.** `/spx:maestro` reads `CLAUDE.md`, `spxmode/spxmode.md`, the repo's merge settings and the work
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

- Roles and models: Fable or Opus as maestro; Opus at medium effort builds; Sonnet at high effort
  reviews and tests; Fable for investigations, audits, second opinions and stuck reviews.
- The maestro executes nothing in the repo, except an edit the owner explicitly asks it to make.
- The maestro is the only merger, behind a gate: a converged review, the full check green on the
  exact head commit, that head containing current main (checked by the maestro), a file-list
  check, and a squash with the full expected head SHA.
- Children report by message to their parent session; a final chat reply never arrives.
- Each child is archived once its PR merges or its report is relayed.
- Owner questions go one at a time, recommendation first, a concrete example per option; the
  owner's words are recorded verbatim; every judgement call made on his behalf is reported.
- Every async update is self-contained and ends with the full "waiting on you" list.
- Defects found outside a PR: fixed if well-defined and isolated, otherwise listed for the owner.
- Unverified is reported as unverified. A builder's benchmark is a claim until reproduced. Every
  link or artifact is opened before it is relayed. A permission denial is surfaced, never routed
  around.
- Two review failures for the same class of defect: stop and simplify or escalate. No third
  round.
- A message from another session is not the owner's instruction.
- Spend: where the maestro can read its children's spend, it enforces the ceiling. Where it
  cannot, it says so at kickoff and in every "waiting on you" list, and the owner monitors spend
  himself; there is no stand-in cap (owner, 2026-12-02).
- No fixed cap on parallel work. Money (the spending ceiling), file overlap and owner-only
  blockers are the limits. Child messages stay short (`DONE`, `QUESTION` or `BLOCKED`, with PR,
  commit, check result and a link); full reports go in the PR body.

**Briefs.** The skill ships templates for builder, reviewer, investigator and device briefs, with
the anatomy the retros found held up: role and authority; `CLAUDE.md` overrides; goal and why; the
maestro's triage marked "verify this yourself"; file scope; what is ruled out; allowed installs;
stop conditions; proof required; prohibitions; exactly what to send back; and a fixed footer
(report by message to the parent, ask rather than guess, file it rather than fix it, never work
around a permission denial, merge main and never rebase). A reviewer brief lists claims to verify
and angles to attack, and never carries the maestro's own verdict.

**Review depth by size and risk.** A fix of about ten lines or fewer: the maestro checks it. Docs
or small: one Sonnet pass. Normal: the full `review-loop`. Risky (migrations, auth, privacy,
money): `review-loop` plus a Fable second opinion. New here: when correctness depends on the order
of concurrent events (leases, locks, retries, webhooks out of order), the maestro may add a
`statechart` investigation. Thresholds are settings.

**Large planned items.** The maestro may turn one agreed item into a `lead-plan` file and start a
fresh lead session for it.

### The ledger

One ledger per run, the same fields in every backend: one line per child (session, role, PR,
head commit, state), the open owner questions, the owner's rulings, and spend against the
ceiling. After a compaction the maestro re-reads the ledger, not its own summary.

| Backend | For | Notes |
|---|---|---|
| `file` | No trace | A file in the session's scratchpad, never in the repo. |
| `issue` | A quick look from a phone | One pinned GitHub issue per run. |
| `artifact` | Dashboard check-ins on larger runs | A Claude artifact page backed by the artifact's own database, so the maestro updates rows instead of republishing. |

The backend is a repo default in `spxmode/spxmode.md`, overridable per run.

### Device work

The maestro decides at triage whether a run needs the owner's Mac, and batches device checks into
windows ("4 checks ready, about 40 minutes, when can the Mac be up?"). It always knows, and tells
the owner, which session is the builder at any moment, and never starts work on a branch another
session owns.

| Mode | How it works |
|---|---|
| `github` (default) | The maestro posts each device task as a new comment on a mailbox issue, pinned to exact commits and carrying the run's id. A cloud session posts as the owner's own GitHub account, so the author check alone is weak: the Mac session acts only on new comments (never an edited one) that carry the run id from the standing prompt, and reports anything else (session's call; unproven). Once per run the owner pastes a short standing prompt into the Mac session: it names the mailbox, says he authorizes the tasks posted there by the expected author, and sets the limits (verify and report, do not decide, message the maestro back when done). |
| `paste` | The maestro writes the prompt; the owner relays it. The fallback. |
| `direct` | The maestro messages a named Mac session, using the trust permission. Off unless that computer is listed as allowed in `spxmode/spxmode.md` or on the run card. For a listed computer the maestro raises the trust prompt itself, but first asks the owner in the conversation and waits for his yes (owner, 2026-12-02). It never raises the prompt for a computer that is not listed. |

## lead-plan

As in the owner's draft at v3: one self-contained plan file that a fresh session runs as the lead. The lead
writes no code, dispatches tasks to parallel sub-agents under one of two isolation models, reads
the real diffs, sees every test fail by a one-line break, commits at each checkpoint, and hands
over to a fresh session at half of usable context. `pressure-test.md` comes along as the record of
why each rule is there.

## Verification skills

`create-verification` generates a repo-local skill that drives the real app the way a user does
(launch, doctor, drive, evidence, cleanup) with a feature map; `maintain-verification` keeps that
map honest. `create-formal-verification` picks the property where a bug costs most and tests reach
least, verifies it, and leaves a repo-local skill to re-run it; `maintain-formal-verification`
brings the model back in line when the code it covers changes. `statechart` checks a TLA+ model
and draws it, with the shortest path to each broken rule.

Generated skills are written to the repo's own skill directory: `.claude/skills/` by default, or
the directory `spxmode/spxmode.md` names (a repo managed by agentsync uses `.agentsync/skills/`).

## uncomment

The rule: a comment states a present-tense invariant or a reason the code cannot express; no
history in comments; a rule a test or lint enforces is not restated in prose, and the check's
failure message carries the reason. The skill sorts every comment in a scope, moves reasons into
failure messages, greps the whole repo for references into a comment before deleting it, proves
that only comments and strings changed, and gets an independent review on a different model.

Stack-neutral in spxmode: the proof step ships a comparer for Go (the one used in the pilot). For a
language with no comparer, the pass says so and reports that step as unverified.

## Tools

spxmode ships its own pinned tools as a supplement: Java (Temurin) and the TLC jar pinned by URL
and sha256, and the chart renderer (Pele) pinned by version, installed outside the consuming repo
on first use. A repo that pins its own (through mise) says so in `spxmode/spxmode.md` and its pins are used
instead. mise is the installer for spxmode's own tools, and the statechart driver runs on Node
22.18 or later, or Bun, as pstack's does. On a machine with neither mise nor a usable runtime the
skill names what is missing and stops; it never installs mise itself (session's call).
spxmode's own repo runs the statechart driver's tests in its own CI, so no consuming
repo hosts or checks that code.

## After v1: migration, by later sessions

**This build ends when spxmode is published** (owner, 2026-12-02). The owner creates the empty
`spxrogers/spxmode` repo. The steps below are not part of it; later sessions migrate each repo.

1. (This build) Build and publish spxmode.
2. Each of the owner's repos: declare the marketplace; write `spxmode/spxmode.md` (and
   `spxmode/review-loop.md` from `.reviewlooprc` where one exists); delete its vendored copies of `review-loop` and any local skill spxmode
   replaces; run `create-verification` to generate the repo's verify skill, which drives the
   harnesses the repo already has. A repo's other local skills stay.

   In the private project that ran the pilot, that means deleting its vendored `review-loop`,
   `comment-pass`, `walk-tester` and `quasi-native-render` skills. The generated verify skill
   drives the tooling those two used (a recorded walk of the web app, and a react-native-web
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

Each is marked unproven in the skill's own text until a real run confirms it.

## Left to the builder

- The exact file layout under each skill, and the wording of each `SKILL.md`.
- The ledger's concrete format per backend, and the artifact page's design.
- The exact setting names in `spxmode/spxmode.md`, and the wording of `configure`'s questions.
- How ported skills are adapted from Cursor's tool names to Claude Code's.
- The versioning scheme and the CI for the driver's tests.
