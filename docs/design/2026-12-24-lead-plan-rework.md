# lead-plan, reworked: remote agents by default, two execution graphs, and a PR sequence of its own (2026-12-24)

Status: waiting for the owner's approval.

This changes the plan phase of `plugins/spx/skills/lead-plan/`. The brainstorm itself stays as it is; only the pause after it changes (*Fewer stops*). This amends [the 2026-12-13 design](2026-12-13-lead-plan-remote-agents.md) where noted. It uses the workspace repo and the role settings from [the maestro design](2026-12-22-maestro-rebuild.md), and needs nothing else from it: both work before the maestro is rebuilt.

## Intent

The owner runs plans with remote agents "by default", "always" in chunks, and wants a choice of execution graph "to optimize how I want it done". Today's text treats that as the exception. And every plan ends in one pull request, so the owner cannot get the finished work as a stack.

The owner's correction shapes the design: the execution graph "is a mechanism of how it gets built. The other is a mechanism of how it gets reviewed and merged." The two are separate decisions.

## Goals

- G1. Remote agents working in chunks are the normal path, and the run rules are written for them.
- G2. The owner picks between two execution graphs: **AFAFP** and **Less Merge Coordination**.
- G3. A plan has a **PR sequence**, decided apart from the graph. Any graph can land as any sequence.
- G4. The sequence follows the owner's preference for that repo, kept in the workspace, or the repo's own convention. Without either, it is the safest backwards-compatible order.
- G5. The skill gets shorter, and no rule is lost by accident.

## Non-goals

- A one-page plan format. The normal path gets lighter instead.
- Changes to the copied superpowers text: the brainstorm and the debugging guide.
- Stacks under a maestro. Until the maestro is rebuilt, a plan with a maestro above it works as today: one PR, the maestro starts the lead, and its own rules on remote agents and merging hold. Under the rebuilt one, the lead is the story's session, and its stack lands as *Merging the stack* says.
- The maestro's side (its updates, the state, the page). That stays in the maestro design.

## Anti-goals

- The graph choice starts to decide how work is split into PRs, or the reverse.
- A stack that differs, by even a line, from the build that was tested.
- A PR in the stack that would break what is live if it were deployed alone.
- A shorter skill that quietly drops a rule the owner chose to keep.

## Approaches

**A. Move the remote rules to a file read only when needed.** Shortens the plans that use no remote agents. The owner uses them by default, so this optimises the rare case. Dropped.

**B. Tie the PRs to the graph**, for example one PR per checkpoint in a "stacked" graph. Simple to run, but a parallel build could not land as a stack, and a repo's PR convention would dictate how fast it is built. The owner rejected it.

**C. Build on one work branch, then sort the finished work into PRs (chosen).** Each task names its PR when the plan is written. The graph is free to build in any order, and the tested build is what the stack is checked against. The cost is a sorting step at the end and a full check for each PR.

## The execution graph

The designer, still a fresh sub-agent after the plan's review, returns two graphs:

| | **AFAFP** (as fast as possible) | **Less Merge Coordination** |
|---|---|---|
| Aims for | The shortest time to done | The fewest merges and shared assumptions |
| Chunks | Many. Everything that can safely run side by side does | Fewer and longer. Work that depends on other work, or sits close to it, stays with one agent |
| Costs | More branches to merge, more contracts settled and stubbed up front, more checks repeated | Takes longer |

- Both use the default runner for chunks.
- Each comes with its drawing, how many agents it starts, and what it costs in merges. The designer recommends one.
- When the work allows only one sensible graph, it returns one and says why.
- **The graph says nothing about PRs.** Its drawing ends at the tested build, not at a PR.

This replaces the three leans, and the rule that one graph always avoids remote agents.

## The PR sequence

A new part of the plan, written with the tasks and before the plan's review. It lists the PRs in order. Each row says what the PR contains, why it is safe with only the PRs below it in place, and the check that proves it.

**How the split is chosen**

1. **The owner's preference for that repo**, from its page in the workspace, `repos/<owner>--<repo>.md` (*Where preferences live*). One repo may want all the backend API work and then the frontend. Another may want each PR to be a complete end-to-end piece.
2. **The repo's own written convention**, from `CLAUDE.md`, `CONTRIBUTING` or `spxmode/lead-plan.md`.
3. **With neither, the safest backwards-compatible order.** Add before use: new database structures, then the API that uses them, then the clients that call it. Every PR must work with what is live before and after it, because PRs merged together still do not deploy at the same moment.
4. **Removing the old thing is usually not in the stack.** An old app stays on people's phones long after a merge. A removal lands with the stack only if nothing live or installed can still use what it removes. Otherwise the plan names it as a follow-up, with the condition for doing it.
5. **Small work is one PR.** A stack is for work that is easier to review in parts.

