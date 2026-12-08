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

## After the worker returns

The worker runs as a sub-agent, and a sub-agent cannot dispatch one. So the class-3 check in its step 1 and the independent review in its step 5 cannot run inside it, and its report hands both back to you under *Handed back to the caller*. You can dispatch, so run them here, in this order, before you relay the report. Skip this section with `scope: diff`: the gauntlet's own stages cover the review.

1. **Each class-3 comment cut unconfirmed.** Dispatch a fresh sub-agent per comment. Its brief holds only the comment verbatim, the code around it, and the worker's step 1 question: "Does this save a future coding agent more tokens and reasoning than it costs to read, and is it unlikely to go stale and mislead?" Nothing else: not the keep test, not the worker's reasoning. On a clear yes, the comment goes back in step 3, verbatim, directly above the code it sat on. On anything else it stays cut. Report each verdict with the comment's `file:line`.
2. **Review not done because the worker could not dispatch.** Dispatch the reviewer exactly as the worker's step 5 describes: on a different model from the worker's, at medium reasoning, with the diff and the keep test (the worker's step 1 plus the repo's additions the brief carried), none of the worker's conclusions, and the same six questions, over-keeping, false comments and the sample of mutation checks included.
3. **Send the fixes back.** If step 1 restored a comment or the reviewer found real losses or over-kept comments, dispatch the worker again with the same brief plus that list, each item with its `file:line` (a restored comment verbatim). It makes the edits, re-runs the proof and the full check, and reports. When the only change is a restored comment, you may restore it yourself the way the worker would, verbatim above the code it sat on, and re-run the proof (the worker's step 4) and the full check.
4. **Report.** Relay the worker's report with the reviewer's verdict and each class-3 verdict in place of its "review not done" and "cut unconfirmed" lines.

**When you cannot dispatch either** (you are running inside a sub-agent and followed the worker file here), you cannot run these. Report the review as not done and list every unconfirmed cut verbatim with its `file:line`, so the person who asked knows what nothing checked.

## What the brief carries

- **Scope.** A package, a set of files, or a diff. If the user named none, take one package and say which; a pass over one package is reviewable, a pass over a whole service is not. Generated code is out of scope.
- **Base commit.** The commit to compare against. Default to the commit the scope's changes start from (the merge base for a diff, otherwise `HEAD`), and name it.
- **Full check.** The repo's full check command: the value the user gives, else `gauntlet.full_check` if the repo sets it, else none. Never guess one or infer it from the repo: with none, the worker reports that step as "not set".
- **This skill's folder.** The absolute path of the folder holding this file (`skills/comment-adjudicator/`), so the worker can find `tools/astsame` and `tools/commentwords`.
- **`scope: diff`.** Only when the caller is the gauntlet, which says so. The scope is then the hunks the diff changed and their enclosing functions, plus any comment elsewhere in those files that the change made false. The worker skips its own independent review and its own full check (the gauntlet's later stages run them) and still runs the proof.
- **Starting commit.** With `scope: diff` only: the commit the gauntlet's stage starts from, which the gauntlet passes. The proof compares each edited file with its version there, never at the base commit, which lacks the diff's own code change.
- **Commit.** Whether to commit: only if the user asked. Otherwise the worker leaves its edits uncommitted for the owner to read. The gauntlet commits stage 2's edits itself.
- **Context.** Anything the conversation established about which comments matter or which rules the repo's comment convention states, and the rules `spxmode/comment-adjudicator.md` adds. Quote that file's rules in full and verbatim, in a quoted block: never summarize or paraphrase them, since a paraphrase can invert a rule. The worker never reads `spxmode/`.
