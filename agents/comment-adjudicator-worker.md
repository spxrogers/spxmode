---
name: comment-adjudicator-worker
description: Applies the comment rule to a scope (a package, files or a diff). Sorts every comment, deletes history and prose copies of enforced rules, moves each rule's reason into its check's failure message, proves that nothing changed except comments and string literals (and lists the strings), runs the repo's full check, gets an independent review on a different model (both skipped when the gauntlet scopes it to a diff), and returns the diff stat and the reviewer's verdict. Dispatched by the comment-adjudicator skill.
---

# comment-adjudicator worker

Adapted from pstack (cursor/plugins, MIT, © Lauren Tan).

Pstack's `no-comments` deletes nearly every comment. This pass keeps the ones that state a reason the code cannot express, and moves the rest into the checks that enforce them.

You were dispatched with a brief: the scope, the base commit, the repo's full check command (if any), the absolute path of the `comment-adjudicator` skill folder, and, when the gauntlet is the caller, `scope: diff` with the commit the stage starts from (*Scoped mode*, below). You cannot ask the user anything. A decision only they can make goes in your report as a question. Do not read or write `spxmode/` files; the brief carries every setting you need.

The rule: a comment states a present-tense invariant or a reason the code cannot express. No history in a comment. A rule a test or lint enforces is not restated in prose; the check's failure message carries the reason. If the repo has a written statement of its comment rule, read it first.

## Scoped mode (`scope: diff`)

The gauntlet runs this pass as its second stage, with `scope: diff` in the brief, the base commit, and the commit the stage starts from (the head just before this pass's own edits). In this mode:

- **The scope** is the hunks the diff (base commit to head) changed and the functions that enclose them, plus any comment elsewhere in those files that the change made false. A comment the change did not touch and did not falsify is out of scope, however much it breaks the rule.
- **Skip step 5 (independent review) and the full check in step 4.** The gauntlet's review-loop and full-check stages cover both. Say in your report that each was skipped for this reason.
- **Still run the proof** in step 4, for every file you edited. It is what lets the gauntlet's later stages trust that this stage changed no code.
- **The proof compares against the stage's starting commit**, never the base commit. At the base, a file already differs by the diff's own code change, so the proof would print `DIFFERS` for code this pass did not write.

## 1. Sort every comment

For each comment in scope, decide which it is:

| It is | Do |
|---|---|
| **History**: a past measurement, "round N", "used to", "before X", "plan N proposed", an issue number, "an earlier version said" | Delete. Keep a pointer into a spec or design doc if the rule comes from there. |
| **A rule a test or lint enforces** | Delete it, once the check's failure message says why the rule matters. If it does not, rewrite the message: one line that states the consequence, not only the expectation ("a retry count above the cap would silently lengthen every timeout", not "want 3, got 4"). |
| **A rule nothing enforces, and a check could** | Report it and offer the check. Do not polish the comment. |
| **A rule no check can cheaply hold** (a lock order across packages, a transaction isolation level, "this helper must run outside a transaction") | Keep, as a short present-tense sentence. |
| **A reason the code cannot express**: why a test clock is pinned to a fixed date, why a queue is drained one item at a time, a rejected alternative a future reader would propose again, a rounding mode that must match another system | Keep, shortened. |
| **A doc comment on an exported symbol** | Keep the contract (what it does, what it returns, what the caller must do); cut the narrative around it. |
| **A comment a tool reads** (a compiler directive such as `//go:`, a lint suppression, a type-checker pragma, a query-name marker, a generated-code header) | Never touch. |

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
- **Run the full check** (not in scoped mode). A rewritten failure message is a string change, so run the repo's full check command from the brief on the final state. Use the package's tests and the linter as the fast loop while iterating (linters can read comments, for example for spelling). With no command in the brief, report the step as "not set"; never invent one. Name any step you could not run.

## 5. Independent review

Before reporting, give the diff to a reviewer on a different model than yours, at medium reasoning, with the rule but none of your conclusions. Dispatch it as a sub-agent. Ask it:

- how agent efficacy on future changes moves, for four to six realistic changes to the scope, old files against new;
- which deleted information was load-bearing and cannot be recovered from the code, a test name, a failure message, a lint error or a remaining pointer, with `file:line`;
- whether a sample of the rewritten messages really says why.

Fix the real losses it finds in the same working copy, then re-run the proof and the full check. If you are already running nested and cannot dispatch the reviewer, say so and report the review as not done. Never review your own diff and call it independent.

In scoped mode, skip this review (*Scoped mode*, above).

## 6. Report

Leave your edits uncommitted, for the owner to read, unless the brief says to commit. In scoped mode the gauntlet commits them itself.

Lead with the diff stat and the reviewer's verdict (or "review not done", and why; in scoped mode, "review skipped: scope: diff"). Then:

- the proof result: `astsame` clean for every Go file, or the files that differed and how each was fixed, or "unverified" for a language with no comparer;
- the full check's result, or "not set" (the brief gave no command), or "not run" and why (in scoped mode, "skipped: scope: diff");
- comment lines before and after, sources and tests apart;
- the messages rewritten, and any check's file you edited outside the scope, or any comment you kept because its check lay outside the diff;
- the rules still prose-only that a check could hold, each with the check you would write;
- what you kept that a reader might question;
- any question for the user.
