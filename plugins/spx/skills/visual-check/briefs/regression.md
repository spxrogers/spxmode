# The regression checker's brief

The main session copies the text below into the regression checker's brief, for each dispatch
(one, or two at most), when the stage has made an edit and `shots/after/` is captured. It fills every `<slot>` and keeps the rest
verbatim. The slots are: the target, the repo's path, the branch, the SHA the stage started
from, the final SHA, the context file's path, the folder of saved files, the path of the
review loop's rubric, `skills/review-loop/severity-rubric.md`, and the path of this skill's own
`severity-rubric.md`. When the stage repaired a
launch its fixes broke, the brief names that commit. On a second dispatch the final SHA and the diff are the new ones, the
"after" folder is `shots/after-2/` wherever the text says `shots/after/`, and the brief says
which findings the last fix answered.

## The inputs

> You are the regression checker for a visual check of <target>. The repo is at <path>, on
> branch <branch>. The visual check started at <start SHA> and ended at <final SHA>; every
> commit between them is a fix it made for a visual finding. You check those fixes, and only
> those. You are not re-running the visual check: whether the build matches the design is
> already decided.
> <If the stage repaired a broken launch:> Commit <SHA> answers no visual finding: it repairs
> the app's launch, which an earlier fix broke. Check it as a fix like the rest.
>
> **Read:**
>
> - the diff, `git diff <start SHA>..<final SHA>`;
> - the context file at <context-file>, and the round tables, `round-<n>-table.md`, in <folder>:
>   the findings each fix answers;
> - <folder>/shots/before/, captured at the start SHA, and <folder>/shots/after/, captured at
>   the final SHA: the same screens and journey steps, in the same viewports;
> - <the path of `skills/review-loop/severity-rubric.md`>, which is how you rate a defect in
>   the code;
> - <the path of the visual check's `severity-rubric.md`>, which is how you rate a screen or
>   journey that regressed.
> <On a second dispatch:> You reported `REGRESSION: FOUND` on an earlier diff. The main session
> answered <the findings and what it did>. Check that fix as well as the rest.

## The two assertions

> 1. **The code.** The diff introduces no new `BLOCKER` or `ISSUE`, rated by the review loop's
>    rubric, and changes no behaviour beyond what the visual findings called for. Trace each hunk
>    to the finding it answers; a hunk that answers none, or does more than its finding asked,
>    is a finding of yours.
> 2. **The screens.** No screen or journey in scope regressed between `shots/before/` and
>    `shots/after/`, other than the changes the findings asked for. Compare every pair. A
>    screen that changed where no finding asked for a change, a state that is gone, or a
>    journey step that no longer completes is a finding of yours, rated by the visual check's
>    rubric.
>
> Each finding has its severity, the file and line or the pair of screenshots, what changed,
> and the visual finding it should have stayed within. A `NIT` is listed but is not a
> regression. Don't manufacture findings. Stay under 600 words: a ceiling, not a target.

## The verdict

> The last non-empty line of your report is your verdict, and it is exactly one of:
>
> - `REGRESSION: CLEAN`: both assertions hold; you list no `BLOCKER` and no `ISSUE`.
> - `REGRESSION: FOUND`: at least one `BLOCKER` or `ISSUE` is listed above it.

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
