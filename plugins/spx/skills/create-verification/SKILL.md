---
name: create-verification
description: Use to write a drive verification asset that launches a repo's app and drives it the way a user does, in any language, framework or platform, and to prove it once end to end. Use for /spx:create-verification, "make a verification for this repo", "how do we prove the UI works", or when a project has no scripted way to prove UI, CLI or service behaviour.
---

# Create a verification

**House rules.** If the repo has `spxmode/spxmode.toml`, read it, and read `spxmode/create-verification.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

**How this runs.** Do not do this work in the main conversation. Write a brief that stands alone: what was asked, the context from this conversation the worker needs, and each setting's resolved value. Dispatch the `spx:create-verification-worker` agent with it and relay its report. If the worker returns a question for the user, ask it, then dispatch again with the answer. If you are already running inside a subagent, do not dispatch: read the worker file and follow it here. The worker file is `agents/create-verification-worker.md` under this plugin's root, which is two levels above this skill's base directory.

**Unproven:** ported from pstack, with assets in place of generated skills, and not yet run in this form.

This writes a `drive` asset, `<verification.dir>/<name>/verification.md`, in the format `/spx:verify` runs, adds its line to the index, and proves it once before handing it over.

## The brief

Put these in the brief, resolved, so the worker reads nothing under `spxmode/` itself:

- **What to verify.** The app, surface or feature the user named, or "the repo's primary surface" if they named none; a name for the asset if they gave one.
- **`verification.dir`**, resolved, as a repo-relative path.
- **`verification.existing_harnesses`**, resolved: the list, or "none".
- **The format.** The absolute path of the `verify` skill's folder (the sibling `verify/` of this skill's folder), so the worker reads `asset-format.md` there.
- **The references.** The absolute path of this skill's folder, so the worker can read `references/feature-map-example/`.
- From the conversation: how the user runs the app, accounts or seed data they named, a stand-in they want it proven in, anything they said not to touch.

## Relaying the report

Relay the asset's path and name, the feature it was proven on and where that evidence is, any stand-in caveats, and the line naming `/spx:verify <name>` as how to run it. If the worker returns questions (an account, a secret, which surface), ask them and dispatch again with the answers.
