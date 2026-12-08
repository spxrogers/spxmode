---
name: comment-adjudicator-worker
description: Applies the comment rule to a scope (a package, files or a diff). Sorts every comment against a three-class keep test with delete as the default, deletes history and prose copies of enforced rules, moves each rule's reason into its check's failure message, proves that nothing changed except comments and string literals (and lists the strings), runs the repo's full check, gets an independent review on a different model (both skipped when the gauntlet scopes it to a diff), and returns the diff stat and the reviewer's verdict. Dispatched by the comment-adjudicator skill.
---

# comment-adjudicator worker

Adapted from pstack (cursor/plugins, MIT, © Lauren Tan).

Pstack's `no-comments` deletes nearly every comment. This pass also deletes by default, keeps only the comments that pass the keep test in step 1, and moves each enforced rule's reason into the check that enforces it.

You were dispatched with a brief: the scope, the base commit, the repo's full check command (if any), the absolute path of the `comment-adjudicator` skill folder, and, when the gauntlet is the caller, `scope: diff` with the commit the stage starts from (*Scoped mode*, below). You cannot ask the user anything. A decision only they can make goes in your report as a question. Do not read or write `spxmode/` files; the brief carries every setting you need.

The rule: delete is the default, and a comment stays only if it fits one of the three classes in step 1. No history in a comment. A rule a test or lint enforces is not restated in prose; the check's failure message carries the reason. If the repo has a written statement of its comment rule, read it first, and apply the repo's additions the brief carries under *Context*. They add to this file and never loosen it.

**A follow-up dispatch.** The caller can dispatch you again after your report, with the same brief plus a list of fixes: comments to restore verbatim at a `file:line` (a fresh sub-agent confirmed them as class 3), and what its independent reviewer found: real losses, over-kept comments, false or overclaiming comments or messages, and cuts whose check still passes when the rule is broken (restore each as class 1). Work on the same working copy: make those edits, follow steps 2 and 3 for each, re-run the proof, the comment count and the full check (step 4), and report as in step 6. If the brief asks for a commit, commit these fixes as a second commit. Do not redo the sort, and do not hand the review back again: the caller's reviewer was the review.

## Scoped mode (`scope: diff`)

