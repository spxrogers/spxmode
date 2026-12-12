---
name: hello
description: A fixture skill called hello.
---

# hello

**House rules.** If the repo has `spxmode/spxmode.toml`, read it, and read `spxmode/hello.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

Uses `review.depth` and the file `plugin.json`.
