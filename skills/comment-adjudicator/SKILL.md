---
name: comment-adjudicator
description: Use to apply the comment rule to a scope (a package, a set of files or a diff). Each comment gets a verdict (keep, cut, or turn into a check) with delete as the default, history and prose copies of enforced rules go, each rule's reason moves into its check's failure message, and a worker proves that nothing changed except comments and string literals, lists the strings, and gets an independent review. Start it when asked, for example "trim the comments in X"; never as a side effect of other work.
---

# comment-adjudicator

The rule: delete is the default. A comment stays only if it states an invariant nothing enforces, a present-tense fact that would otherwise cause a gotcha, or agent-efficiency prose that a fresh sub-agent confirms is worth its cost. No history in comments, not even rewritten as "X would happen". A rule a test or lint enforces is not restated in prose, and the check's failure message carries the reason. The pass edits comments and the strings of failure messages, never code, and proves that nothing changed except comments and string literals.

**Hard rules:** only comments and string literals change; the proof is always run, or reported unverified.

**House rules.** If the repo has `spxmode/spxmode.md`, read it, and read `spxmode/comment-adjudicator.md` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in `skills/configure/settings.md` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.

**Start check.** Start this skill only on a clear ask, because it is costly or it changes things. A clear ask is one of: the user asks for it by name, as `/spx:comment-adjudicator` or in plain words; a parent session's brief names it; another spx skill runs it as one of its steps. A plain-words ask is as good as the slash command: never tell the user to type the command instead. If you are here for any other reason (the description seemed to fit, or the ask could mean something smaller), ask the operator once whether this skill is what they want, name the cheaper option if there is one, and wait for the answer. The operator is the user, or the parent session when there is one.

**Usual asks.** "Trim the comments in X", "run the comment adjudicator on this package", "adjudicate the comments in this diff", a gauntlet's stage 2. Comments noticed while doing other work are not an ask, so there is nothing to start and no question to wait on: mention them in one line.

**How this runs.** Do not do this work in the main conversation. Write a brief that stands alone: what was asked, the context from this conversation the worker needs, and each setting's resolved value. Dispatch the `spx:comment-adjudicator-worker` agent with it and relay its report. If the worker returns a question for the user, ask it, then dispatch again with the answer. If you are already running inside a subagent, do not dispatch: read the worker file and follow it here. The worker file is `agents/comment-adjudicator-worker.md` under this plugin's root, which is two levels above this skill's base directory.

## What the brief carries

- **Scope.** A package, a set of files, or a diff. If the user named none, take one package and say which; a pass over one package is reviewable, a pass over a whole service is not. Generated code is out of scope.
- **Base commit.** The commit to compare against. Default to the commit the scope's changes start from (the merge base for a diff, otherwise `HEAD`), and name it.
- **Full check.** The repo's full check command: the value the user gives, else `gauntlet.full_check` if the repo sets it, else none. Never guess one or infer it from the repo: with none, the worker reports that step as "not set".
- **This skill's folder.** The absolute path of the folder holding this file (`skills/comment-adjudicator/`), so the worker can find `tools/astsame`.
- **`scope: diff`.** Only when the caller is the gauntlet, which says so. The scope is then the hunks the diff changed and their enclosing functions, plus any comment elsewhere in those files that the change made false. The worker skips its own independent review and its own full check (the gauntlet's later stages run them) and still runs the proof.
- **Starting commit.** With `scope: diff` only: the commit the gauntlet's stage starts from, which the gauntlet passes. The proof compares each edited file with its version there, never at the base commit, which lacks the diff's own code change.
- **Commit.** Whether to commit: only if the user asked. Otherwise the worker leaves its edits uncommitted for the owner to read. The gauntlet commits stage 2's edits itself.
- **Context.** Anything the conversation established about which comments matter or which rules the repo's comment convention states, and the rules `spxmode/comment-adjudicator.md` adds, stated in full: the worker never reads `spxmode/`.
