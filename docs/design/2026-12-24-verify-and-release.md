# Verify, release and check production (2026-12-24)

Status: waiting for the owner's approval.

This covers the six verification skills, and the last two steps of the sequence, which nothing covers today: **merge and deploy** and **check production**. It is one part of [the whole stack](2026-12-24-spxmode-stack.md).

## Intent

The owner's sequence ends with "merge and deploy -> optional prod checks (metrics, logs, etc ya know)", and planned work should go "as far to prod autonomously as possible without compromising correctness and quality".

Past sessions show what happens without a rule. Many did follow the deploy and look at production, and did it well. But it depended on the session thinking of it. One failed production build was found by the owner, not by the session that merged. One check first saw "no errors" because no logs were arriving at all.

The six verification skills have the opposite problem. They hold about 17,000 words, and most of that is the same idea told twice: create and maintain, for walkthroughs and again for formal checks.

The owner has since decided three things: the formal kinds of verification stay, going back to an earlier version always asks, and pictures and videos stay out of source control.

## Goals

- G1. Every merge is followed until it is live, and someone knows whether it worked, without the owner asking.
- G2. How deep the production check goes fits the change and the repo.
- G3. A broken deploy reaches the owner quickly, with a way back ready.
- G4. How a repo deploys is written down once, and used by every session.
- G5. Three verification skills in place of six.

## Anti-goals

- "No errors", when nothing was looking.
- A production check that changes real people's data.
- A session kept open for hours to watch a graph.

## Verification: three skills

| Skill | What it does | Replaces |
|---|---|---|
| **verify** | Runs the walkthroughs and formal checks that cover a change, and corrects the ones the change was meant to alter. `verify upkeep` goes deeper: it reads the source for every feature, repairs the index, and drives everything | `verify`, `maintain-verification`, `maintain-formal-verification` |
| **create-verification** | Writes a new one, and proves it once. It picks the kind: a walkthrough for what a person does, a formal check for a promise about order, timing or every possible input | `create-verification`, `create-formal-verification` |
| **statechart** | Draws a model and shows how it breaks, by itself or for a formal check | Stays |

- **The format, the folder and the index stay as they are.**
- **One drive,** as the Check design says: running and correcting are one pass.
- **When a walkthrough and the app disagree,** the change either meant it (correct the walkthrough) or did not (a bug). It is never loosened until it passes. The report lists every correction.
- **Kept without question:** a formal check must be seen to fail on broken code; a step that did not run is never a pass; clean-up never removes the evidence; no instance is driven that the run did not start.

**Pictures and videos never go into source control** (the owner's rule). A walkthrough is a text file of steps, with any small scripts it needs. What a run captures is saved outside the checkout, and what the owner should see is sent into the chat.

**When to write a new walkthrough is not a rule here.** An agent that sees a need for one says so, and the owner decides, as today.

## release-and-check: one new skill

**`/spx:release-and-check`** takes a checked change the rest of the way: merge, deploy, check production. The lead, the main chat and a story session all use it, and the owner can say "merge it". Under a maestro, that yes is given in the main chat or on the page, as the maestro design says; elsewhere, the session answers with a link there. It holds the merging rules from [the Check design](2026-12-24-check-rework.md) (*Merging*), in place of the separate `landing.md` file.

### What a repo writes down

A few lines on the repo's page in the workspace: how it deploys, where to see that, where the logs are, and how to go back. For example:

```markdown
## After merging
Merging to main deploys the web app and the API, in about 6 minutes.
Errors are in <where, and which query>.
To go back, redeploy the previous version. That is not enough after a migration.
```

If it is missing, the session works it out and proposes the lines to the owner. No secrets go in it. A repo that deploys nothing ends at the merge.

### 1. Before the merge

- **A risky change says what its deploy will do:** what stops working and for how long, and the way back. The owner reads this with the merge question.
- **If the repo's last deploy failed,** only its fix merges.
- **Under a maestro, merges take turns** for each repo, as [its design](2026-12-22-maestro-rebuild.md) says.

### 2. Follow the deploy

- It ends when **the running version contains the merged commit,** in every part that deploys. A site that answers may still be the old version.
- **A failed build** normally leaves the old version running, so it is not an emergency. The session confirms that, then gets it fixed.

### 3. Check production

| | Small | Normal | Risky |
|---|---|---|---|
| The new version is live and answers | ✓ | ✓ | ✓ |
| New errors in the logs, against the hour before | | ✓ | ✓ |
| The changed path, tried on the live site | | ✓ | ✓ |
| Metrics, and the data a migration touched | | | ✓ |

- **It is optional.** A repo leaves out what it does not have.
- **"No errors" counts only if logs are arriving.** The check first finds a line that the new version wrote.
- **Read only.** Nothing is created, changed or sent in production, except with a test account the owner has named.
- **A short-lived agent does the reading,** and returns a few lines. Logs never land in the story session's context.
- **No access to the logs or the host** means "not checked", with what is missing. It is never a pass.

### 4. When something is wrong

- **People are affected:** the owner is told at once, as the first open question on the page and as a notification: what is broken, since when, and the way back, ready to run. Nothing else merges there meanwhile.
- **Going back always asks the owner.** It is finished only when the change is also reverted on main. Otherwise the next merge would ship it again. One yes covers both, and the revert needs only green tests. If anything else has deployed since, the change is reverted without redeploying the old version, which would undo that work too.

### 5. Done

A story is `DONE` when it is live and checked, or merged where nothing deploys. Its report says which checks ran and what they showed, in a few lines. Then its sessions are closed.

- **Apps that go through a store** are done when merged. A store release is not part of this skill.
- **Where the main chat did the merge,** the story session still does the rest: it follows the deploy, checks, and reports.
- **A stack** is checked in production once, after its last merge. If the repo deploys on each merge, each deploy must succeed before the next merge.

## Size

About 17,000 words of verification today, of which statechart is 3,200. The target is under 9,000 for the three, and under 1,500 for `release-and-check`, merging rules included. As with the others, the build starts from a list of today's rules, each marked kept, merged or dropped, and the owner sees the dropped ones.

## Prove first

| | Assumption | If it fails |
|---|---|---|
| P1 | A session that an agent started can use the owner's connected tools for the host and the logs | The main chat starts the short-lived agent that reads them |
| P2 | A cloud session can open the live site from its network | The repo's page names the address to allow |

## What changes elsewhere

- **The sequence:** all eight steps are covered.
- **Check and lead-plan:** `landing.md` becomes the `release-and-check` skill.
- **maestro:** it gives out the turns to merge.
- **The start-up guide:** `release-and-check` starts on "merge it", "ship it" or "release it".
- **Scenarios:** S11, S12, S14 and S19 are rewritten. New ones: a failed deploy with the old version still up; a site that answers with the old version; "no errors" with no logs arriving; a bad change that is reverted as well as rolled back; a repo that deploys nothing.

## Calls made by the author, for the owner to check

1. **Six verification skills become three.**
2. **Merging, deploying and checking are one skill,** `release-and-check`.
