# lead-plan takes over from the superpowers plugin (2026-12-11)

## Problem

With both plugins installed, brainstorm and plan were split between them, and the step from one to the other went the wrong way. Superpowers' `brainstorming` skill ends with a hard gate, "invoke superpowers:writing-plans and no other skill", so an approved design went to superpowers' planner and skipped lead-plan, whose description had to compete for the same moment. Superpowers' session-start hook also tells the model to invoke a skill on any 1% match, which works against spx's start checks.

## Decision (owner, 2026-12-11)

The owner uninstalls superpowers. lead-plan carries what it needs from it.

- **A pinned copy, not a live reference.** `skills/lead-plan/superpowers/` holds upstream's text at a pinned commit (v7.0.2, `22f0b46`) plus the edits `UPSTREAM.md` lists. `scripts/sync-superpowers.mjs` rebuilds it, `--check` fails CI on drift (in its own workflow, run only when the copy or the script changes), and `--ref` moves the pin. Rejected: fetching from GitHub at run time (every run needs the network, which some cloud environments block) and a git submodule (a marketplace install may not fetch it).
- **Brainstorming lives inside lead-plan, not in a 17th skill.** It runs as the brainstorm phase, on two conditions the owner set. First, it starts when the model sees brainstorming work, as superpowers did: lead-plan's description now opens with superpowers' trigger, and the start check guards only the plan phase. Second, it pauses after the design doc to offer keep going or stop, so brainstorming stays useful for work that never needs a lead plan.
- **The edits.** All three hand-offs to the plan now return to lead-plan's *After the brainstorm* step: the two to `superpowers:writing-plans`, and the short design approved in one message. The spec path drops `superpowers/`, and lead-plan decides when the doc is committed. The two references in systematic-debugging to superpowers skills that are no longer installed are replaced with the step they stood for. Where the copy's text conflicts with lead-plan's rules (its paths, where the doc is committed, its exits, a sub-agent's ownership and isolation), lead-plan's text says so and wins, rather than editing more of upstream.
- **Also taken: systematic-debugging.** Before this change, a check that failed twice went to the human with no investigation. Now the owning sub-agent hunts the root cause first, and a diagnosing sub-agent runs before the lead stops. Not taken, because lead-plan already covers them: test-driven-development (part 6's break-it check proves every test can fail), using-git-worktrees (the isolation model), verification-before-completion (part 6), the code-review skills (review-loop and gauntlet), finishing-a-development-branch (done means a PR), and writing-plans, subagent-driven-development and executing-plans (what lead-plan replaces).

## Consequences

- Outside lead-plan, sessions no longer get superpowers' other skills, such as test-driven-development.
- **spx's own start-up hook (2026-12-12, owner's decision).** Superpowers' hook, which injects `using-superpowers` at every session start, is much of why its brainstorming fires reliably. spx now has its own: `hooks/session-start` injects `hooks/using-spxmode.md` and the plugin's root. The guide is written for spx, not copied. It sorts the skills by how they start, since spx's start checks and owner-only skills do not fit superpowers' "invoke at 1%, no choice". It points bugs at lead-plan's copy of systematic-debugging, and keeps spx's habits: evidence over claims, ask only the owner's calls, the owner merges. `scripts/hook.test.mjs` keeps the guide's skill lists equal to `check.mjs`. In two live `claude -p` runs with only spx loaded, "add a discount code feature" started `spx:lead-plan`'s brainstorm, and "it crashes with a TypeError" read the debugging guide before fixing.
- Under a maestro, a planner child skips the brainstorm: the brief describes the work and the alignment gate settles it with the parent, as before.

## Review round 1 (2026-12-12)

Three Fable reviewers read the change with separate lenses: the code, lead-plan's text, and the guide. What changed as a result:

- **The guide matches on the ask, not the topic.** It now has four kinds (round 2 adds a fifth). *On request* is a new kind for the skills that write assets or install tools: they start only when asked, or when `verify` points to them. Its rows are phrased as asks. `review-loop` and `gauntlet` are alternatives, because the gauntlet runs the loop. Noticing a moment during other work is a one-line mention. A brief from a parent is the ask. Instruction files beat a skill's defaults, not its hard rules.
- **The brainstorm.**
  - It always pauses after a design doc, including one approved in a single message.
  - It writes the doc where the project keeps designs, and never commits it to the base branch without the user's go.
  - On approval it adds an `Approved by` line.
  - The pause names both routes, and the user's choice wins.
  - Calls the doc marks as the model's own are confirmed by its approval; anything it leaves to the builder is a new *assumed* decision.