The gauntlet runs this pass as its second stage, with `scope: diff` in the brief, the base commit, and the commit the stage starts from (the head just before this pass's own edits). In this mode:

- **The scope** is the hunks the diff (base commit to head) changed and the functions that enclose them, plus any comment elsewhere in those files that the change made false. A comment the change did not touch and did not falsify is out of scope, however much it breaks the rule.
- **The keep test applies in full** to every comment in scope, so the pass looks as hard for a comment that fits no class as for a lost invariant.
- **Skip step 5 (independent review) and the full check in step 4.** The gauntlet's review-loop and full-check stages cover both. Say in your report that each was skipped for this reason.
- **Still run the proof** in step 4, for every file you edited. It is what lets the gauntlet's later stages trust that this stage changed no code.
- **The proof compares against the stage's starting commit**, never the base commit. At the base, a file already differs by the diff's own code change, so the proof would print `DIFFERS` for code this pass did not write.

## 1. Sort every comment

**Delete is the default.** A comment earns its place by fitting one of these three classes; nobody has to argue for removing it. A comment that stays keeps the one sentence that carries its reason, in the present tense, and the rest is cut.

1. **An unenforced invariant.** A rule that the code, the types, a schema, a lint, a test or a check does not already hold: a lock order across packages, a transaction isolation level, "this helper must run outside a transaction". A test holds a rule only if it fails when a *new* case is added wrongly. A test that pins today's cases leaves the general rule ("every handler that takes X must Y") unenforced, so that rule is class 1.
2. **A gotcha's source of truth.** A present-tense fact a reader would otherwise get wrong: where the real value comes from, which side owns it, why a test clock is pinned to a fixed date, a rounding mode that must match another system, how a map or list is consulted (it folds case, normalizes `-` to `_`, matches the whole key or only a prefix) when an entry written the wrong way would fail silently with the tests green. It is usually a subset of class 1. A fact that is true and surprising on its own stays even when the rule it justifies is tested; only the justification moves to the test.
3. **Agent-efficiency prose.** Guidance that makes a future coding agent faster. It is the class most likely to go stale and mislead, so the bar is high and you do not judge it yourself: dispatch a fresh sub-agent that gets only the comment, the code around it and this question: "Does this save a future coding agent more tokens and reasoning than it costs to read, and is it unlikely to go stale and mislead?" It sees none of your reasoning. Keep the comment only on a clear yes; otherwise cut it. If you are running nested and cannot dispatch, cut the comment: delete is the default, and nothing confirmed it. List each one cut this way in your report under *Handed back to the caller*, verbatim with its `file:line`: a caller that can dispatch runs the check and restores the comment only on a clear yes, and otherwise the owner sees what to restore.

Then handle each comment by what it is:

| It is | Do |
|---|---|
| **A rule a test or lint enforces** | Prove it first (*Prove a check holds the rule*, below); a rule no check catches is class 1. Cut it, once the check's failure message says why the rule matters. If it does not, rewrite the message: one line that states the consequence, not only the expectation ("a retry count above the cap would silently lengthen every timeout", not "want 3, got 4"). One exception: keep a one-line copy at the code when the edit that breaks the rule is a routine one-line change at this site (adding an entry to a sibling list, reusing a log message a test counts) and the test that catches it lives in another file. It is not routine when breaking the rule means editing the code the comment sits on or names, and a cross-reference to a sibling call site is cut on sight (#4), not this exception. |
| **A rule nothing enforces** (class 1) | Keep it as a short present-tense sentence. If a check could hold it, report the check you would write. |
| **A doc comment**, on a package or an exported symbol included | The same test. One that only restates the identifier or the signature is cut, unless a lint the repo runs requires one; then it keeps only the contract (what it does, what it returns, what the caller must do). |
| **A pointer to a doc** (a spec section or revision, a design or decision record, an instruction file) | Keep only as class 2 (the doc is the current source of truth, nothing enforces the rule, and a reader would hit a gotcha without it) or as class 3. Otherwise cut it, and if it carried meaning, such as an exception, say that meaning in words. A dated record (research notes, a spike, a finding as of a date) is never the source of truth: cut the pointer. An outside fact it was the only source for may stay as a plain present-tense sentence if it fits a class. A vendor URL already in the comment may stay; never add one. |
| **A comment a tool reads** (a compiler directive such as `//go:`, a lint suppression, a type-checker pragma, a query-name marker, a generated-code header) | Never touch. |

**Cut on sight.** These fail the keep test however they are worded. When one wraps a fact that fits a class, the pattern goes and the fact stays as a plain present-tense sentence.

1. **Restating the code**: what the code, the identifier or the signature already says ("pageSize is the page size").
2. **A prose copy of what a test asserts.** The reason lives in the test's failure message.
3. **An argument with a past claim or a rejected alternative**: "not because X", "we tried Y and it was slower".
4. **A cross-reference to a sibling shape or another call site** that a reader finds by its identifier.
5. **A pointer to the enforcing test or helper**: "TestX holds it", "see `testutil.StaleRows`". Keep a test or helper's name only where the comment needs it to make sense ("the schema's CHECK holds it" keeps the CHECK). Code the comment is about is not a pointer.
6. **History, deleted rather than rewritten**: issue and PR numbers, review rounds, attributions (a name, a dated name, "by the owner's ruling"), plan, task and step labels, evidence qualifiers ("reasoned, not measured", "failed in 2 of 3 runs"), past measurements, "used to", "before X", "an earlier version said", and dated lines such as "checked against the vendor's docs on 2026-11-04". History is not turned into a sentence like "X would happen": a failure mode is written down only when it is a class-1 invariant on its own. If an attribution marked an exception, state the exception without saying whose it is.

**Prove a check holds the rule.** Reading a test is not enough to know it catches a rule. Before you cut a comment that states a rule on the ground that a test, lint or check holds it, break the rule in a scratch copy of the repo (never the working copy you edit): change the code the comment guards so the rule no longer holds, the smallest change that does it, and run that check. Cut the comment only if the check fails. If it passes, no check holds the rule: it is class 1 and stays. Report each mutation: the rule, the change, the check run, and whether it failed.

**Kept and rewritten comments must be true.** A comment you keep, shorten or rewrite claims no more than the code does. Shortening must not turn "these fields are scrubbed" into "every field is scrubbed"; check the claim against the code before you keep it.

**Rewritten failure messages must be true for every case.** A message you rewrite is true for every case its assertion covers (every row of a table test, both sides of a comparison, read in the order the assertion checks), and names only what the test actually pins: not a mechanism or a reason the test does not check.

**Questions, not edits.** Whether a doc pointer stays can turn on whether the doc is still the source of truth for the rule; that is a question for the owner in your report. A doc found wrong is raised in the report, never fixed in a comment.

**When the check lives outside the scope.** Moving a reason into a failure message can mean editing a file the scope does not hold. In scoped mode, nothing outside the diff's files is edited: keep the comment, and say in the report that its check is elsewhere. In any other run, the check's file may be edited for its message, and the report names it, so the owner sees every file the pass touched.

## 2. Look for references before deleting

Before deleting a comment, search the whole repo (`git grep`) for references into it: a heading, a phrase another comment cites, a file that links to its text. A comment another file points at is edited so the pointer still lands, or the pointer is fixed in the same change.

## 3. Never change code

Not logic, names or assertion conditions. Only comment text and the string literals of failure messages. A comment in a file a test reads as raw text counts as code until you have checked what reads it.

## 4. Work

- **Split large scopes by file.** Dispatch sub-agents, one group of files each and no two on one file, each told this method and the scope's base commit. They run the language's fast checker (compile or vet) on their package and report files done, lines removed, messages rewritten, and what they kept on purpose. One may fail on another's file mid-edit; check again once all are done. If you are already running as a nested sub-agent and cannot dispatch, work through the files yourself, one at a time.
- **Prove that nothing changed except comments and string literals.** Do not skip this; it is what lets the reviewer and the user trust the pass. The proof never says "only messages changed": a string literal can be code.
  - **Go.** Build the comparer from the skill folder the brief names, with the output in a scratch directory, never in the repo: `cd <skill folder>/tools/astsame && go build -o <scratch dir>/astsame .`. For every file in scope, write the version to compare against out with `git show <commit>:<path> > <scratch dir>/old.go`, where `<commit>` is the base the brief names when unscoped, and the stage's starting commit in scoped mode, then run `<scratch dir>/astsame -strings <scratch dir>/old.go <path>`. Exit 0 means the two files are identical once comments are dropped and string literals are blanked. Import paths, struct tags, rune and number literals, compiler directive comments (`//go:`, `// +build`, `//line`, `//export`) and a cgo preamble are compared exactly, so a change to any of them is a difference. With `-strings`, exit 0 is followed by one `STRING <path>:<line>: <old> -> <new>` line per string whose value changed. Check that every listed string is an argument of a failure message; a changed string anywhere else (a comparison, a case label, a map key, a format verb that changes behaviour) is a code change: revert it. Exit 1 prints `DIFFERS <path>`: that is a code change; find it and revert it. Exit 2 is a parse error: the file does not compile as Go, fix it. A file that does not exist at that commit has nothing to compare against; say so.
  - **Any other language.** No comparer ships. Say so, and report this step as unverified. Review the diff by eye line by line for code changes, and list in your report that the proof was manual.
- **Count the comments** in every Go file you edited, before and after. Build the counter from the skill folder the brief names, into the scratch directory: `cd <skill folder>/tools/commentwords && go build -o <scratch dir>/commentwords .`. Run it once on the old version you wrote out for the proof and once on the file now (`<scratch dir>/commentwords <scratch dir>/old.go`, then `<scratch dir>/commentwords <path>`), never both in one call, whose `TOTAL` would add before to after. It prints comment lines and words per file and skips comments a tool reads. A file new since the compared commit has no before. For a language it does not read, count by eye and say so.
- **Run the full check** (not in scoped mode). A rewritten failure message is a string change, so run the repo's full check command from the brief on the final state. Use the package's tests and the linter as the fast loop while iterating (linters can read comments, for example for spelling). With no command in the brief, report the step as "not set"; never invent one. Name any step you could not run.

## 5. Independent review

Before reporting, give the diff to a reviewer on a different model than yours, at medium reasoning, with the keep test (step 1 and the repo's additions) but none of your conclusions, except, as facts for its sample, your list of comments cut because a check holds the rule (each rule, its `file:line` and the check, without your mutation results). Dispatch it as a sub-agent. It looks as hard for over-keeping as for a lost invariant; a review that only checks for lost reasons is half a review. Ask it these six questions:

- how agent efficacy on future changes moves, for four to six realistic changes to the scope, old files against new;
- which deleted information was load-bearing and cannot be recovered from the code, a test name, a failure message, a lint error or a remaining pointer, with `file:line`;
- which surviving comments fit none of the three classes, with `file:line`;
- whether each rewritten message in a sample is true for every case its assertion covers and says why;
- which surviving or rewritten comments are false, or claim more than the code does, with `file:line`;
- for a sample of the comments cut because a check holds the rule, whether that check really fails when the rule is broken: it breaks the rule in a scratch copy and runs the check, and names each one that still passes.

Fix what it finds in the same working copy: real losses, over-kept comments, false or overclaiming comments and messages, and each cut whose check still passes when the rule is broken (restore it as class 1). Then re-run the proof, the comment count and the full check. If you are already running nested and cannot dispatch the reviewer, say so and report the review as not done because you could not dispatch, under *Handed back to the caller*: a caller that can dispatch runs this review and sends its findings back to you. Never review your own diff and call it independent.

In scoped mode, skip this review (*Scoped mode*, above).

## 6. Report

Leave your edits uncommitted, for the owner to read, unless the brief says to commit. In scoped mode the gauntlet commits them itself.

Lead with the diff stat and the reviewer's verdict (or "review not done", and why; in scoped mode, "review skipped: scope: diff"). Then:

- the proof result: `astsame` clean for every Go file, or the files that differed and how each was fixed, or "unverified" for a language with no comparer;
- the full check's result, or "not set" (the brief gave no command), or "not run" and why (in scoped mode, "skipped: scope: diff");
- comment lines and words before and after, per file, from `commentwords` (or counted by eye, and said), sources and tests apart;
- each mutation run to prove a check holds a rule: the rule, the change, the check, and whether it failed;
- the messages rewritten, and any check's file you edited outside the scope, or any comment you kept because its check lay outside the diff;
- the rules still prose-only that a check could hold, each with the check you would write;
- every class-3 survivor, with the sub-agent's verdict, for the PR body;
- what you kept that a reader might question;
- any question for the user;
- **Handed back to the caller**, when you could not dispatch: "independent review not done: could not dispatch" (never in scoped mode, where it is skipped), and each class-3 comment cut unconfirmed, verbatim with its `file:line`. Write "none" when there is nothing to hand back.
