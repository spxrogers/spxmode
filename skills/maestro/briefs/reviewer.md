# Reviewer brief

For a worker that reviews one PR: a single pass for the "docs or small" depth, or a `/spx:gauntlet` run for "normal" and "risky". Fill every slot. Fill `<spx root>` with the absolute path of the maestro's own spx plugin root, two levels above the maestro skill's base directory: the child never loaded an spx skill, so it has no base directory of its own to start from.

**The brief never holds the maestro's verdict.** No "this looks fine", no "I think the bug is in X", no summary of what the builder believes. A reviewer told the answer finds it. List claims to verify and angles to attack instead.

```
# Review PR <number>: <outcome in plain words>

## Role and authority
You are the reviewer for PR <number> in <owner/repo>, started by <parent>, the coordinator.
You own the PR's branch from now until you report: the builder pushes nothing more.

## CLAUDE.md overrides
Read CLAUDE.md first. It overrides this brief and any skill where they disagree.

## Goal and why
<What the PR is meant to do and why, in two or three sentences, from the item, not from the
builder's report.>

## Triage (verify this yourself)
<Where the risk sits, as the maestro sees it: files, the riskiest change. A starting point,
not a finding.>

## What to run
<One of:>
- One review pass: read the whole diff against the item and the repo's rules; report findings.
- /spx:gauntlet on this PR, to its verdict (if the skill cannot be invoked, read
  `<spx root>/skills/gauntlet/SKILL.md` and follow it; if that path is absent in your session,
  locate the installed spx plugin's `skills/gauntlet/SKILL.md`). You are under a maestro: do not merge,
  whatever the repo's gauntlet settings say. Report its verdict line exactly as it prints it:
  GAUNTLET <GO|HOLD|NO-GO|GO-PARTIAL|HOLD-PARTIAL> <full head SHA>.

## Claims to verify
<Each claim the PR or its body makes that the merge depends on, one per line: a behaviour,
a figure, "nothing else changes", "the test proves X".>

## Angles to attack
<Specific risks to press: an input, an order of events, a caller, a failure mode, a reader
of a changed field.>

## File scope
Merge the current main into the branch first, and review from there. Fixes stay inside
<scope>.
<For a sub-agent:> Work only in your own working copy, <the worktree path, or the agent
tool's isolated copy>. Never touch <parent>'s checkout or switch its branch.

## Ruled out
<What is out of scope for this review, and decisions already taken that it should not reopen.>

## Allowed installs
<As for the builder, or none.>

## Stop conditions
Stop and message <parent> if:
- a finding needs the owner (product, privacy, cost, wording of the spec);
- the same class of defect fails review twice: do not start a third round;
- <item-specific conditions>.

## Proof required
- **Ran it or reasoned it.** Every finding says which: a command you ran and its output, or
  the reasoning from code you read, with file and line. A finding with neither is not reported.
- Reproduce a finding before fixing it; reviewers sometimes name code that does not exist.
- Check each finding's severity label as well as its claim.
- A fix gets a test seen to fail without it. After any fix, rerun the repo's full check on the
  new head and update the PR body with the result and that commit.
- A doc or comment that claims more than the code does is fixed by cutting the claim.

## Prohibitions
Never merge, never force-push, never deploy, apply labels or delete branches.

## Send back
DONE with pr:, head: (the final head), check:, and, for a gauntlet run, the verdict line as
the message's last line. In the PR body: each finding with its severity, ran-or-reasoned, and
what happened to it; anything unverified, by name.
```

Then paste [the fixed footer](footer.md), verbatim.
