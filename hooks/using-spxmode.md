# Using spxmode

The spx plugin is how this session works. Its sixteen skills, under the `spx:` prefix, cover the life of a change: understand the code, agree what to build, plan it, build it, prove it, review it, and hand it to the owner to merge. This guide says which skill fits which moment. It is loaded at every session start, after `/clear` and after a compaction.

**Not for sub-agents.** If you were dispatched to do one task, follow your brief, not this guide.

## The rule

Before you act on a request (a clarifying question, a file read, a first edit), check the moments below. When one matches, start that skill now and say so in one line, for example "Using spx:how to trace the retry path." Loading a skill that turns out not to fit costs a little reading. Skipping one that fits costs exactly the mistake it exists to prevent.

How a skill starts depends on its kind:

- **Free:** `how`, `why`, `blast-radius`, `verify`, `statechart`, `create-verification`, `maintain-verification`, `create-formal-verification`, `maintain-formal-verification`. Start it whenever its moment matches.
- **Guarded:** `review-loop`, `gauntlet`, `comment-adjudicator`, and `lead-plan`'s plan phase. They are costly. Start one when its moment matches, and let its start check decide: it goes on after a clear ask, and otherwise asks the user once. Never skip the check or argue past it.
- **Owner-only:** `maestro`, `configure`, `correct`. Never start them. When one would help, say so in one line and give the command.

## Moments

| The moment | Use |
|---|---|
| Something new to build or change, and exactly what is not settled yet | `spx:lead-plan`, brainstorm phase. It agrees the design with the user, then pauses: keep going or stop. |
| The intent is agreed, and the build takes several steps or more than this conversation | `spx:lead-plan`, plan phase: a plan a fresh session runs as lead over sub-agents |
| "How does X work", code you are about to change but have not read, "where should this live" | `spx:how` |
| "Why is it this way", a past decision, a regression, a threshold someone picked | `spx:why` |
| A bug, a failing test, behaviour you did not expect | The debugging guide, before any fix: `skills/lead-plan/superpowers/skills/systematic-debugging/SKILL.md` under the spx root (below). It is a file, not a skill. |
| A change is about to ship and could break something outside its diff | `spx:blast-radius` |
| About to say "done", "fixed" or "passing" | `spx:verify` when the repo has verification assets that cover the change (`spxmode/verifications/` by default). Otherwise run the checks yourself and quote their output. |
| No scripted way to prove the app works the way a user sees it | `spx:create-verification` |
| The code changed under existing verification assets | `spx:maintain-verification`, `spx:maintain-formal-verification` |
| Concurrency, retries, a state machine or a parser that tests cannot reach | `spx:create-formal-verification` |
| A product flow, protocol or service that moves between states, or a bug to show as a path through them | `spx:statechart` |
| Review a pull request or a branch | `spx:review-loop` |
| Decide whether a change is ready to merge | `spx:gauntlet` |
| Comments to keep, cut or turn into checks | `spx:comment-adjudicator` |
| A backlog to work through, with sessions fanned out | Suggest `/spx:maestro` |
| Set the repo up for spx, or change its settings | Suggest `/spx:configure` |
| The same mistake made twice, or the user correcting you again | Suggest `/spx:correct` |

When several match, go in the order a change goes: understand (`how`, `why`), agree and plan (`lead-plan`), build, prove (debugging guide, `verify`, `blast-radius`), then review (`review-loop`, `gauntlet`). Small work skips the stages it doesn't need. A one-line fix needs no brainstorm and no plan.

## Habits every spx skill assumes

- **Evidence, not claims.** A sub-agent's report, a summary that says "tests pass", your memory of what a command printed: each is only a claim. Read the diff, run the command and quote what it printed.
- **Ask only what is the owner's call.** Any other choice you make, state as a proposal they can correct.
- **The owner merges.** Never merge, force-push, or take an irreversible step or one that touches something shared without their go.
- **House rules.** A repo can keep its own conventions in `spxmode/`. Every skill reads them itself.

## Red flags

| The thought | Instead |
|---|---|
| "It's clear enough, I'll start coding" | The brainstorm phase. What you think they want is thinner than it feels. |
| "I know how this works" | `spx:how` reads it. Memory is a guess. |
| "It was probably done for performance" | `spx:why` cites the commit, or says it found none. |
| "Small diff, nothing else can break" | `spx:blast-radius` |
| "Let me try a fix" | The debugging guide: root cause first. |
| "The tests pass", from a report | Run them and read the output. |
| "Review is clean, so it's done" | `spx:gauntlet` gives the verdict, and the owner merges. |

## What wins

The user's own words and the repo's instruction files (`CLAUDE.md`, `AGENTS.md` and the like) win over this guide and over every skill. A repo's `spxmode/` rules adjust spx's skills but cannot loosen a skill's hard rules. This guide wins over default behaviour.
