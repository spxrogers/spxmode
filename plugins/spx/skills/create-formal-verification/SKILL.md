---
name: create-formal-verification
description: Use to formally verify the code where a bug costs the most and tests reach the least, in any language, with whichever tool fits, and to leave a formal verification asset that /spx:verify can rerun. Use for /spx:create-formal-verification, "model-check this race", "prove this invariant", or when concurrency, retries, state machines, parsers or unsafe code need more than tests.
---

# Create a formal verification

**House rules.** If the repo has `spxmode/spxmode.toml`, read it, and read `spxmode/create-formal-verification.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

**How this runs.** Do not do this work in the main conversation. Write a brief that stands alone: what was asked, the context from this conversation the worker needs, and each setting's resolved value. Dispatch the `spx:create-formal-verification-worker` agent with it and relay its report. If the worker returns a question for the user, ask it, then dispatch again with the answer. If you are already running inside a subagent, do not dispatch: read the worker file and follow it here. The worker file is `agents/create-formal-verification-worker.md` under this plugin's root, which is two levels above this skill's base directory.

**Unproven:** ported from pstack, with assets in place of generated skills, and not yet run in this form.

This verifies one property and writes a `formal` asset, `<verification.dir>/<name>/verification.md` with its model or harness beside it, in the format `/spx:verify` runs, and adds its line to the index. A TLA+ model is checked and drawn by /spx:statechart.

## The brief

Put these in the brief, resolved, so the worker reads nothing under `spxmode/` itself:

- **What to verify.** The area, bug or promise the user named, or "choose the target from the code" if they named none; a name for the asset if they gave one.
- **`verification.dir`**, resolved, as a repo-relative path.
- **`verification.existing_harnesses`**, resolved: the list, or "none".
- **For a TLA+ model.** The absolute path of the statechart worker file and of the statechart skill folder (its scripts live there), the resolved `tools.tlc` and `tools.java`, each `spxmode` or `repo`, and the repo root as an absolute path (the statechart worker runs from it when either tool is `repo`). The harness gives this skill its base directory when it loads; the plugin root is two levels above it, so the worker file is `<plugin root>/agents/statechart-worker.md` and the skill folder is `<plugin root>/skills/statechart`.
- **The format.** The absolute path of the `verify` skill's folder (the sibling `verify/` of this skill's folder), so the worker reads `asset-format.md` there.
- From the conversation: the doubt or incident that prompted this, a tool the user prefers or cannot install, and whether product code may change (by default it may not).

## Relaying the report

Relay, in plain words: what was verified, the tool and why, the bounds, what the check found (a counterexample is a finding about the code, told as steps), the scratch break it was seen to catch, what it does not cover, and the line naming `/spx:verify <name>` as how to run it.
