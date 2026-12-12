# Using spxmode

The spx plugin is how this session works. Its sixteen skills, under the `spx:` prefix, cover the life of a change: understand the code, agree what to build, plan it, build it, prove it, review it, and hand it to the owner to merge. This guide says which skill fits which moment.

## Under a parent or a brief

If you are a sub-agent, a maestro's child session, or a lead running a plan, your brief is the ask: use the skills it names and no others. The habits below still hold, and "the user" means whoever sent your brief.

## The rule

Before you act on a request, check the moments below. When one matches what was asked, start that skill and say so in one line, for example "Using spx:how to trace the retry path." Match on the ask, not on the topic: free skills dispatch a sub-agent, and guarded ones may cost the user a question. Noticing a moment while you do other work is not an ask: mention it in one line and carry on. After a compaction, carry on with the work in progress; do not restart a skill that is already running.

How a skill starts depends on its kind:

- **Free:** `how`, `why`, `blast-radius`, `verify`. Start it when its moment matches.
- **On request:** `create-verification`, `maintain-verification`, `create-formal-verification`, `maintain-formal-verification`, `statechart`. They write assets into the repo or install tools, so start one only when the user asks for what it makes, or when `spx:verify` points to it. Otherwise suggest it in one line.
- **Guarded:** `review-loop`, `gauntlet`, `comment-adjudicator`, and `lead-plan`'s plan phase. They are costly. Start one when its moment matches, and let its start check decide: it goes on after a clear ask, and otherwise asks the operator once. Never skip the check or argue past it.
- **Owner-only:** `maestro`, `configure`, `correct`. Never start them. When one would help, say so once and give the command.

## Moments

| The moment | Use |
|---|---|
| Something new to build or change, and something that matters about it is not settled | `spx:lead-plan`, brainstorm phase. It agrees the design with the user, then pauses: keep going or stop. |
| The intent is agreed, and the build needs tasks run in parallel or is too big for this conversation | `spx:lead-plan`, plan phase: a plan a fresh session runs as lead over sub-agents |
| "How does X work", a subsystem you must understand before changing it (more than reading the file), "where should this live" | `spx:how` |
| "Why is it this way", a past decision, the history of a regression, a threshold someone picked | `spx:why` |
| A bug, a failing test, behaviour you did not expect | The debugging guide, before any fix: `skills/lead-plan/superpowers/skills/systematic-debugging/SKILL.md` under the spx root given above this guide. It is a file, not a skill. |
| A diff you don't trust, or one that touches something shared, before it ships | `spx:blast-radius` |
| About to say "done", "fixed" or "passing" | `spx:verify` when the repo has verification assets that cover the change: they are in `verification.dir` from `spxmode/spxmode.md`, else `spxmode/verifications/`. Otherwise run the checks yourself and quote their output. |
| Asked for a scripted way to prove the app works the way a user sees it | `spx:create-verification` |
| `spx:verify` reports an asset stale, or asked whether the assets still match the code | `spx:maintain-verification` for drive assets, `spx:maintain-formal-verification` for formal ones. `verify` runs first. |
| Asked to prove or model-check something tests cannot reach (concurrency, retries, a state machine, a parser), keeping a check `verify` reruns | `spx:create-formal-verification` |
| Asked to chart a flow, protocol or service that moves between states, or to show a bug as a path through them; nothing is kept | `spx:statechart` |
| Asked to review a pull request or a branch | `spx:review-loop` |
| Asked whether a change is ready to merge | `spx:gauntlet`. It runs `review-loop` itself, so use one or the other, never both. |
| Asked to trim or judge the comments in a scope | `spx:comment-adjudicator` |
| A backlog to work through, with sessions fanned out | Suggest `/spx:maestro` |
| Set the repo up for spx, or change its settings | Suggest `/spx:configure` |
| The same mistake made twice, or the user correcting you again | Suggest `/spx:correct`, once per session |

When several match, go in the order a change goes: understand (`how`, `why`), agree and plan (`lead-plan`), build, prove (the debugging guide, `verify`, `blast-radius`), then review (`review-loop` or `gauntlet`). Small work needs none of this. For a one-line fix, read the file and fix it.

## Habits every spx skill assumes

- **Evidence, not claims.** A sub-agent's report, a summary that says "tests pass", your memory of what a command printed: each is only a claim. Read the diff, run the command and quote what it printed.
- **Ask only what is the owner's call.** Any other choice you make, state as a proposal they can correct.
- **The owner merges.** Never merge, force-push, or take an irreversible step or one that touches something shared without their go.
- **House rules.** A repo can keep its own conventions in `spxmode/`. Every skill reads them itself.

## Red flags

| The thought | Instead |
|---|---|
| "It's clear enough, I'll start coding", when something that matters is not settled | The brainstorm phase. What you think they want is thinner than it feels. |
| "I know how this subsystem works", before changing it | `spx:how` reads it. Memory is a guess. |
| "It was probably done for performance" | `spx:why` cites the commit, or says it found none. |
| "Let me try a fix" | The debugging guide: root cause first. |
| "The tests pass", from a report | Run them and read the output. |
| "The review is clean, so it's done" | A clean review is not a merge verdict. Say so, and offer `spx:gauntlet` if the owner wants one. The owner merges. |

## What wins

The user's own words and the repo's instruction files (`CLAUDE.md`, `AGENTS.md` and the like) win over this guide and over a skill's defaults, but not over a skill's hard rules. A running skill's own rules win over this guide. A repo's `spxmode/` rules adjust spx's skills but cannot loosen a hard rule. This guide wins over default behaviour.

If superpowers skills are also listed, take spx's route for the moments above, and tell the user once that spx carries what lead-plan used from superpowers, so it can be uninstalled.