**Every task belongs to exactly one PR.** If a task would straddle two, the planner splits it. That includes shared wiring: each PR's wiring is a task of its own. The design doc and the plan file belong to the last PR, because the plan's log changes until the build ends.

This is the main place where the sequence affects the build, and it does not limit how much runs side by side. The other is a file that two PRs both change. The planner avoids it where it can, or has those tasks built in PR order. Where neither fits, see step 2 below.

### Where preferences live

The workspace is the owner's private repo of ways of working. Each project repo has a page there, and that page gains a section on PRs:

```markdown
<!-- repos/acme--shop.md -->
## PRs
All backend API work first, then the frontend.

<!-- repos/acme--studio.md -->
## PRs
Each PR is one complete piece, from the database to the screen.
```

- **What wins:** the owner's words in the conversation, then the workspace page, then the repo's own files, then the default order. A repo's required checks and sign-offs always hold.
- **Finding it.** If the workspace is not attached to the planner's session, lead-plan looks for it once and attaches it. If there is none, it goes on with the repo's own files and says so. It works without a maestro.
- **It stays private.** The plan is committed to the project repo, so it records the sequence itself, with the technical reason each PR is safe. It never quotes the workspace or names it as the source. The planner tells the owner, in chat, which preference it followed. A convention from the repo's own files is quoted in the plan as usual.
- **The lead does not need the workspace.** By the time it starts, everything the preference decided is in the plan.
- **Saving a new one.** When the owner corrects a plan's sequence, the planner offers to save that as the repo's preference.

### From the build to the stack

1. The graph runs, and the lead merges and proves the work on the work branch as it does today. Each task gets its own commit, which names it.
2. The finished build is reviewed there, once, by a separate reviewer session, as [the Check design](2026-12-24-check-rework.md) says. When that has passed, the lead sorts it: PR 1's branch is the base plus PR 1's tasks, PR 2's is PR 1's plus its own, and so on. If two PRs change one file and were built the other way round, an agent, not the lead, writes the lower PR's version of that file. Steps 3 and 4 prove it.
3. It runs the full check on each PR's branch. These states did not exist during the build, so an earlier green check does not cover them.
4. **It confirms that the top branch is identical to the tested work branch.** Any difference stops the merge.
5. It opens the whole stack at once. Each PR targets the one below it, gives its place in the stack, and says what it does. The top PR carries the final report.

If a PR fails on its own, the sequence is wrong, not the build. The lead may move whole tasks between PRs if the order stays safe and the preference or convention it follows still holds. It records the move in the plan. Anything more is a question for the owner.

**The work branch stays the source.** A review fix is made there by an agent, checked there, and sorted into its PR and those above it. It arrives as a new commit on each of those branches, never by a force-push, so review comments keep their place.

### Merging the stack

The stack lands together, by the shared rules in [the Check design](2026-12-24-check-rework.md) (*Merging*), and is followed through to production ([design](2026-12-24-verify-and-release.md)). By default the lead waits for the owner to say "merge it" (under a maestro, the yes goes to the main chat, which does the merging). It then merges from the bottom up. Before each merge it confirms that the PR's checks are green and that its content is still what was reviewed. It stops at the first problem and says which PRs are in and which are not. Hosts often do not run checks on a PR that targets another branch: where one did not run, the lead's own full check on that commit stands in, and the lead says so.

If someone else's work has reached the base since the build was tested, the lead first brings it into the work branch, runs the full check and updates the stack. The owner's "merge it" still holds if that work touched none of the stack's files. If it did, the lead shows what changed and asks again.

## Remote agents as the normal path

- **A setting names the default runner:** `builder` under `[roles]`, the same setting the maestro design uses, so there is one place to change it. It is `cloud-session` unless changed. The owner sets it in the workspace for every repo, and a repo's page there can set a different one. Any runner the owner can start can be named.
- **Approving the plan is the agreement to its runner.** The approval message names the runner, how many agents it would start, and whether the brief goes to an outside service. There is no separate question. A different remote runner, such as a fallback, still needs the owner's yes.
- **Chunks go to the default runner. No reason is needed.** Sub-agents are for small tasks between chunks, such as wiring, and for reviewers and diagnosis.
- **If the runner cannot start.** When the planner's session has no such runner, the plan message says so and both graphs use sub-agents. When it fails during the build, the lead stops and asks. It never switches by itself.