- **Debugging is bounded.** It goes: a root-cause retry, then one diagnosis sub-agent with its own brief (it owns nothing, changes no tracked file, and stops after phase 3), then its fix as the last retry, then the lead asks. The sub-agent's ownership and isolation rule win over the guide's own steps.
- **Code.** The sync script now:
  - works through symlinks;
  - ignores an exported `GIT_DIR`;
  - cleans up its temp dirs;
  - validates its arguments;
  - checks that the pin's tag still names the pinned commit.

  The hook escapes every control character, and its tests run it with no tools on PATH.
- **Scenarios.** S34 covers a short design approved in one message, built in place. S35 covers an opt-out on large work. S36 covers the bounded debugging sequence, on the template's own rules.


## Review round 2 (2026-12-12)

Three new Fable reviewers checked round 1's fixes and looked for new problems.

- **Code.** `--ref` checks the tag or commit upstream before writing anything. Tags are read peeled. Network failures exit 2, and only those are retried in CI. A leftover in-place sort was removed.
- **The guide.** Matching on the ask had gone too far: it switched off the moments inside your own work, and it moved the brainstorm's "is it settled?" judgment out of the brainstorm. The brainstorm is now its own kind, *Light*, started on any ask to build or change something. Free skills fire on their moment in your own work too. Pointers from `verify` are passed on, not started.
- **lead-plan.**
  - The approved design doc is the work branch's first commit, and rule 2 accepts it.
  - "Keep going" means whatever route the pause said.
  - A spike no longer ends the brainstorm.
  - The debugging sequence now handles a diagnosis with no fix, a checkpoint-level failure, and retry briefs that carry the evidence.
  - The diagnoser may rerun the check, and experiments outside the repository.
- **Scenarios.** S36's fixture no longer gives the cause away. S37 covers "stop here", and S38 an approval that already chooses the route.
- **Still untested by a scenario:** a spike, and the task sub-agent's side of debugging (its ownership and isolation winning over the guide).

## The guide's size (2026-12-12, owner's decision)

The guide is injected at every session start, `/clear` and compaction, so its length is a standing cost. After the review rounds it had grown to 6,991 bytes, against 3,192 for superpowers' `using-superpowers`. Most of the difference was a table mapping moments to skills, which repeated what each skill's own description already says in the session's skill list. The guide now keeps only what a description cannot carry: how each kind of skill starts, the debugging guide (a file, not a skill), verifying before "done", the owner-only skills (hidden from the model's skill list), and the habits and precedence. It is 3,820 bytes, and a test fails above 4,500.

## Final review (2026-12-12)

One more Fable reviewer read the whole change at its merged, trimmed head. Verdict: ready to merge, no blockers. Fixed from it:

- The trim had dropped the line that sends a bug to the debugging guide and not to the brainstorm; it is back.
- The drift workflow's job was named `check`, the same as CI's required job; it is now `superpowers-sync`.
- The selector's skip of the superpowers copy and the `hooks/` scan in the repo check each have a test.

Three smaller items were first left for a follow-up and then folded into this release, on the owner's call, since a later PR would pay for its own CI run anyway: S39, the first scenario that loads the start-up guide itself, so an edit to the guide now selects a scenario run; a root-cause step in the maestro's builder brief, which still escalated after two failures; and a one-word fix in the plan template.

## lead-plan's description (2026-12-12)

The description is what the session's skill list shows, and that list cuts long descriptions off at about 250 characters. The first version claimed every "modifying behavior" ask, bug fixes included, and its plan-phase triggers sat past the cut. Only the start-up guide sent bugs elsewhere, so a session without the hook could pull a bug fix into the brainstorm. The description now says "but not a bug fix" and names the brainstorm and the start of the plan-phase trigger within the first 250 characters. Two live runs with the hook removed: "add a discount code feature" started `spx:lead-plan`, and "Fix app.js so it stops crashing" did not.
