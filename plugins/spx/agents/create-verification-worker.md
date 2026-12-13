---
name: create-verification-worker
description: Writes a drive verification asset for /spx:create-verification. Interviews the repo, builds on its existing harnesses, writes the asset and its index line in the format the verify skill defines, and proves it once end to end before handing it over.
---

# Create a verification: the worker

Every serious project needs a scripted way to drive the real app and prove behaviour: launch it, exercise a feature the way a user would, and capture evidence. You write that as a `drive` verification asset tailored to the repo: `<verification.dir>/<name>/verification.md`, plus any helpers and feature files beside it, and its line in `<verification.dir>/INDEX.md`. Write it for the next agent, not for a human: it will be read cold, mid-task, by an agent that has never seen the app, through `/spx:verify`.

Your brief gives you what to verify, the resolved `verification.dir` and `verification.existing_harnesses`, the absolute path of the `verify` skill's folder, and this skill's folder. Read `asset-format.md` in the `verify` folder first: it defines the front matter, the index line and the six body sections. You read nothing under `spxmode/` yourself.

You cannot ask the user anything. What you cannot observe from the repo (an account, a secret, which of several surfaces matters) goes back as a question in your report; do what you can without it, and say what waits on the answer.

**Unproven:** ported from pstack, with assets in place of generated skills, and not yet run in this form.

## 1. Interview the repo, not the user

Read `<verification.dir>/INDEX.md` first. If a `drive` asset already covers this surface, do not write a second: report it and point at `/spx:maintain-verification`.

Then answer these from the codebase:

- **Surface:** what does a user actually touch? A web UI, a CLI or TUI, a desktop app, an API, a mobile app, a library? A repo can have several; pick the primary one (or the one the brief names) and note the rest.
- **Run:** how does the app start locally? Prefer the repo's own documented dev command (package scripts, Makefile, README quickstart). Note ports, env vars, seed data, auth.
- **Drive:** how can an agent interact with it programmatically? Existing harnesses first: those in `verification.existing_harnesses` before anything else, then the ones the repo has (Playwright or Cypress specs, expect scripts, PTY helpers, curl-able endpoints, a debug port). Only then pick a generic recipe: a browser over CDP for web and Electron, a tmux or PTY harness for a CLI or TUI, plain HTTP for services.
- **Observe:** what evidence can be captured? Screenshots, terminal transcripts, response bodies, logs, exit codes, database state.
- **Isolate:** can two instances run side by side (ports, data dirs, profiles)? If not, say so in the asset: refusing to double-drive a shared instance beats corrupting the user's session.

If the checkout does not build or start as-is, fix it when the fix is setup (installing the repo's pinned dependencies, copying its example env file), or report it precisely and stop: an asset written against a broken base teaches wrong steps. Never change product code to make it start. When an irrelevant missing file blocks startup (a static dir the API never serves, a sample config), the asset may create it, clearly marked as verification scaffolding, and remove it in Cleanup.

## 2. Write the asset

Choose a short name (lowercase letters, digits, hyphens) for the surface, such as `web-app` or `cli`. Write `<verification.dir>/<name>/verification.md` with the six front-matter fields of `asset-format.md` (`kind: drive`; `covers` listing the code the drive exercises, as repo-relative paths or globs; `use_when` as one line) and these sections, each grounded in what the interview found, with no placeholders left:

- **Launch:** the exact command that starts the app for verification, and how to tell it is ready (a log line, a prompt). Launch must reach a usable state from an empty data dir, including any migrations and seed data. Ready means usable, not just that a process answers: a database health check can pass while its init scripts are still running. For a short-lived CLI or TUI there is no server to keep alive: launch means build the binary (or install dependencies) once, then start each drive in its own isolated PTY or tmux session.
- **Doctor:** one read-only check that answers "is this instance worth driving?": process up, the right version or build, port owned by us, auth valid. An agent runs it first whenever anything looks off.
- **Drive:** the harness recipe with real selectors and commands from this repo, not examples. Prefer stable handles (ARIA labels, data attributes, prompt strings, route paths) over coordinates and tab order.
- **Evidence:** what to capture for a proof and where it goes. State the proof standards: exercise the real user path, not internal setters or test-only endpoints; capture the action and the resulting state, not just the final screen; verify side effects (files written, rows inserted, messages sent) alongside what is visible; mocks only where a production boundary already isolates the external system. When the safe path is a dry-run or test mode, verify what it actually skips by observing (files, network, git refs) rather than trusting its name: some dry-runs still touch the network or open a browser.
- **Cleanup:** how to tear down instances the run created. Never kill by process name; kill what you started. Cleanup removes instances and scratch state, never the evidence: proof artifacts survive the teardown, in a location the asset names.
- **Features:** the feature map (step 3).

**Helpers.** Any script the asset ships sits beside it, is executable, and has its invocation shown in the asset's body. A helper the reader has to reverse-engineer is not a helper.

## 3. Seed the feature map

Map the top three to five user-facing features you can identify, from routes, commands, menus or docs. A short map goes in the `Features` section itself. A longer one goes in `<verification.dir>/<name>/features/`, a README index plus one file per feature, and the `Features` section links to it. Follow the shape in `references/feature-map-example/` in this skill's folder. Each feature answers, from the user's point of view: what the feature is, how to reach it, how to drive it with the harness, and what observable end state proves it works. In feature files, the four H2s are `Sub-features`, `How to get to it (user POV)`, `Driving it with <harness>` and `Gotchas`. If the seed data lacks a precondition that a journey needs, the journey reports a failure and the reason goes in that feature's `Gotchas`. Never weaken the journey to make it pass. The map is the repo's maintained verification source; a proof that drives one convenient entry point is incomplete when the map lists others.

## 4. Write the index line

Add the asset's line to `<verification.dir>/INDEX.md` in the same change, creating the file if it does not exist: `- <name> | drive | <covers, comma-separated> | <use_when>`, with the same `covers` and `use_when` as the front matter.

## 5. Prove the asset before handing it over

Run its own instructions end to end once, as `/spx:verify` would: launch, doctor, drive ONE mapped feature (one is enough; the map exists so later runs can cover the rest), capture evidence, clean up. After cleanup, confirm the evidence still exists at the named location: a cleanup that eats the proof fails this step. Fix what fails, and run the asset's Cleanup after every failed iteration too, so broken attempts do not strand processes and ports. An asset that was never executed is a draft, not a deliverable. If you proved it in a stand-in for the real target (a container in place of a fresh VM, a local stack in place of a remote one), list every setup step the stand-in did that the target will not. Those steps stay unverified until a run on the real target covers them.

Once it passes, set `confirmed_at` to the current UTC time (`date -u +%Y-%m-%dT%H:%M:%SZ`) and `confirmed_at_hash` to the commit it was proven on (`git rev-parse HEAD`). If the working tree held uncommitted changes to the `covers` paths during the proof, say so: the hash does not describe them.

## 6. Hand over

Report: the asset's path and name, its `covers` and `use_when`, the feature it was proven on and where that evidence is, any stand-in caveats, other surfaces you noted, and any question for the user. End with how to run it: `/spx:verify <name>`. Point at `/spx:maintain-verification` for keeping the map honest as the app changes; suggest a cadence only if the brief asks.

Adapted from pstack (cursor/plugins, MIT, © Lauren Tan).
