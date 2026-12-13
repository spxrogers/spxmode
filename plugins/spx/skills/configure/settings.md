# spxmode settings catalog

Every setting a spx skill reads. A value resolves in this order: what the owner, or a parent session's brief, gives at invocation or during the run (that run only, never written), then the repo's `spxmode/spxmode.toml`, then the default here.

`spxmode/spxmode.toml` is TOML: a setting is one `key = value` line under a `[<section>]` table. A string is quoted, an integer is bare, and a list is an array of strings. Only values that differ from the default are written. For example:

```toml
[maestro]
spend_ceiling = "none"
trusted_computers = ["studio-mac"]
model_builder = ["opus high", "sonnet high"]

[review-loop]
rounds = 5
```

Any `model_*` value may be one `"<model> <effort>"` string or an array of them, most preferred first. The first one the session can use wins: a model the session's agent tool does not offer, or that a dispatch refuses as unavailable, is skipped. The maestro's run card shows which choice is in force and says when it fell back.

## review-loop

| key | default | allowed | meaning |
|---|---|---|---|
| `rounds` | `3` | integer 1-9 | How many review rounds the loop runs at most before it stops and reports. |

## visual-check

| key | default | allowed | meaning |
|---|---|---|---|
| `rounds` | `3` | integer 1-9 | How many visual rounds run before the post-mortem and the judge. |

## maestro

| key | default | allowed | meaning |
|---|---|---|---|
| `source` | `issues` | `issues`, `plans` | Where the maestro takes work from: the repo's issues or its plan files. A reviewed `lead-plan` plan starts a lead; a looser plan file goes to a planner first. |
| `source_filter` | *(none)* | free text, e.g. labels to skip | Narrows the source, for example labels whose work the maestro leaves alone. |
| `ledger` | `file` | `file`, `issue`, `artifact` | Where the maestro keeps its running record of the work. |
| `local_relay` | `github` | `github`, `paste`, `direct` | How work reaches a session on the owner's own computer. |
| `trusted_computers` | *(none)* | list of computer names | The computers where the maestro may raise the trust prompt for `direct`. |
| `spend_ceiling` | `ask` | `ask`, `none`, or an amount | What the maestro may spend on a run: ask first, no ceiling, or a fixed amount. |
| `small_fix_lines` | `10` | integer | The size in changed lines at or under which a fix counts as small, for review depth. |
| `found_defects` | `ask` | `ask`, `build` | What happens to a defect found outside any PR: `ask` lists it for the owner as a proposed item and starts nothing; `build` starts a builder under the run's go, merging a small fix through the gate and leaving anything bigger as an open PR. Either way, a fix in a risk class or to a file that needs the owner is only listed. |
| `checkin_minutes` | `60` | integer, `0` turns it off | How often the maestro, as a fallback while children are running, sweeps their status (a scheduled reminder to itself). It is not a check-in with the owner. |
| `model_maestro` | `session` | `session`, or `<model> <effort>` | The model and effort the maestro itself runs on; `session` keeps the current session's. |
| `model_builder` | `opus medium` | `<model> <effort>`, or a list | The model and effort for workers that build. |
| `model_reviewer` | `sonnet high` | `<model> <effort>`, or a list | The model and effort for workers that review. |
| `model_investigator` | `fable medium, opus high` | `<model> <effort>`, or a list | The model and effort for workers that investigate. |

## verification

| key | default | allowed | meaning |
|---|---|---|---|
| `dir` | `spxmode/verifications` | a repo-relative directory | The directory holding the repo's verification assets. |
| `existing_harnesses` | *(none)* | list of paths | Existing harnesses a `drive` asset should build on instead of starting fresh. |

## gauntlet

| key | default | allowed | meaning |
|---|---|---|---|
| `fast_check` | *(none)* | a command, e.g. a lint | The command the gauntlet runs first, so cheap failures surface early. |
| `full_check` | *(none)* | a command | The command the gauntlet runs last, on the final commit: the repo's whole suite. |
| `on_go` | `report` | `report`, `merge` | What a GO verdict does: report it, or merge. |
| `pr_check_wait_minutes` | `60` | integer | How long to wait for the PR's own checks before giving up. |

## tools

| key | default | allowed | meaning |
|---|---|---|---|
| `java` | `spxmode` | `spxmode`, `repo` | Whether formal verification uses spxmode's Java or the repo's own pinned one. |
| `tlc` | `spxmode` | `spxmode`, `repo` | Whether formal verification uses spxmode's TLC or the repo's own pinned one. With `repo`, a repo that pins the jar through mise must name the tool `http:tla2tools`; otherwise put `tla2tools.jar` in a folder on PATH, or set `TLA2TOOLS` to its path. |

## records

| key | default | allowed | meaning |
|---|---|---|---|
| `decisions` | *(none)* | list of paths | The paths where the repo records decisions, which `why` reads. |
