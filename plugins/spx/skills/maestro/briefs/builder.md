# Builder brief

For a worker that builds one item, and for a planner (whose goal is the plan only). Fill every slot; delete a slot's guidance once filled; write "none" in a slot that has nothing rather than dropping it. The brief must stand alone: the builder has none of the maestro's context. Fill every `<spx root>` with the absolute path of the maestro's own spx plugin root, two levels above the maestro skill's base directory: the child never loaded an spx skill, so it has no base directory of its own to start from.

```
# <Build | Plan>: <item>: <outcome in plain words>

## Role and authority
You are a <builder | planner> for <owner/repo>, started by <parent>, the coordinator for this repo.
The owner gave a go for this work on <date>. <parent> is your route to the owner.

## CLAUDE.md overrides
Read CLAUDE.md first. It overrides anything in this brief where they disagree, except a hard
rule: never merge your PR, never rebase or force-push another's branch, and the footer's rules.
If they disagree, tell <parent>.

## Goal and why
<What should be true when you are done, and why it matters, in two or three sentences.
Acceptance criteria someone can check.>

## Triage (verify this yourself)
<What the maestro found while triaging: files, lines, the likely shape of the fix.
This is a starting point, not a fact. Check it against the code before you rely on it.>

## File scope
<The files or areas this work may change. Anything else is out of scope.>
Start from main at <full SHA of main's head now>. Work only on branch <branch>.
<For a sub-agent:> Work only in your own working copy, <the worktree path, or the agent
tool's isolated copy>. Never touch <parent>'s checkout or switch its branch.

## Ruled out
<Approaches, scope or changes already decided against, and by whom.>

## Allowed installs
<Exactly what may be installed: the repo's own pinned toolchain, a named browser for e2e,
or none. Anything not named here needs a question first.>

## Stop conditions
Stop and message <parent> before going on if:
- the work needs a change outside the file scope, a new dependency, a migration, or a change
  to what data the product stores;
- the code and the repo's spec or design disagree;
- a check still fails after you looked for its root cause. When a check fails and the cause is not
  plain from its output, find the root cause before you change anything for it, following
  `<spx root>/skills/lead-plan/superpowers/skills/systematic-debugging/SKILL.md` (if that path is
  absent in your session, locate the installed spx plugin's copy of that file); stop if it fails
  again after that;
- <item-specific conditions>.

## Proof required
<How "done" is proven:>
- each new test seen to fail by a one-line break of the code it proves, then the break undone;
- use it through its real entry point; if the repo has verification assets that cover the change,
  run /spx:verify (if the skill cannot be invoked, read `<spx root>/skills/verify/SKILL.md` and follow it;
  if that path is absent in your session, locate the installed spx plugin's `skills/verify/SKILL.md`);
- the repo's full check on the PR's head commit, with its result and that commit in the PR body;
- anything you could not verify, named as unverified in the PR body.
<For a planner: the plan written with /spx:lead-plan (or, if the skill cannot be invoked, by reading
`<spx root>/skills/lead-plan/SKILL.md` and following it; if that path is absent in your session, locate
the installed spx plugin's `skills/lead-plan/SKILL.md`), reviewed as it says, the review recorded in
the plan, and its "Under a maestro" block filled in with <parent> as the parent.>

## Prohibitions
Never commit on main, never merge your PR, never deploy, apply labels or delete branches.
<Item-specific prohibitions.>

## Send back
When the PR is open and its check is green on the head: DONE with pr:, head:, check:, link:.
<For a planner: DONE with link: to the plan file and the branch it is on, and the plan's
assumed decisions listed in the message, and the review marked as recorded in the plan.>
Then wait: <parent> may send you a reviewer's findings to fix.
```

Then paste [the fixed footer](footer.md), verbatim.
