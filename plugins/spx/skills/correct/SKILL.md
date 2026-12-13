---
name: correct
description: "Find the mistakes agents keep repeating in this repo and make each one impossible. Try architecture first, then types, then a lint whose error names the fix, then a test, and write docs last. Prove each check fails on a real past mistake. Run it again each time the operator corrects you. Use for /spx:correct."
disable-model-invocation: true
---

# correct

**House rules.** If the repo has `spxmode/spxmode.toml`, read it, and read `spxmode/correct.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

Finds the mistakes agents keep repeating and makes each impossible. It runs in two passes, and the user chooses between them.

**Hard rule:** pass two makes only the changes the user chose.

**How this runs.** Do not do this work in the main conversation. Write a brief that stands alone: what was asked, the context from this conversation the worker needs, and each setting's resolved value. Dispatch the `spx:correct-worker` agent with it and relay its report. If the worker returns a question for the user, ask it, then dispatch again with the answer. If you are already running inside a subagent, do not dispatch: read the worker file and follow it here. The worker file is `agents/correct-worker.md` under this plugin's root, which is two levels above this skill's base directory.

**Unproven:** ported from pstack and not yet run in this form.

## What the brief carries

- **First dispatch:** say this is the finding pass. The worker returns the mistake classes with evidence and a proposed fix for each, and changes no file.
- Any corrections the user made in the current conversation. The worker cannot see it, and each correction is evidence of a class.
- **Second dispatch:** the classes the user chose, each with the evidence from the first pass (the commits, reverts or corrections that showed the mistake) and the fix proposed for it.

Between the passes, show the user the classes and proposed fixes and ask which to fix. Dispatch the second pass only with their answer. Relay each class, the level picked, and why a higher level did not work (level 1 needs no reason). You may condense the worker's report, but keep every class, its evidence, its level and reason, and every question it returned.
