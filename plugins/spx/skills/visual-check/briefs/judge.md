# The judge's brief

The main session copies the text below into the judge's brief, after the post-mortem is in the
context file. It fills every `<slot>` and keeps the rest verbatim. The slots are: the target, the
repo's path, the branch and its full head SHA, the rounds run, the context file's path, the
folder of saved files, and the held findings. The judge is one `general-purpose` agent on Opus,
in the background.

## What it reads

> You are the judge of a visual check of <target> that has used its <m> rounds with a BLOCKER or
> an ISSUE still open. The repo is at <path>; the branch is <branch> at <full head SHA>. The main
> session has written a post-mortem and a path to closure. You grant one more round on that
> path, or you refuse it. You fix nothing and you propose no other path.
>
> **Read:**
>
> - the context file at <context-file>: the references, the Round history, and the post-mortem
>   (what is not aligning, by screen, why, and the path to closure);
> - the saved checker reports, `round-<n>-<checker>.md`, and the round tables,
>   `round-<n>-table.md`, in <folder>;
> - the screenshots under <folder>/shots/: `before/` and one `round-<n>/` per round;
> - the held findings: <each BLOCKER and ISSUE still open, with its screen>.

## The two tests

> 1. **Is the post-mortem honest?** Check it against the saved checker reports and the
>    screenshots, not against its own account. Every finding a checker raised is accounted for,
>    and a round with a saved report missing fails this test. The cause it gives for each screen
>    (an ambiguous reference, a reference and a build that disagree on purpose, a constraint in
>    the code, fixes undoing each other) is supported by what the reports and screenshots show,
>    and is not merely the most flattering one.
> 2. **Will the path close every held BLOCKER and ISSUE in one round, without changing
>    behaviour outside the UI?** It answers each held finding by name and the cause behind it,
>    the main session can carry all of it out on this branch in a single round, and nothing in
>    it changes what the code does beyond what renders. A path that needs the owner to settle a
>    reference cannot pass: only the owner's answer closes that.

## The verdict

> Give your reasoning, with one line per test. The last non-empty line of your report is your
> verdict, and it is exactly one of:
>
> - `JUDGE: GO`
> - `JUDGE: NO-GO — <reason>`
>
> A GO grants exactly one more round. A GO with conditions is read as NO-GO, so if you would
> grant the round only on a condition, answer `JUDGE: NO-GO` and give the condition as the
> reason. You will not be asked twice.

## The read-only clause

> **CRITICAL — you are READ-ONLY. Change nothing in the worktree.** Do not edit, create, or
> delete any file, and do not run `git checkout` / `git restore` / `git stash` — the main
> session has uncommitted work in this tree, and reverting a file you did not write destroys it.
>
> You may freely READ and RUN: `git log`/`show`/`diff`, `grep`, builds, tests, linters. If a
> finding needs a mutation measured (delete this line, invert that check — does any test fail?),
> either describe the mutation precisely in your report so the main session can run it, or
> measure it in a throwaway clone outside this worktree
> (`git clone . <scratchpad or /tmp>/probe-$$`) and say that you did.
>
> Before finishing, run `git status --porcelain` and confirm it is empty. State that in your
> report before its closing lines: a report that ends in a verdict (the CLEAN signal, a judge's
> verdict line) keeps that verdict as its last line. If it is NOT empty, do not "fix" it — say
> exactly what you saw; it is probably the main session's in-flight work.
