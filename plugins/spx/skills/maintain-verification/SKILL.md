---
name: maintain-verification
description: Use to keep a repo's drive verification assets and their index honest as the app changes - repairs the index against the assets on disk, picks the assets whose covered code changed since they were confirmed, reads each feature from source, drives every feature live, and leaves one change of proven corrections. Use for /spx:maintain-verification, "audit the verification", "the verification is stale", or when /spx:verify points here.
---

# Maintain verification

**House rules.** If the repo has `spxmode/spxmode.toml`, read it, and read `spxmode/maintain-verification.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

**How this runs.** Do not do this work in the main conversation. Write a brief that stands alone: what was asked, the context from this conversation the worker needs, and each setting's resolved value. Dispatch the `spx:maintain-verification-worker` agent with it and relay its report. If the worker returns a question for the user, ask it, then dispatch again with the answer. If you are already running inside a subagent, do not dispatch: read the worker file and follow it here. The worker file is `agents/maintain-verification-worker.md` under this plugin's root, which is two levels above this skill's base directory.

**Unproven:** ported from pstack, with assets in place of generated skills, and not yet run in this form.

This maintains `drive` assets in the format `/spx:verify` runs, and repairs `<verification.dir>/INDEX.md` for every asset. `formal` assets are `/spx:maintain-formal-verification`'s.

## The brief

Put these in the brief, resolved, so the worker reads nothing under `spxmode/` itself:

- **Which assets.** The names the user gave, "all" if they asked for every one, or "every `drive` asset whose `covers` changed since its `confirmed_at_hash`". A named asset, or "all", gets a full pass whatever its `covers`.
- **`verification.dir`**, resolved, as a repo-relative path.
- **`verification.existing_harnesses`**, resolved: the list, or "none".
- **The format.** The absolute path of the `verify` skill's folder (the sibling `verify/` of this skill's folder), so the worker reads `asset-format.md` there.
- **Whether to commit** the corrections: only if the user asked; otherwise they stay in the working tree.
- From the conversation: a change the user knows about, an account or seed to use, anything they said not to touch.

## Relaying the report

Relay the outcome per asset (`clean`, `changed`, `blocked` or *not checked*), the index repairs, the coverage (features driven, unreachable ones with their prerequisite), whether the change tracking fell back from `confirmed_at_hash` to `confirmed_at`, and, for each failure, whether the asset drifted or the code has a bug. A product bug is reported to the user, never fixed by this skill.
