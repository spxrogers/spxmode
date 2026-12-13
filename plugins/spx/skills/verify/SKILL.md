---
name: verify
description: Use to run a repo's verification assets, the plain Markdown recipes under the verification folder that drive the real app or check a formal model. Use for /spx:verify, "/spx:verify web-app,lease", "verify this change", "run the verification", or before calling work done when the repo has assets that cover the change.
---

# Verify

**House rules.** If the repo has `spxmode/spxmode.toml`, read it, and read `spxmode/verify.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

**How this runs.** Do not do this work in the main conversation. Write a brief that stands alone: what was asked, the context from this conversation the worker needs, and each setting's resolved value. Dispatch the `spx:verify-worker` agent with it and relay its report. If the worker returns a question for the user, ask it, then dispatch again with the answer. If you are already running inside a subagent, do not dispatch: read the worker file and follow it here. The worker file is `agents/verify-worker.md` under this plugin's root, which is two levels above this skill's base directory.

`/spx:verify [name,...]` runs verification assets: `/spx:verify a,b` runs the named ones; with no argument it runs every asset whose `covers` matches the change. The format is defined in [asset-format.md](asset-format.md).

## The brief

Put these in the brief, resolved, so the worker reads nothing under `spxmode/` itself:

- **What to run.** The asset names exactly as given, split on commas. With no names: "the current diff against `<base branch>`", naming the branch: the base of the current branch's open pull request if it has one, else the repo's default branch. Say that uncommitted and untracked changes count.
- **`verification.dir`**, resolved, as a repo-relative path.
- **`verification.existing_harnesses`**, resolved: the list, or "none".
- **For a TLA+ model.** The absolute path of the statechart worker file and of the statechart skill folder (its scripts live there), the resolved `tools.tlc` and `tools.java`, each `spxmode` or `repo`, and the repo root as an absolute path (the statechart worker runs from it when either tool is `repo`). The harness gives this skill its base directory when it loads; the plugin root is two levels above it, so the worker file is `<plugin root>/agents/statechart-worker.md` and the skill folder is `<plugin root>/skills/statechart`.
- **This skill's folder**, as an absolute path (the folder holding this file), so the worker can read `asset-format.md` there.
- Anything from the conversation that bears on the run: a feature the user cares about, a port or account they said to use, a step they said not to take.

## Relaying the report

Relay the worker's per-asset results as it gave them: the evidence and where it is, then `passed`, `failed` or `could not run` with the reason. Pass on which assets it chose and which it skipped, and any pointer it gave to `/spx:maintain-verification`, `/spx:maintain-formal-verification` or `/spx:create-verification`.

**Hard rule:** verify never edits an asset or the code, and never reports a step it did not run as passed.
