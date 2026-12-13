---
name: statechart
description: "Check a TLA+ model of a system that moves between states, such as a product flow, a protocol, or a service, and draw it as a Mermaid statechart. The report gives the shortest path to each state that breaks a rule. Use for /spx:statechart, or to show a bug as a path through states."
---

# Statechart

**House rules.** If the repo has `spxmode/spxmode.toml`, read it, and read `spxmode/statechart.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

**How this runs.** Do not do this work in the main conversation. Write a brief that stands alone: what was asked, the context from this conversation the worker needs, and each setting's resolved value. Dispatch the `spx:statechart-worker` agent with it and relay its report. If the worker returns a question for the user, ask it, then dispatch again with the answer. If you are already running inside a subagent, do not dispatch: read the worker file and follow it here. The worker file is `agents/statechart-worker.md` under this plugin's root, which is two levels above this skill's base directory.

The worker writes a TLA+ spec, checks it with TLC, and returns a Mermaid statechart and a report: the shortest path to each state that breaks a rule, in the words of the person who reads the chart.

## The brief

Put these in the brief:

- **What to model.** A spec the user already has (its absolute path), or the system to model: the product flow, protocol or service, the code or documents it lives in, and the rules the reader expects to hold, in the reader's words.
- **The reader.** Who decides whether the behavior is right, and the words they use for states and steps. The chart is written for that person.
- **`tools.java` and `tools.tlc`.** Each resolved value: `spxmode` (spxmode's pinned Java and TLC, installed through mise on first use) or `repo` (the repo's own pins, never installed by spxmode).
- **The skill folder.** The absolute path of this `skills/statechart/` folder, so the worker can run `scripts/statechart` and read `references/`.
- **The repo root**, when either tool is `repo`, so the worker runs the command where the repo's own mise config is in reach.
- **An image**, if the user asked for one, or anything else the user said about the chart: its size, what to leave out, a title.

## Relay

Show the user `chart.mmd` as a `mermaid` code block, one line for each bug (the rule, the reader's sentence for it, and the path as the report numbers it), what the model leaves out, which steps the chart hides, and the command that makes the files again. Give any rendered SVG by its path. If the worker could not find Java or TLC, relay its message as it is: it names what is missing and the `JAVA` and `TLA2TOOLS` variables that point at a copy the user already has.
