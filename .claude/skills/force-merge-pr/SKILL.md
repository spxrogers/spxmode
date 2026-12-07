---
name: force-merge-pr
description: "Force-merge a PR past its required checks: cancel its GitHub Actions runs, disable the base branch's check-requiring rulesets, label it force-merged, squash-merge, re-enable the rulesets. Owner only, on the owner's Mac."
argument-hint: "<pr-number-or-url>"
disable-model-invocation: true
---

# force-merge-pr

Merges a PR without waiting for its required checks, for a change whose checks would only repeat work
(CI config, docs). Only the owner starts it, by typing `/force-merge-pr`; never run it on your own.

**Mac only.** If this session is not on the owner's Mac (a cloud session, CI, a remote machine), stop
and say so. The script also refuses anywhere `uname` is not `Darwin`.

## Run it

1. The argument is `$ARGUMENTS`. It must be one PR number or PR link. If it is empty or anything
   else, ask for the PR and stop.
2. Run `force-merge-pr.sh` from this skill's base directory, with the argument as its only
   parameter. It takes a few minutes: give it a Bash timeout of 600000.
3. Relay the result: the PR, which runs were cancelled, which rulesets were disabled and re-enabled,
   and the merge. On failure, quote the error.

The script does, in order:

1. Reads the PR and stops, changing nothing, if it is not open, is a draft, you lack admin, the base
   branch has classic branch protection with required checks, or an organization ruleset requires
   checks there.
2. Cancels every unfinished GitHub Actions run on the PR's head commit, queued or in flight, and keeps
   watching until no run has been unfinished for three polls in a row, so one that starts late is
   cancelled too.
3. Disables each active repo ruleset that requires status checks on the base branch.
4. Adds the `force-merged` label, creating it if the repo lacks it. A label can start new runs
   (`audit.yml` runs on `labeled`), so it cancels runs again.
5. Squash-merges and deletes the branch, only if the head is still the commit it swept. Run from a
   checkout of the same repo, it also switches that checkout to the updated base branch and
   deletes the local branch.
6. Re-enables exactly the rulesets it disabled. That also happens on any failure or Ctrl-C after
   step 3. If a re-enable fails, the script prints the command to run by hand: tell the owner
   right away, because main is unguarded until then.

It does not touch runs that the merge starts on the base branch.
