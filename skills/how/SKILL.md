---
name: how
description: "Use for \"how does X work\", code walkthroughs before changing something, and placement / ownership / layering questions (\"where should this live\", \"which package owns this\", \"is this the right layer\"). Explains subsystem architecture, runtime flow, onboarding mental models. Use /spx:why for motivation."
---

# how

**House rules.** If the repo has `spxmode/spxmode.toml`, read it, and read `spxmode/how.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

Explains how part of the codebase works, as an architectural explanation for a senior engineer.

**How this runs.** Do not do this work in the main conversation. Write a brief that stands alone: what was asked, the context from this conversation the worker needs, and each setting's resolved value. Dispatch the `spx:how-worker` agent with it and relay its report. If the worker returns a question for the user, ask it, then dispatch again with the answer. If you are already running inside a subagent, do not dispatch: read the worker file and follow it here. The worker file is `agents/how-worker.md` under this plugin's root, which is two levels above this skill's base directory.

**Unproven:** ported from pstack and not yet run in this form.

## What the brief carries

- The user's question, in their words, and the area it concerns.
- Your reading of the scope if it is ambiguous. State it; the user can redirect.
- Anything from this conversation that says what "this" refers to.

Present the worker's explanation. Light edits for clarity or context from the conversation are fine. Do not substantially rewrite it.
