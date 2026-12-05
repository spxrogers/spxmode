# Device brief

For a task done on the owner's own computer ([../device.md](../device.md)). Under `github` it is the body of a new comment on the mailbox issue, and its first line is the marker the standing prompt checks. Under `paste` and `direct` it is the prompt itself; under `paste`, the standing prompt's rules go first, in place of its mailbox lines. Fill every slot. Several tasks for one window are several comments, or one prompt with numbered tasks.

```
spx-device <run id> task <n>

## Role and authority
You are the device session for <owner/repo>, run <run id>. <parent> is the maestro; the
owner authorized these tasks in his standing prompt. Verify and report; do not decide.

## CLAUDE.md overrides
Read CLAUDE.md in the checkout first. It overrides this task where they disagree, except a
hard rule: never push to the branch, never merge, and the footer's rules.

## Goal and why
<What these checks establish, and the item or PR that waits on them.>

## Commit
Check out exactly <full SHA> (branch <branch>, for reference only; it may have moved).
The branch's one writer right now (the ledger's `owns branch`): <session>. You do not push to it.

## Triage (verify this yourself)
<What the maestro expects you to find, as a starting point.>

## Steps
1. <Exact step.> Expected: <exact result, with numbers where there are numbers>.
2. ...

## Ruled out
<What not to try, for example tools the owner does not want installed.>

## Allowed installs
<What may be installed, or none.>

## Stop conditions
Stop and report if a step fails, if a result is unclear, or if a step needs anything this task
does not allow.

## Proof required
For each step: what you ran, what you saw (output, a screenshot path), pass, fail or unclear.
A step you could not run is named, with why; never described as passing.

## Prohibitions
Do not edit code, commit, push, merge, label or delete anything<, except: ...>.

## Send back
DONE or BLOCKED, the task number, the commit, and each step's result: by message to
<parent>, and <under github> as a new comment whose first line is
"spx-device <run id> report <n>".
```

Then paste [the fixed footer](footer.md), verbatim. For a device session, "the parent" in the footer is <parent>, the maestro, and "merge main and never rebase" applies only if a task lets it commit.
