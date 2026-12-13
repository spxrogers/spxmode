---
name: why
description: "Use for 'why does X work this way', 'why we picked Y', design rationale, regressions, postmortems, or data-backed thresholds. Returns a cited read on decisions and tradeoffs. Use /spx:how for runtime behavior."
---

# why

**House rules.** If the repo has `spxmode/spxmode.toml`, read it, and read `spxmode/why.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

Answers why something is the way it is, from the record rather than the code.

**How this runs.** Do not do this work in the main conversation. Write a brief that stands alone: what was asked, the context from this conversation the worker needs, and each setting's resolved value. Dispatch the `spx:why-worker` agent with it and relay its report. If the worker returns a question for the user, ask it, then dispatch again with the answer. If you are already running inside a subagent, do not dispatch: read the worker file and follow it here. The worker file is `agents/why-worker.md` under this plugin's root, which is two levels above this skill's base directory.

**Unproven:** ported from pstack and not yet run in this form.

## What the brief carries

- The user's question, in their words.
- What "this" refers to when the question leans on the conversation: the file, symbol or decision. The worker cannot see the conversation.
- The resolved `records.decisions` paths, or that none are set.

Relay the worker's cited answer. Keep its marks between what the record says and what it infers.
