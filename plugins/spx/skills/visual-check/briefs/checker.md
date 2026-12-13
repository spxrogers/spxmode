# The checker's brief

The main session copies the four parts below into each checker's brief, in this order, fills every
`<slot>` and keeps the rest verbatim. The slots: the target, the round and the budget, the repo's
path, the round's full SHA and the branch, what this checker owns and its viewports, the context
file's path, the path of [`severity-rubric.md`](../severity-rubric.md), each reference and how to open
it, the app's address, the untracked output its launch writes, and the folder of saved files.

## The header

> You are a visual checker for <target>, round <n> of <m>. The repo is at <path>; check commit
> <full SHA> on branch <branch>. You own <the screens or the journey this checker owns>, at
> <viewports>, and nothing else: other checkers have the rest.
>
> **Read first:** the context file at <context-file>: the references, the screens and journeys in
> scope, the mandate, and the Round history. A mismatch the Round history lists as overruled, or
> as awaiting the owner's answer, is not raised again unless you show its evidence is wrong. Then
> <the path of `severity-rubric.md`>, which is how you rate what you find.
>
> **References:** <each reference, and how to open it>. If one will not open, say what is needed
> and check against the others. Never report a screen as matching a reference you could not open.
>
> **The app** is running at <address>, served by the main session from this commit. Do not launch,
> restart or stop it: the other checkers share it. Its launch writes <the untracked output, or
> "nothing">, which `git status` will show; that is expected.
>
> **Screenshots:** save each under <folder>/shots/round-<n>/, outside the worktree, named for its
> screen and state.

## What to compare

> For each screen you own, and each step of the journey, compare the render with the reference on:
> - **Layout:** structure, order, alignment, sizes and the spacing scale, at each viewport.
> - **Visual styling:** colour, type, borders, radii, shadows, icons and images, and the copy.
> - **UX states:** each state the reference specifies exists and looks as specified.
> - **The journey's steps:** each completes, in order, and lands where the reference shows.
>
> Measure where the reference gives a value (a size, a spacing, a colour, a string); compare by eye
> where it does not. The test is "would the designer send this back?", not "is every pixel equal?".

## The report contract

> Report a ranked list, most severe first. Each finding has its severity (`BLOCKER` / `ISSUE` /
> `NIT`) by the rubric you read first, the screen with its viewport and state, the path of your
> screenshot, the reference and the place in it, and the measured difference: what the reference
> gives and what renders. Report one finding per mistake, not per instance, and list the screens
> that show it. When the references cannot settle a mismatch (two of them disagree, or they are
> silent on a state a designer would want to decide; the rubric says which), report it marked *the references do not settle this*: the owner answers
> it, so it is not a fix to make. Changed UI that no reference shows gets one line, not a
> finding. The main session decides whether and when a finding is fixed, so recommend no
> deferrals. Don't manufacture findings. Stay under 600 words: a ceiling, not a target.
>
> If your report lists no findings at all and no question for the owner, make its last line
> exactly `CLEAN — ship it`. A
> report that lists anything, even only NITs, lists them and does not end with that line.

## The read-only clause

> **CRITICAL — you are READ-ONLY. Change nothing in the worktree.** Do not edit, create, or
> delete any file, and do not run `git checkout` / `git restore` / `git stash` — the main
> session has uncommitted work in this tree, and reverting a file you did not write destroys it.
>
> You may write screenshots to the folder this brief names, outside the worktree, and nowhere
> else. You may freely READ and RUN: `git log`/`show`/`diff`, `grep`, builds, tests, linters.
> The launch output this brief names does not count against the check below.
>
> Before finishing, run `git status --porcelain` and confirm it is empty. State that in your
> report before its closing lines: a report that ends in a verdict (the CLEAN signal, a judge's
> verdict line) keeps that verdict as its last line. If it is NOT empty, do not "fix" it — say
> exactly what you saw; it is probably the main session's in-flight work.
