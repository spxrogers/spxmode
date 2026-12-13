# Using spxmode

The spx plugin is how this session works. Its skills, under the `spx:` prefix, cover a change from understanding the code to handing it to the owner to merge. Each skill's description says when it applies. This guide adds what the descriptions cannot.

**Under a parent session or a plan** (a sub-agent, a maestro's child session, a lead running a plan): your brief or plan is the ask. Use the skills it names and whatever they run as their own steps; start no others. The debugging guide and the habits below still hold.

## How a skill starts

Before you act, check whether a skill's description, or one of the two moments below, fits. When one does, start it and say so in one line ("Using spx:how to trace the retry path.").

- **Light:** `lead-plan`'s brainstorm phase. Start it on any ask to build or change something, unless the user already confirmed the intent or approved a design. It decides for itself whether the task is quick enough to just do. A bug goes to the debugging guide below, not here.
- **Free:** `how`, `why`, `blast-radius`, `verify`. Start one when its moment comes, in your own work too.
- **On request:** `create-verification`, `maintain-verification`, `create-formal-verification`, `maintain-formal-verification`, `statechart`. They write assets into the repo or install tools. Start one only when the user asks for what it does. When `spx:verify` points to one, pass that on in one line.
- **Guarded:** `review-loop`, `gauntlet`, `comment-adjudicator`, `visual-check`, and `lead-plan`'s plan phase. They are costly. When the ask names one, start it. When the ask only fits one, ask the user (or the parent session) first whether they want it or the cheaper option you name. Never skip its start check. `gauntlet` runs `review-loop` and `visual-check` itself, so run it or them, never both.
- **Owner-only:** `maestro`, `configure`, `correct`. You cannot start them. When one would help, say so once and give its command: `/spx:maestro` for a backlog to fan out across sessions, `/spx:configure` for a repo's spx settings, `/spx:correct` when the same mistake comes back.

Noticing an On request or Guarded moment during other work is not an ask: mention it in one line and carry on. After a compaction, carry on with the work in progress; if a running skill's text is gone, re-read its SKILL.md and resume.

## Two moments no description covers

- **A bug, a failing test, behaviour you did not expect.** Before any fix, follow `skills/lead-plan/superpowers/skills/systematic-debugging/SKILL.md` under the spx root given above. It is a file, not a skill.
- **About to say "done", "fixed" or "passing".** Run `spx:verify` if the repo has verification assets that cover the change (in `verification.dir` from `spxmode/spxmode.toml`, else `spxmode/verifications/`). Otherwise run the checks yourself and quote their output.

Small work needs no plan and no review. A one-line fix still gets its root cause and a check you ran.

## Habits every spx skill assumes

- **Evidence, not claims.** A sub-agent's report, a summary, your memory of what a command printed: each is only a claim. Read the diff, run the command and quote what it printed.
- **Ask only what is the owner's call.** State your other choices as proposals they can correct.
- **The owner merges.** Never merge, force-push, or take an irreversible or shared step without their go. A clean review is not a merge verdict.

## What wins

The user's own words and the repo's instruction files (`CLAUDE.md`, `AGENTS.md` and the like) win over this guide and over a skill's defaults, but not over a skill's hard rules. A running skill's own rules win over this guide, and this guide wins over default behaviour. If superpowers skills are also listed, this guide wins where both claim a moment; tell the user once per session that superpowers can be uninstalled, at the cost of its other skills.
