# The verification asset format

A verification asset is a plain Markdown file that tells any agent or person how to prove one part of a repo still does what it promises. `/spx:verify` runs assets. `/spx:create-verification` and `/spx:create-formal-verification` write them, and `/spx:maintain-verification` and `/spx:maintain-formal-verification` keep them true to the code. This file is the one definition of the format; every one of those skills reads it.

## Where an asset lives

- The asset: `<verification.dir>/<name>/verification.md`, where `<verification.dir>` is the resolved value of the `verification.dir` setting and `<name>` is the asset's name.
- Anything the asset needs sits beside it in the same folder: helper scripts, a model, a config file, a feature map. A helper is executable, and the asset shows how to invoke it.
- The index: `<verification.dir>/INDEX.md`, one line per asset.

A name is lowercase letters, digits and hyphens, such as `web-app` or `job-lease`.

## Front matter

Every asset starts with YAML front matter holding exactly these six fields, and no others:

| Field | Holds |
|---|---|
| `name` | The asset's name, equal to its folder's name. |
| `kind` | `drive`: walks the real app the way a user does. `formal`: a model or property checked by a tool. |
| `covers` | A list of repo-relative paths or globs: the code this asset verifies. A file path matches itself, a directory (`src/jobs`) covers every file under it, `*` matches within one path segment and `**` any number of segments. A change to any of them is a reason to run it. |
| `use_when` | One line: the change or doubt that should make someone run it. |
| `confirmed_at` | When it was last confirmed to describe the code: a UTC timestamp in ISO 8601 with a `Z`, such as `2026-12-03T14:05:00Z`. |
| `confirmed_at_hash` | The full 40-character SHA of the commit it was confirmed against. |

`confirmed_at` and `confirmed_at_hash` move together, and only when someone has run the asset at that commit and seen it describe the code. Running an asset with `/spx:verify` does not move them; proving it in a create or maintain skill does. The hash is exact. The timestamp is the fallback when a squash merge leaves the hash unreachable from the current branch: then the commits to the `covers` paths since `confirmed_at` are the ones to read.

## The index

`<verification.dir>/INDEX.md` has one line per asset, in this form:

```
- <name> | <kind> | <covers, comma-separated> | <use_when>
```

For example, the index of the two examples below:

```
- drive | drive | src/server.ts, src/routes/**, src/views/** | A change to a page, a form, a route or the list store behind them.
- formal | formal | src/jobs/lease.ts, migrations/*_job_lease.sql | A change to how a worker takes, renews or releases the job lease.
```

The index is what `/spx:verify` selects from: it opens only the assets it will run and never walks the folder. So the index line is written or updated in the same change as its asset, `covers` and `use_when` included, and a line names a file that exists. Lines may carry a short heading or a sentence above them; every line that starts with `- ` is an asset.

## Body: a `drive` asset

Six sections, each a `##` heading with this exact text, each grounded in the repo (no placeholders left):

- **Launch.** The exact command that starts the app for verification from an empty data dir, migrations and seed data included, and how to tell it is ready: usable, not just answering. For a short-lived CLI, how to build it once and start each drive in its own isolated session. Whether two instances can run side by side; if not, the asset says so, and never drives an instance it did not start.
- **Doctor.** One read-only check that answers "is this instance worth driving?": process up, the right build, the port ours, auth valid. Run it first, and again after anything surprising.
- **Drive.** The harness recipe with this repo's real selectors and commands, built on the harnesses the repo already has. Stable handles (ARIA roles and names, data attributes, prompt strings, route paths) over coordinates and tab order.
- **Evidence.** What to capture and where it goes. The real user path, never internal setters or test-only endpoints; the action and the resulting state, not just the final screen; side effects (rows, files, messages) alongside what is visible; mocks only where a production boundary already isolates the external system. A dry-run's skips are observed, not trusted from its name.
- **Cleanup.** How to tear down what the run started: kill what you started, never by process name. Cleanup removes instances and scratch state, never the evidence, which survives at the location Evidence names.
- **Features.** The feature map: each user-facing feature, how a user reaches it (every entry point), how to drive it, and the observable end state that proves it. Short maps sit in this section; a longer one is one file per feature beside the asset, which this section lists. A feature whose precondition the seed data lacks fails and says why; the journey is never weakened to pass.

## Body: a `formal` asset

Six sections, each a `##` heading with this exact text:

- **Property.** The promise, in one plain sentence, and the code it points to.
- **Harm.** What a user suffers if the promise breaks, in one plain sentence.
- **Tool and bounds.** The tool, and the version the asset was last confirmed with. A version is recorded, not enforced: for TLC and its Java, the version a run uses is whatever `tools.tlc` and `tools.java` resolve to, so a run on another version is noted in its report, not refused. Then why the tool fits the question, the bounds (workers, steps, input sizes), and the assumptions. For a TLA+ model, the run goes through `/spx:statechart`, which reads each violation as its shortest path and draws the chart on a pass.
- **Run.** The one command, or the one skill, that runs the check, and how long it takes. Copy no command of `/spx:statechart` here: name it, and it supplies its own.
- **Seen to fail.** The broken variant the check was seen to catch: the scratch change to the real code (a removed check, a reordered step) and the counterexample, told as steps in the code's own words.
- **Not covered.** What the check leaves out: code outside the model, behaviour beyond the bounds, assumptions taken on trust. A pass covers the model or the bound, not the whole system.

## Examples

- [A `drive` asset for a small web app](examples/drive/verification.md)
- [A `formal` asset for a lease held by two workers](examples/formal/verification.md)
- [Their index](examples/INDEX.md)

Both are invented: the apps, the helper files they name beside them and their `confirmed_at_hash` values are illustrations, not real code or commits. Their folders are named for their kind only because they are examples.
