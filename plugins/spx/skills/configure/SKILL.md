---
name: configure
disable-model-invocation: true
description: "Use to set a repo up for spxmode or change its settings later: creates spxmode/, converts a .reviewlooprc, walks the settings one question at a time, and writes only the values that differ from the defaults. Takes an optional section name, e.g. /spx:configure maestro."
---

# configure

Sets a repo up for spxmode on its first run, and changes its settings on every later one. It runs in the main session, because it asks the owner questions. It is the one skill that does not carry the house-rules paragraph: it is the skill that writes those files.

## Precedence

Every setting of every skill resolves in this order:

1. A value the owner, or a parent session's brief, gives when invoking a skill, or during the run. It applies to that run only and is never written to the repo's files.
2. The repo's `spxmode/spxmode.toml`.
3. The default in `settings.md`.

`configure` edits level 2 only. A value the owner states at invocation of `configure` itself (a section name) only chooses what to walk.

## Steps

1. **Read `settings.md`** in this skill's folder. It is the catalog: every section, key, default and allowed value. Nothing outside it is a setting.
2. **Read the repo's `spxmode/spxmode.toml`** if present. It is TOML: a `[<section>]` table per section, then one `key = value` per line. A string is quoted, an integer is bare, and a list is an array of strings, such as `trusted_computers = ["studio-mac"]`.
   - Name any unknown key or invalid value found there, and ask the owner whether to drop it or fix it. A file that does not parse as TOML is named with the line it fails on, and the owner is asked how to fix it.
3. **First run** (no `spxmode/` folder): create `spxmode/`. **On every run**, first or later, if `.reviewlooprc` exists at the repo root, move its content to `spxmode/review-loop.md` (creating `spxmode/` if needed), show the owner the new file, and delete `.reviewlooprc` only after the owner has seen it.
4. **Walk the settings**, one question at a time, through `AskUserQuestion` (plain text when that tool is absent).
   - Show the current value. Put the default first, marked recommended, then each other choice with a line on what it means. Free-text and list settings take a typed answer.
   - Include a "keep the rest as they are" choice. Taking it ends the walk early, and every setting not yet asked keeps its current value: on a first run that is its default, on a later run whatever the repo's file already says.
   - With a `[section]` argument, such as `/spx:configure maestro`, walk only that section.
   - Later runs show the current values and change only what the owner picks.
5. **Show the full effective settings once**, defaults included, so the owner sees the whole picture.
6. **Write only what differs.** `spxmode/spxmode.toml` holds only the keys whose value differs from the default in `settings.md`, each under its `[<section>]` table, and nothing else: it holds settings only. A skill finds its own instruction file, `spxmode/<skill>.md`, by that name, so `spxmode/spxmode.toml` never points at one. A default that changes in spxmode then reaches every repo without an edit. If no key differs, write no `spxmode/spxmode.toml`, and delete an existing one that has nothing left in it, whether or not instruction files exist.

Any `model_*` value may be one `"<model> <effort>"` string or an array of them, most preferred first; the first the session can use wins.
