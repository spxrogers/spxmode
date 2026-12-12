# lead-plan takes over from the superpowers plugin (2026-12-11)

## Problem

With both plugins installed, brainstorm and plan were split between them, and the step from one to the other went the wrong way. Superpowers' `brainstorming` skill ends with a hard gate, "invoke superpowers:writing-plans and no other skill", so an approved design went to superpowers' planner and skipped lead-plan, whose description had to compete for the same moment. Superpowers' session-start hook also tells the model to invoke a skill on any 1% match, which works against spx's start checks.

## Decision (owner, 2026-12-11)

The owner uninstalls superpowers. lead-plan carries what it needs from it.

- **A pinned copy, not a live reference.** `skills/lead-plan/superpowers/` holds upstream's text at a pinned commit (v7.0.2, `22f0b46`) plus four listed edits. `scripts/sync-superpowers.mjs` rebuilds it, `--check` fails CI on drift, and `--ref` moves the pin. Rejected: fetching from GitHub at run time (every run needs the network, which some cloud environments block) and a git submodule (a marketplace install may not fetch it).
- **Brainstorming lives inside lead-plan, not in a 17th skill.** It runs as the brainstorm phase, on two conditions the owner set. First, it starts when the model sees brainstorming work, as superpowers did: lead-plan's description now opens with superpowers' trigger, and the start check guards only the plan phase. Second, it pauses after the design doc to offer keep going or stop, so brainstorming stays useful for work that never needs a lead plan.
- **The edits.** The two hand-offs to `superpowers:writing-plans` now return to lead-plan's *After the brainstorm* step. The two references in systematic-debugging to superpowers skills that are no longer installed are replaced with the step they stood for. Nothing else in upstream's text changes.
- **Also taken: systematic-debugging.** Before this change, a check that failed twice went to the human with no investigation. Now the owning sub-agent hunts the root cause first, and a diagnosing sub-agent runs before the lead stops. Not taken, because lead-plan already covers them: test-driven-development (part 6's break-it check proves every test can fail), using-git-worktrees (the isolation model), verification-before-completion (part 6), the code-review skills (review-loop and gauntlet), finishing-a-development-branch (done means a PR), and writing-plans, subagent-driven-development and executing-plans (what lead-plan replaces).

## Consequences

- Outside lead-plan, sessions no longer get superpowers' other skills, such as test-driven-development.
- **spx's own start-up hook (2026-12-12, owner's decision).** Superpowers' hook, which injects `using-superpowers` at every session start, is much of why its brainstorming fires reliably. spx now has its own: `hooks/session-start` injects `hooks/using-spxmode.md` and the plugin's root. The guide is written for spx, not copied. It sorts the skills by how they start, since spx's start checks and owner-only skills do not fit superpowers' "invoke at 1%, no choice". It maps each moment of a change to a skill, points bugs at lead-plan's copy of systematic-debugging, and keeps spx's habits: evidence over claims, ask only the owner's calls, the owner merges. `scripts/hook.test.mjs` keeps the guide's skill lists equal to `check.mjs`. In two live `claude -p` runs with only spx loaded, "add a discount code feature" started `spx:lead-plan`'s brainstorm, and "it crashes with a TypeError" read the debugging guide before fixing.
- Under a maestro, a planner child skips the brainstorm: the brief describes the work and the alignment gate settles it with the parent, as before.