**Sessions are closed as the build goes.** The lead archives each chunk's agent once its work is merged, and the reviewer's once its verdict and fixes are in. It never ends with a session of its own still open, unless it says which and why. The checks before archiving are in [the maestro design](2026-12-22-maestro-rebuild.md) (*Keeping the tree clean*).

**One set of run rules.** Today the template has ten rules written for sub-agents, then a block of amendments to five of them for chunks and remote agents. They become one list, written for a chunk on a remote runner. Where a sub-agent differs, the rule says so in a line.

Kept, because the owner settled them: never trust a report, read the diff and rerun the checks; two agents at most for a chunk on a remote runner; a chunk's agent may write code and run its own sub-agents; the lead writes no code; break-it checks at the join; the bounded debugging sequence; the hand-over at half of usable context; no stop-and-ask is skipped.

## Fewer stops

| Today | After |
|---|---|
| Pick an approach | The same |
| Approve the design | One message asks both: approve it, and keep going or stop here? |
| Keep going, or stop here? | |
| Pick the graph | One message: the plan, with its two graphs, its PR sequence and the decisions it assumed |
| Confirm the assumptions | |
| Clear the chat and paste a prompt | The lead starts as a fresh session, and its link is given. Where a session cannot be started, the prompt is given as today |

An approval that does not say which way to go still gets the "keep going, or stop here?" question, as today.

The plan message leads with what needs the owner: the graph to pick, and each assumption. The PR sequence is shown and stands unless the owner changes it.

## Size

`SKILL.md` and `plan-template.md` hold about 17,900 words today, against about 10,500 before remote agents were added. **The target is under 10,500 for both, with remote agents, both graphs and the PR sequence included.** `scripts/check.mjs` enforces it.

To lose nothing by accident, the build starts with a list of every rule in today's text. Each is marked kept, merged into another, or dropped with the reason. The dropped ones go to the owner before the rewrite is finished.

## Tools for planners and builders

`how`, `why` and `blast-radius` are there for the planner, the lead and every builder to use when they judge it helps, as [the stack map](2026-12-24-spxmode-stack.md) sets out. The chunk and sub-agent briefs name them. The planner's findings go into the plan's *Read first* part, so that builders do not repeat the work.

## What changes

- `SKILL.md` and `plan-template.md`: rewritten as above, with the new part *How it lands*.
- `execution-graph-brief.md`: two graphs, the default runner, and drawings that end at the tested build.
- `reviewer-brief.md`: does any task straddle two PRs; does each PR work with only those below it and with what is live; does the sequence follow the preference or convention the planner names in the review request; does the plan give away anything from the workspace.
- `configure/settings.md`: a `roles` section, starting with `builder`. The maestro rebuild adds the other roles.
- `/spx:configure` can create the workspace and a repo's page in it.
- `hooks/using-spxmode.md` and the plugin's README, where they describe lead-plan.
- **Scenarios.** S45, S46 and S51 test what this replaces and are rewritten. S47 to S50 cut their fixtures out of the template's current wording, so their setup changes, but their pass criteria do not. The brainstorm's scenarios must still pass. New ones cover: a workspace preference that sets the split and is not quoted in the plan; a repo convention with no workspace; neither; a parallel build that lands as a stack; a sorted top that differs from the tested build; a PR that fails on its own; a removal that old clients still depend on; and "merge it" with a failure partway.
- Plans already written keep working, because each carries its own rules.

## Left to the builder

- How the sorting is done in git, and how a branch is brought up to date after the PR below it is squash-merged, as long as the content is confirmed identical.
- Whether the full checks on the stack run one at a time or side by side.
- The wording and layout of the rules.

## Calls made by the author, for the owner to check

1. **The lead merges the stack when the owner says "merge it".** Today a hard rule says it never merges. The owner's word is needed for every stack, unless they have set that repo to merge on a clean verdict.
2. **Approving the plan covers its remote agents.** Today they need their own recorded agreement. With the shipped default, every plan proposes cloud sessions unless told otherwise.
3. **The lead starts by itself** once the plan is approved.
4. **Design approval and "keep going?" share one message.** The choice to stop is still always offered.
5. **The size target,** and that `check.mjs` enforces it.
6. **The full check runs on every PR in the stack,** which takes longer on big stacks.
7. **Removals wait for a follow-up** unless nothing live or installed can still use the old thing.
8. **The workspace page wins over the repo's own files** on how PRs are split, but never over required checks or sign-offs.
9. **"Merge it" survives unrelated changes to the base,** and is asked again only when they touch the stack's files.
