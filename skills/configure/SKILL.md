---
name: configure
description: Use to set a repo up for spxmode or change its settings later: creates spxmode/, converts a .reviewlooprc, walks the settings one question at a time, and writes only the values that differ from the defaults. Takes an optional section name, e.g. /spx:configure maestro.
---

# configure

Sets a repo up for spxmode on its first run, and changes its settings on every later one. It runs in the main session, because it asks the owner questions. It is the one skill that does not carry the house-rules paragraph: it is the skill that writes those files.

**Start check.** Start this skill only on a clear ask, because it is costly or it changes things. A clear ask is one of: the user asks for it by name, as `/spx:configure` or in plain words; a parent session's brief names it; another spx skill runs it as one of its steps. A plain-words ask is as good as the slash command: never tell the user to type the command instead. If you are here for any other reason (the description seemed to fit, or the ask could mean something smaller), ask the operator once whether this skill is what they want, name the cheaper option if there is one, and wait for the answer. The operator is the user, or the parent session when there is one.

**Usual asks.** "Configure spxmode", "set this repo up for spx", "change the maestro settings", "convert the .reviewlooprc". In doubt: another skill found no `spxmode/` folder. That is not an ask: that skill runs on the defaults and says so.

## Precedence

Every setting of every skill resolves in this order:

1. A value the owner gives when invoking a skill, or during the run. It applies to that run only and is never written to the repo's files.
2. The repo's `spxmode/spxmode.md`.
3. The default in `settings.md`.

`configure` edits level 2 only. A value the owner states at invocation of `configure` itself (a section name) only chooses what to walk.

## Steps

1. **Read `settings.md`** in this skill's folder. It is the catalog: every section, key, default and allowed value. Nothing outside it is a setting.
2. **Read the repo's `spxmode/spxmode.md`** if present. Its format is a `## <section>` heading, then one `key: value` per line, a list comma-separated on one line. Nothing else in the file is read.
   - Name any unknown key or invalid value found there, and ask the owner whether to drop it or fix it.
3. **First run** (no `spxmode/` folder): create `spxmode/`. **On every run**, first or later, if `.reviewlooprc` exists at the repo root, move its content to `spxmode/review-loop.md` (creating `spxmode/` if needed), show the owner the new file, and delete `.reviewlooprc` only after the owner has seen it.
4. **Walk the settings**, one question at a time, through `AskUserQuestion` (plain text when that tool is absent).
   - Show the current value. Put the default first, marked recommended, then each other choice with a line on what it means. Free-text and list settings take a typed answer.
   - Include a "keep the rest as they are" choice. Taking it ends the walk early, and every setting not yet asked keeps its current value: on a first run that is its default, on a later run whatever the repo's file already says.
   - With a `[section]` argument, such as `/spx:configure maestro`, walk only that section.
   - Later runs show the current values and change only what the owner picks.
5. **Show the full effective settings once**, defaults included, so the owner sees the whole picture.
6. **Write only what differs.** `spxmode/spxmode.md` holds only the keys whose value differs from the default in `settings.md`, each under its `## <section>` heading, and nothing else: it holds settings only. A skill finds its own instruction file, `spxmode/<skill>.md`, by that name, so `spxmode/spxmode.md` never points at one. A default that changes in spxmode then reaches every repo without an edit. If no key differs, write no `spxmode/spxmode.md`, and delete an existing one that has nothing left in it, whether or not instruction files exist.

Any `model_*` value may be a comma-separated list of `<model> <effort>` choices, most preferred first; the first the session can use wins.
