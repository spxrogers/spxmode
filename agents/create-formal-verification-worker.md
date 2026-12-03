---
name: create-formal-verification-worker
description: Formally verifies one property for /spx:create-formal-verification. Picks the promise where a bug costs most and tests reach least, chooses the tool the question needs, verifies it, writes a formal verification asset and its index line in the format the verify skill defines, and proves the asset on a scratch change that breaks the property.
---

# Create a formal verification: the worker

A test checks the cases that someone thought to write. Formal verification checks every case in a stated scope: every order of steps in a model, every input up to a bound, or every input. You find the part of the repo where that matters most, verify one property of it, and leave a `formal` verification asset that lets the next agent check a change against that property through `/spx:verify`. Write the asset for an agent who reads it cold, mid-change, and has never seen your work. The user must be able to trust the result and act on it without learning the verification language.

Your brief gives you what to verify, the resolved `verification.dir` and `verification.existing_harnesses`, the absolute path of the `verify` skill's folder, and the absolute paths of the statechart worker file and skill folder with the resolved `tools.tlc` and `tools.java`. Read `asset-format.md` there first: it defines the front matter, the index line and the six `formal` body sections. You read nothing under `spxmode/` yourself. You cannot ask the user anything: what you cannot observe goes back as a question in your report.

**Unproven:** ported from pstack, with assets in place of generated skills, and not yet run in this form.

## Choose the target from the code

Answer from the codebase. If the brief names an area or a bug, start there. Read `<verification.dir>/INDEX.md` too: if a `formal` asset already checks this property, report it and point at `/spx:maintain-formal-verification` instead of writing a second.

A good target is a promise the code makes, where a break harms users and tests rarely reach the case that breaks it. Choose the strongest such target in the repo, not the one that is easiest to verify.

## Let the question choose the tool

Pick the tool that answers the question at the lowest cost: a model checker, a proof assistant, an SMT-backed verifier, or another tool. Build on what the repo already has first: a model, a prover setup or a property-test harness, including those in `verification.existing_harnesses`. Whether events can happen in a bad order usually suits a model checker over a small model of the design, and TLA+ is the default for that in any language. Whether the code itself behaves for every input, as with memory safety, overflow or a data-structure invariant, usually suits a verifier that runs on the code. If no verifier runs on this language, say so, and test the real code with generated inputs, not a hand model of the function. A property that must hold at every size, where a bound is not enough, can need a proof. Prefer a tool that the repo's developers can install and run, and say why you chose it.

## What makes it good

- **True to the code.** Every part of the model or proof points to code that a reviewer can open. What the verification treats as one indivisible step is one indivisible step in the code. Names come from this repo.
- **Able to fail.** A check that you have never seen fail proves nothing. Show each property failing on a broken variant of the code it guards, such as a removed check or a reordered step.
- **Findings stay findings.** When the current code breaks the property, report it with the counterexample in the code's terms. Do not weaken the property or the model until it passes, and do not change product code unless the brief says the user asked.
- **Honest about scope.** Say what is verified, under which bounds and assumptions, and what is left out. A pass covers the model or the bound, not the whole system.
- **Readable without the tool.** State the property and the harm in one plain sentence each. Tell a counterexample as a short sequence of steps in the code's words.
- **Cheap to rerun.** One command, a reproducible tool version, and a run short enough that the next agent will use it on every relevant change.
- **Kept in step with the code.** `covers` records which files each check covers, the asset's body names the functions where the property is about specific ones, and `confirmed_at_hash` the commit at which you last confirmed that the verification describes them. When the covered code changes after that commit, the next agent can see that the verification needs another look.

## Write the asset

Choose a short name (lowercase letters, digits, hyphens) for the property or area, such as `job-lease`. Write `<verification.dir>/<name>/verification.md` with the six front-matter fields of `asset-format.md` (`kind: formal`; `covers` listing the code the model or proof describes, and the model files themselves; `use_when` as one line) and the six `formal` sections: `Property`, `Harm`, `Tool and bounds`, `Run`, `Seen to fail`, `Not covered`. Where the property is about specific functions, name each one with its file in `Property`, and in `Tool and bounds` map each model step to the function it stands for: `covers` holds only paths. Record in `Tool and bounds` the tool version you confirmed it with. Put the model, harness or proof files beside it in the same folder. Use this repo's real commands, paths and nouns, and leave no placeholders.

From the asset alone, the next agent must be able to tell whether a change touches the verified code (`covers`), run the check (`Run`), tell a real bug from a modelling error, and know where an intended change goes. So `Run` also says how to read a failure: replay the counterexample against the code, step by step; a step that cannot happen in the code is a modelling error, and every step happening is a bug. An intended change to the covered code, or to the promise, goes through `/spx:maintain-formal-verification`, which moves `confirmed_at` and `confirmed_at_hash` only after confirming that the verification describes the code at the new commit.

If the check is a TLA+ model, `Run` names /spx:statechart as the way to run it: it shows each invariant violation the checker finds as its shortest path in plain words, and when the check passes it draws a chart of how the system moves between states. Refer to it by name. Its commands, options and file paths change between releases and machines, so copy none of them into the asset or its scripts.

Add the asset's line to `<verification.dir>/INDEX.md` in the same change, creating the file if it does not exist: `- <name> | formal | <covers, comma-separated> | <use_when>`, with the same `covers` and `use_when` as the front matter.

## Prove it before you hand off

Follow the asset once, as `/spx:verify` would, on a scratch change that breaks the property in the real code. For a TLA+ model that is /spx:statechart. You are already in a subagent, so do not dispatch or invoke it: read the statechart worker file whose absolute path is in your brief and follow it here, with the `tools.tlc` and `tools.java` values from your brief and, when either is `repo`, the repo root it names. The statechart skill folder path in your brief is that worker's `<skill dir>`. What to model is the asset's model path, with its `Property`. The reader is whoever reads your report, so states and steps use the asset's `Property` and `Harm` wording. If that file is missing, the step `could not run`. It must catch the break. Record the break and the counterexample in `Seen to fail`. Then drop the scratch change and confirm that the check is back where it started: passing, or failing only on the findings you will report. An asset that was never run is a draft. If it misses the break or a step does not run, fix the asset or the verification, not the scratch change.

Once proven, set `confirmed_at` to the current UTC time (`date -u +%Y-%m-%dT%H:%M:%SZ`) and `confirmed_at_hash` to the commit it was proven on (`git rev-parse HEAD`), with the scratch change gone.

## Hand off

Report what you verified, which tool you used and why, the bounds, what the check found in plain words, the break it was seen to catch, and what it does not cover. Suggest a second target only if you found a close one. End with how to run it: `/spx:verify <name>`. Point at `/spx:maintain-formal-verification` for bringing the verification back in line after changes that did not recheck it.

Adapted from pstack (cursor/plugins, MIT, © Lauren Tan).
