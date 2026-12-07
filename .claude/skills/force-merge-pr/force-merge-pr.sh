#!/usr/bin/env bash
# Force-merge a PR past its required status checks:
#   force-merge-pr.sh <pr-number-or-url>
# Cancels the PR head's GitHub Actions runs, disables the repo rulesets that require status checks
# on the base branch, labels the PR `force-merged`, squash-merges it, and puts the rulesets back.
# The rulesets are restored on every exit after they were disabled, failure and Ctrl-C included.
# Mac only, and written for the bash 3.2 macOS ships.
set -euo pipefail

LABEL="force-merged"
POLL=5          # seconds between checks for unfinished runs
QUIET_POLLS=3   # this many polls in a row with no unfinished run ends a sweep
SWEEP_TIMEOUT=300

die() { echo "force-merge-pr: $*" >&2; exit 1; }
say() { echo "==> $*"; }

[[ $(uname -s) == Darwin ]] || die "runs only on your Mac (uname is $(uname -s))."
[[ $# -eq 1 && -n $1 ]] || die "usage: force-merge-pr.sh <pr-number-or-url>"
command -v gh >/dev/null || die "gh is not installed."
gh auth status >/dev/null 2>&1 || die "gh is not logged in."

# --- The PR -------------------------------------------------------------------------------------
PR_ARG=$1
pr_tsv=$(gh pr view "$PR_ARG" --json number,url,state,isDraft,headRefOid,baseRefName \
  --jq '[.number, .url, .state, .isDraft, .headRefOid, .baseRefName] | @tsv') \
  || die "cannot read PR '$PR_ARG'."
IFS=$'\t' read -r N URL STATE DRAFT SHA BASE <<<"$pr_tsv"
TITLE=$(gh pr view "$PR_ARG" --json title --jq .title)
REPO=$(echo "$URL" | sed -E 's#^https://github.com/([^/]+/[^/]+)/pull/[0-9]+.*#\1#')

[[ $STATE == OPEN ]] || die "PR #$N is $STATE, not open."
[[ $DRAFT == false ]] || die "PR #$N is a draft; mark it ready first."
[[ $(gh api "repos/$REPO" --jq .permissions.admin) == true ]] || die "you need admin on $REPO to change its rulesets."

say "$REPO #$N: $TITLE"
say "head $SHA -> $BASE"

# --- What blocks the merge ----------------------------------------------------------------------
if gh api "repos/$REPO/branches/$BASE/protection/required_status_checks" --silent 2>/dev/null; then
  die "$BASE has classic branch protection with required checks; this skill only handles rulesets. Nothing was changed."
fi

org_checks=$(gh api "repos/$REPO/rules/branches/$BASE" --paginate \
  --jq '.[] | select(.type == "required_status_checks" and .ruleset_source_type != "Repository") | .ruleset_id')
[[ -z $org_checks ]] || die "an organization ruleset requires checks on $BASE; it cannot be disabled from the repo. Nothing was changed."

RULESETS=()
for id in $(gh api "repos/$REPO/rules/branches/$BASE" --paginate \
    --jq '.[] | select(.type == "required_status_checks" and .ruleset_source_type == "Repository") | .ruleset_id' | sort -u); do
  if [[ $(gh api "repos/$REPO/rulesets/$id" --jq .enforcement) == active ]]; then RULESETS+=("$id"); fi
done
if [[ ${#RULESETS[@]} -eq 0 ]]; then
  say "no active repo ruleset requires checks on $BASE; nothing to disable."
else
  for id in "${RULESETS[@]}"; do
    say "will disable ruleset $id: $(gh api "repos/$REPO/rulesets/$id" --jq .name)"
  done
fi

# --- Cancel runs --------------------------------------------------------------------------------
# Cancels every unfinished run on the PR head (queued, waiting, in progress) and keeps polling, so
# a run that starts late is caught too. Ends after QUIET_POLLS polls in a row find none.
sweep() {
  local quiet=0 deadline=$((SECONDS + SWEEP_TIMEOUT)) seen=" " ids id
  while [[ $quiet -lt $QUIET_POLLS ]]; do
    ids=$(gh api "repos/$REPO/actions/runs?head_sha=$SHA&per_page=100" \
      --jq '.workflow_runs[] | select(.status != "completed") | .id')
    if [[ -z $ids ]]; then
      quiet=$((quiet + 1))
    else
      quiet=0
      for id in $ids; do
        gh run cancel "$id" -R "$REPO" >/dev/null 2>&1 || true
        if [[ $seen != *" $id "* ]]; then
          seen="$seen$id "
          say "cancelling run $id ($(gh api "repos/$REPO/actions/runs/$id" --jq .name))"
        fi
      done
    fi
    [[ $SECONDS -lt $deadline ]] || die "runs still unfinished after ${SWEEP_TIMEOUT}s: $ids"
    sleep "$POLL"
  done
}

say "cancelling GitHub Actions runs on $SHA"
sweep

# --- Disable the rulesets, and always put them back ---------------------------------------------
DISABLED=()
restore() {
  local status=$? id failed=0
  if [[ ${#DISABLED[@]} -eq 0 ]]; then return "$status"; fi
  for id in "${DISABLED[@]}"; do
    if [[ $(gh api -X PUT "repos/$REPO/rulesets/$id" -f enforcement=active --jq .enforcement 2>/dev/null) == active ]]; then
      say "ruleset $id re-enabled"
    else
      failed=1
      echo "force-merge-pr: FAILED to re-enable ruleset $id. Run:" >&2
      echo "  gh api -X PUT repos/$REPO/rulesets/$id -f enforcement=active" >&2
    fi
  done
  DISABLED=()
  [[ $failed == 0 ]] || exit 1
  return $status
}
trap restore EXIT
trap 'exit 130' INT TERM

for id in ${RULESETS[@]+"${RULESETS[@]}"}; do
  DISABLED+=("$id")   # recorded first, so a half-applied PUT is still restored
  [[ $(gh api -X PUT "repos/$REPO/rulesets/$id" -f enforcement=disabled --jq .enforcement) == disabled ]] \
    || die "ruleset $id did not disable."
  say "ruleset $id disabled"
done

# --- Label ----------------------------------------------------------------------------------------
if ! gh api "repos/$REPO/labels/$LABEL" --silent 2>/dev/null; then
  gh label create "$LABEL" -R "$REPO" --color B60205 --description "Merged with its required checks bypassed" >/dev/null
  say "created label $LABEL"
fi
gh pr edit "$N" -R "$REPO" --add-label "$LABEL" >/dev/null
say "labelled #$N $LABEL"

# A label event can start new runs (a workflow on pull_request `labeled`), so sweep again.
say "cancelling runs the label started"
sweep

# --- Merge ----------------------------------------------------------------------------------------
# --match-head-commit: refuse if someone pushed after the sweep.
# Inside a checkout of the same repo, leave out -R: gh then also cleans up locally (switches off the
# merged branch to the updated base and deletes it). With -R it deletes only the remote branch.
local_repo=$(gh repo view --json nameWithOwner --jq .nameWithOwner 2>/dev/null || true)
merge_args=(--squash --delete-branch --match-head-commit "$SHA")
if [[ $local_repo == "$REPO" ]]; then
  merge_cmd=(gh pr merge "$N" "${merge_args[@]}")
else
  merge_cmd=(gh pr merge "$N" -R "$REPO" "${merge_args[@]}")
fi
if ! "${merge_cmd[@]}"; then
  # gh exits non-zero when the merge went through but its local cleanup failed (uncommitted changes).
  [[ $(gh pr view "$N" -R "$REPO" --json state --jq .state) == MERGED ]] || die "merge failed."
  echo "force-merge-pr: merged, but gh's local cleanup failed; tidy the checkout by hand." >&2
fi
say "merged $URL"

restore
trap - EXIT
say "done"
