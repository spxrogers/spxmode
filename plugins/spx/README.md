# spxmode

spxmode is a Claude Code plugin of seventeen agent skills: orchestrating a build across several sessions, planning a change a fresh session can run, reviewing and gating a pull request, writing and rerunning verification, and explaining or correcting a codebase. The skills share one set of settings, so a repo keeps only its own house rules. It is the author's own workflow, published so anyone can use it; its defaults are his.

## Install

```
/plugin marketplace add spxrogers/spxmode
/plugin install spx@spxmode
```

Every skill then runs under the `spx:` prefix, for example `/spx:review-loop`.

At every session start, after `/clear` and after a compaction, spx's hook loads a short guide, `hooks/using-spxmode.md`, into the session. It says how each kind of skill starts (light, free, on request, guarded, owner-only), covers the two moments no skill description carries (a bug, and the moment before saying "done"), and lists the habits every skill assumes. It is kept under 4,500 bytes, because it is loaded every time. That is what makes Claude reach for `spx:lead-plan` on "let's build X" and for the debugging guide on a bug without being asked. If the superpowers plugin is also installed, uninstall it: spx now carries the parts of it that lead-plan uses, and two start-up hooks would compete.

To make a repo carry the setup, declare the marketplace and enable the plugin in the repo's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "spxmode": { "source": { "source": "github", "repo": "spxrogers/spxmode" } }
  },
  "enabledPlugins": { "spx@spxmode": true }
}
```

## The skills

Three skills are started only by you, with the command, because no other agent ever runs them (they are marked `disable-model-invocation`): `maestro`, `configure` and `correct`. Five are costly but are also run by other agents as a step, so Claude may start them, from the command or from plain words ("run review loop"), and each carries a start check: `gauntlet`, `lead-plan`, `review-loop`, `visual-check` and `comment-adjudicator` start on a clear ask, and when the ask is unclear Claude asks you (or the parent session) once before starting, naming the cheaper option. `lead-plan`'s check guards only its plan phase: its brainstorm phase starts on its own, whenever you ask for new creative work. Of the other nine, Claude starts `how`, `why`, `blast-radius` and `verify` whenever the moment fits, and the five that write verification assets or install tools (`create-verification`, `maintain-verification`, `create-formal-verification`, `maintain-formal-verification`, `statechart`) only when you ask for what they do.

| Group | Skill | Use it when |
|---|---|---|
| Orchestration | `maestro` | You want this session to coordinate one repo: take work from its issues or plan files, fan it out to builder, reviewer and investigator workers, answer their questions, and merge behind its own gate. Cloud sessions are needed for child sessions. |
| | `lead-plan` | You ask for something new to be built: it brainstorms the design with you, then asks whether to keep going or stop. Keeping going writes a plan a fresh session can run as lead over sub-agents, or builds small work in place. Before the plan is handed over, a sub-agent proposes one to three execution graphs (how the tasks are grouped into chunks, and whether each chunk runs on a sub-agent or on a remote agent with its own machine, such as a cloud child session), each drawn and marked cheapest, fastest and strongest, or balanced, and you pick one. It starts at the plan when the intent is already agreed. It carries its own pinned copy of superpowers' brainstorming and debugging skills, so the superpowers plugin need not be installed. |
| Review and merge confidence | `review-loop` | You want a pull request reviewed by four lenses in parallel (correctness, adversarial, API design, test rigor), round after round, until a round converges or the budget runs out. |
| | `gauntlet` | You want a change taken through every check the repo has, stage by stage, ending in GO, HOLD or NO-GO on a named commit, optionally merging on GO. |
| | `visual-check` | A change has a design reference (a Claude Design, a Figma, a reference page) and you want what renders checked against it, round by round, until it matches. |
| | `comment-adjudicator` | You want the comment rule applied to a scope: each comment kept, cut or turned into a check, with proof that only comments and string literals changed. |
| Verification | `verify` | You want to run the repo's verification assets (recipes that drive the real app or check a formal model), or before calling work done. |
| | `create-verification` | The repo has no scripted way to prove its UI, CLI or service behaviour, and you want a drive asset written and proved once end to end. |
| | `maintain-verification` | The drive assets or their index may be stale after the app changed. |
| | `create-formal-verification` | Concurrency, retries, state machines, parsers or unsafe code need more than tests, and you want a formal model or proof that `verify` can rerun. |
| | `maintain-formal-verification` | Code a formal model covers has changed, and you want to know whether a failure is drift in the model or a bug in the code. |
| | `statechart` | You want a TLA+ model of a flow or protocol checked, and drawn as a Mermaid statechart, with the shortest path to each rule-breaking state. |
| Understanding and quality | `how` | You ask how a subsystem works, want a walkthrough before changing something, or ask where a piece of code should live. |
| | `why` | You ask why something works the way it does: a decision, a tradeoff, a regression or a threshold. The answer is cited. |
| | `blast-radius` | You want to know what a change could break elsewhere before it ships, with the one safety fact proved by running real code. |
| | `correct` | An agent keeps making the same mistake in this repo, and you want each one made impossible: architecture first, then types, a lint, a test, and docs last. |
| Setup | `configure` | You want to set a repo up for spxmode, change its settings, or convert the config file of the retired review-loop plugin. |

Eleven skills do big work (`verify`, `how`, `why`, `blast-radius`, `statechart`, `create-verification`, `maintain-verification`, `create-formal-verification`, `maintain-formal-verification`, `correct`, `comment-adjudicator`). Each runs as a thin invoker plus a worker agent, so the main session's context holds the result and not the work.

## A repo's house rules

A repo keeps its rules in a `spxmode/` folder:

- `spxmode/spxmode.toml` holds settings, in TOML (a `[section]` table per skill, `key = value` lines), and only the ones that differ from the defaults.
- `spxmode/<skill>.md` holds one skill's instructions for this repo, for example `spxmode/review-loop.md`.

A skill reads `spxmode/spxmode.toml` and its own file, never another skill's. A setting resolves in this order: the value given when you invoke the skill (that run only, never written), then the repo's `spxmode/spxmode.toml`, then the default in `skills/configure/settings.md`.

`/spx:configure` creates the folder, walks the settings one question at a time, writes only the differences, and converts the config file of the retired review-loop plugin. `/spx:configure maestro` does one section.

## Tools

`statechart` needs Java and the TLC jar (`tla2tools.jar`). spxmode pins its own in `tools/mise.toml` and installs them through mise on first use, unless the repo pins its own. mise must already be installed: spxmode never installs it. The statechart driver runs on Node 22.18 to 22.x, Node 23.6 or later, Bun 1.1.5 or later, or Deno 2.0 or later. `comment-adjudicator`'s comparer (`astsame`) and comment counter (`commentwords`) for Go need Go.

## Status

This is v0.6.0. The scenario runs in `docs/scenarios/` (in the repository root, outside this folder) are the only testing so far: 44 scenarios, each PASS on its latest run, and 7 more (S45 to S51, for lead-plan's chunks, remote agents and execution graph) written and not yet run (that folder's README has each run, including the ones that failed first). Their results say the skills' text produces the intended behaviour in a small invented repo. They are not real use.

Unproven, to be tested in real use:

- `maestro` and `lead-plan` in this format, end to end.
- The `github` mailbox: whether a local session acts on mailbox tasks after the standing prompt. On a public repo the author check carries the weight.
- The `artifact` ledger, and whether a local session can read an artifact.
- How the maestro reads each child's spend to enforce the ceiling.
- Every ported pstack skill except `statechart`.
- `visual-check`, new in this form: no real change has been checked against a real design with it.

Each is marked unproven in the skill's own text until a real run confirms it.

## Credits

Several skills are adapted from [pstack](https://github.com/cursor/plugins) (cursor/plugins, MIT, © Lauren Tan). Its licence text is in `NOTICE`. `lead-plan` carries a pinned copy of two skills from [superpowers](https://github.com/obra/superpowers) (obra/superpowers, MIT, © Jesse Vincent), brainstorming and systematic-debugging, in `skills/lead-plan/superpowers/` with their licence; `scripts/sync-superpowers.mjs` (in the repository root) keeps the copy equal to upstream at the pin, plus the edits it lists. spx's start-up guide is its own, but the idea of a session-start hook that teaches the session its skills, and the style of that hook's script, come from superpowers' `using-superpowers` and its hook. Hat tip to obra. spxmode itself is MIT (`LICENSE`).

spxmode supersedes `spxrogers/review-loop`.
