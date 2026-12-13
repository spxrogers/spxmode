---
name: maintain-formal-verification
description: Use to bring a repo's formal verification assets back in line with the code after it changes - find the commits that touched covered code since each asset was confirmed, update the model, harness or property to describe the code as it is now, rerun, and say whether each failure is drift in the verification or a bug in the code. Use for /spx:maintain-formal-verification, "is the model still true to the code", or after merges and refactors that touched verified code without rechecking it.
---

# Maintain formal verification

**House rules.** If the repo has `spxmode/spxmode.toml`, read it, and read `spxmode/maintain-formal-verification.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

**How this runs.** Do not do this work in the main conversation. Write a brief that stands alone: what was asked, the context from this conversation the worker needs, and each setting's resolved value. Dispatch the `spx:maintain-formal-verification-worker` agent with it and relay its report. If the worker returns a question for the user, ask it, then dispatch again with the answer. If you are already running inside a subagent, do not dispatch: read the worker file and follow it here. The worker file is `agents/maintain-formal-verification-worker.md` under this plugin's root, which is two levels above this skill's base directory.

**Unproven:** ported from pstack, with assets in place of generated skills, and not yet run in this form.

This maintains `formal` assets in the format `/spx:verify` runs. `drive` assets, and repairs to the index as a whole, are `/spx:maintain-verification`'s.

## The brief

Put these in the brief, resolved, so the worker reads nothing under `spxmode/` itself:

- **Which assets.** The names the user gave, "all" if they asked for every one, or "every `formal` asset whose `covers` changed since its `confirmed_at_hash`". A named asset, or "all", gets a full pass whatever its `covers`.
- **`verification.dir`**, resolved, as a repo-relative path.
- **`verification.existing_harnesses`**, resolved: the list, or "none".
- **For a TLA+ model.** The absolute path of the statechart worker file and of the statechart skill folder (its scripts live there), the resolved `tools.tlc` and `tools.java`, each `spxmode` or `repo`, and the repo root as an absolute path (the statechart worker runs from it when either tool is `repo`). The harness gives this skill its base directory when it loads; the plugin root is two levels above it, so the worker file is `<plugin root>/agents/statechart-worker.md` and the skill folder is `<plugin root>/skills/statechart`.
- **The format.** The absolute path of the `verify` skill's folder (the sibling `verify/` of this skill's folder), so the worker reads `asset-format.md` there.
- **Whether to commit** the verification updates: only if the user asked; otherwise they stay in the working tree.
- From the conversation: a change the user meant to make to the promise, and whether product code may change (by default it may not).

## Relaying the report

Relay per asset: the outcome (`in sync`, `updated`, `bug`, `blocked`, `updated` and `bug`, or *not checked*), the commits read and whether tracking fell back from `confirmed_at_hash` to `confirmed_at`, what changed in the verification and why, the rerun and the break that showed it can still fail, each bug in plain words, and what is still not covered. Say outright which failures were drift and which were bugs.
