---
name: blast-radius
description: "Find what a change could break somewhere else before it ships, beyond the diff, and prove the one fact it's safe because of by running real code instead of writing it up. Use for 'blast radius of X', 'what could this break', or reviewing a small diff you don't trust."
---

# blast radius

**House rules.** If the repo has `spxmode/spxmode.toml`, read it, and read `spxmode/blast-radius.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

Finds what a change breaks somewhere else, before it ships. Companion to /spx:how and /spx:why.

**How this runs.** Do not do this work in the main conversation. Write a brief that stands alone: what was asked, the context from this conversation the worker needs, and each setting's resolved value. Dispatch the `spx:blast-radius-worker` agent with it and relay its report. If the worker returns a question for the user, ask it, then dispatch again with the answer. If you are already running inside a subagent, do not dispatch: read the worker file and follow it here. The worker file is `agents/blast-radius-worker.md` under this plugin's root, which is two levels above this skill's base directory.

**Unproven:** ported from pstack and not yet run in this form.

## What the brief carries

- What to assess: the diff, branch or PR, or the change the user describes. Name it exactly.
- Why the user is worried, if they said.
- Whether the change is big or wide, so the worker knows to ask a second model.
- Anything from this conversation about how the code runs or ships.

Relay the worker's writeup, with the one safety fact either proven or marked unproven.
