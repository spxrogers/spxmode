# Check, reworked: review, visual check, comments and the gauntlet (2026-12-24)

Status: waiting for the owner's approval.

This covers `review-loop`, `visual-check`, `comment-adjudicator` and `gauntlet`, plus how the gauntlet uses the walkthroughs (`drive` verification assets) and how work is merged. It is one part of [the whole stack](2026-12-24-spxmode-stack.md).

## Intent

The owner finds the skills "over prescriptive and or over engineered", and calls the gauntlet "just an amalgamation of the other skills doing the heavy lifting". Four statements shape this design:

- Review "stays as multiple independent reviewers with their specialized lenses", which "lets each agent focus on its thing perfectly instead of 4 things OK". But "small, non-risky changes should only use a single round + fixes + verify fixes".
- Tidying comments "should happen as code gets written and committed/pushed".
- "Don't want to default to merging visual changes without some sort of visual review."
- Walkthroughs that run twice are "borderline wasteful".

Excerpts from about 30 past gauntlet runs, not a full count, showed the same things. Round 1 found real bugs. Round 2 found faults in round 1's fixes. Later rounds often chased wording. The visual check was usually "not applicable" because no design was named. Walkthroughs were driven once to update them and again to verify. Four runs with a visible price cost 16 to 35 dollars each.

## Goals

- G1. Every review uses the four lenses. The size and risk of the change decide how many rounds it gets.
- G2. Comments are tidied as code is written, with no separate stage.
- G3. No visual change is merged before someone or something has looked at it, whether or not a design exists.
- G4. Each walkthrough is driven once in a run.
- G5. The gauntlet is a short list that calls other skills, with no review logic of its own.
- G6. One set of rules for merging.

## Non-goals

- Changing what the four lenses look for.
- The walkthroughs' format, and how they are created. That is in [the verification design](2026-12-24-verify-and-release.md).
- Formal verification, beyond running what covers the change.

## Anti-goals

- A real bug gets through because a change was called small.
- A review loop that keeps itself alive on wording.
- The owner is asked to approve a visual change without being shown it.

## Approaches

**A. Add a light mode to each skill as it is.** Smallest edit, but every skill grows, and the walkthroughs still run twice. Dropped.

**B. One reviewer by default, four for risky work.** Cheapest. The owner rejected it: separate lenses each do their one thing well, and several of them finding the same thing is a signal in itself.

**C. Keep the lenses, scale the rounds, and thin out what surrounds them (chosen).**

## review-loop

**Round 1 is always the four lenses,** correctness, adversarial, API design and test rigor. Each is a fresh, read-only agent that does not see the others' reports. When several lenses raise the same thing, the report says so. A finding from one lens still counts.

A lens may use `how`, `why` or `blast-radius` when it helps, and its brief says so. The adversarial lens gets the most from `blast-radius`. It proves its safety fact in a throwaway clone, because a reviewer is read-only.

The session running the loop checks each finding, and makes every fix itself, as today.

| | **Small and not risky** | **Everything else** |
|---|---|---|
| Round 1 | Four lenses, the whole change | The same |
| Then | Fix, then verify the fixes | Fix, then round 2 |
| Ends | When the fixes hold | When a round leads to no fix that changes behaviour |

**Verify the fixes.** One fresh agent reads only the fixes and what they touch. Its brief carries a short form of all four lenses:

- **Correctness:** does the fix solve the finding when things go right, when they fail, and when two things happen at once?
- **Adversarial:** can the same hole be reached another way, and does the fix open a new one?
- **API design:** did a contract, a name or a caller change?
- **Test rigor:** does a test fail without the fix?

 With no fixes, or only wording, this is skipped. If it finds a real bug in a fix, the change was not that small, and the review goes on as in the right-hand column.

**Rounds 2 and 3** run only when the last round's fixes changed how the code or its tests behave. They review those fixes and what they touch, looking for new bugs and edge cases. They use fresh agents, for each lens the fixes concern; correctness always runs. If round 3 still finds a real bug, it is held, not fixed, and the judge decides what happens.

**The judge stays.** The owner has found it worth its cost. The session first writes a short, honest post-mortem: where each round's bugs came from, the root cause, and the way to finish. A fresh agent then judges it:

- **Is the root cause right,** and is the post-mortem honest about it?
- **Will the proposed way finish the work** in two more rounds, and not just patch it again?
- **Is it the session's call?** A way forward that touches a risky area, changes the design or makes a trade-off for the owner is not.

Three yeses grant two more rounds. Any no stops the loop, and the owner gets the post-mortem, the judge's reasons and the one question to settle. A small slip in the post-mortem's bookkeeping is corrected, and does not decide the verdict.

**Wording never earns a round.** Comments, docs, names in prose and the PR text are fixed and checked by the session. The exception is wording that something runs or obeys: a message a test or program reads, or instructions an agent follows.

**Small** means one concern, in a few files, whose effects a reader can see from the diff. **Risky** means migrations, sign-in, privacy or money, plus whatever a repo's page in the workspace adds. A risky change is never small. The session says which it chose and why in one line, and the owner can overrule it. In doubt, it is not small.

**Plain docs do not go through the loop,** as today: one agent reads them for accuracy. Instructions that agents follow count as code.

**It starts on a plain ask,** such as "review this". It no longer asks first whether it was meant, because it now fits itself to the change.

The post-mortem and the judge's brief become much shorter than today's. The separate safety check folds into the judge's third question.

## Comments

**The rule applies while writing.** Before each commit, whoever wrote the code reads the comments in their own diff. Delete is the default. A comment stays only if it is one of these:

1. a rule that nothing enforces;
2. a fact that a reader would otherwise get wrong;
3. something an agent working here needs and cannot find quickly.

What stays is true, in the present tense, and short. No history, and no retelling of the code.

- No worker, proof or second reviewer. It is part of writing code.
- **Where it lives:** two lines in the start-up guide, and the same lines in every builder's brief, because sub-agents do not see the guide.
- The gauntlet's comment stage goes. The lenses still report a comment that is false.
- **`/spx:comment-adjudicator` stays as it is for a package or a set of files,** with its worker, proof and independent review. Its `scope: diff` mode goes.

If scenario runs show that the habit is often forgotten, the next step is a hook on commit. It is not built now.

## visual-check

It applies to every change that alters what a person sees.

| | **A finished design is named** | **No design, or only a rough one** |
|---|---|---|
| Builder | Builds against it | Builds from the request |
| Check | Compares the real screens with it, and fixes until they match | Looks for plain faults: broken layout, cut-off text, missing states, low contrast |
| Owner | Shown the result with the merge question. A clean match counts as the visual review | **Must look before it merges,** whatever the merge setting |

- **Rough** means that the design leaves real choices open: a sketch, a wireframe, a mockup with placeholder content. In doubt, it is rough. A screen that a finished design does not cover is treated as having none.
- **What the owner sees:** each changed screen before and after, at the sizes and themes that matter, and a short film where something moves. New screens have no "before". It opens with what changed and what to look at.
- **Images go into the chat as files,** so they open on a phone. A page may be added. They are never committed.
- **The comparison** keeps today's read-only checkers. The rounds follow the review-loop's rule: another round only if the last one's fixes changed a screen, and after three the judge decides.
- **Where the pictures come from:** the walkthroughs, when there are any. For the "before" pictures, and for a changed screen that no walkthrough shows, visual-check launches the app and takes them itself.
- **A clean match covers only the screens compared.** A changed screen that nobody has seen needs the owner, even when it changed through a shared theme.
- **Under a maestro or a lead,** the pictures go into the reviewer's own chat. The merge question, in the maestro's chat or on its page, links there, and that is where the owner answers.
- **If the app cannot be launched,** the owner is told that nobody has seen the change. It is never passed as "not applicable".

## gauntlet

"Gauntlet" still means everything. It is now this list, run in order:

1. **Fast check:** the repo's quick command, if it has one.
2. **Review:** review-loop, with its fixes.
3. **Walkthroughs and formal checks:** one run of each that applies. The walkthroughs also take the pictures.
4. **Visual check:** on those pictures. If a fix changes a screen, only that screen is driven again.
5. **Full tests:** once, on the final commit.
6. **Report.**

**A bug found in steps 3 to 5** is fixed by the session running the gauntlet when it is inside the change. The fix gets *verify the fixes*, and the step that failed runs again. After two tries at the same failure, or when the fix would change the design, it stops trying and the verdict is `NO-GO`.

**The target** is a PR or a pushed branch. A branch is new under a parent session, and a stack needs it.

**One drive.** Today one skill drives the walkthroughs to update them, and another drives them again to verify. Now a single drive does both. Where the app and the walkthrough disagree, either the change meant it, and the walkthrough is corrected in the same run, or it did not, and that is a bug. Any corrected step is run again, so that nothing is recorded as passing unseen. A walkthrough is marked confirmed only when all of it was driven. The deeper upkeep (reading the source for each feature, repairing the whole index) stays with `/spx:maintain-verification`, run by itself. Formal checks work the same way: one run, corrected if the change meant it.

**Which walkthroughs.** Those that show a screen or path the change affects. Some match only through a shared file, such as a copy catalogue or a theme. For those, the session drives the ones that show what changed and lists the rest as not run, with the reason. "All of them" is there for the asking, and risky changes always get it.

**One failure does not hide the rest.** The later steps still run wherever they can, so the owner gets the full picture in one go.

**The verdict** is one of three, with the full commit, on the last line:

| | |
|---|---|
| `GO` | Everything that applies ran and passed |
| `HOLD` | Nothing failed, but it needs the owner: to look at a visual change, or to accept something that could not be checked. The report says which |
| `NO-GO` | Something failed and could not be fixed here |

This replaces the two `PARTIAL` verdicts. A walkthrough left out as above is listed, and does not make a `HOLD`. A repo can still list paths that always need the owner.

**Without a gauntlet,** each skill works alone. A plain "review this" is the review-loop, and a visual change is shown to the owner before it merges either way.

## Merging

The gauntlet gives a verdict. It never merges. Its `on_go` setting goes.

One skill, `/spx:release-and-check`, holds these rules for whoever merges: a lead, a maestro, or a plain session told to merge. It also follows the deploy and checks production ([its design](2026-12-24-verify-and-release.md)).

- **What must be true first:** a review that ended clean, by agents who did not build it; the full tests green; and the visual review, if anything visible changed. A gauntlet's `GO` proves all three. A small change can prove them without one. A risky change needs the gauntlet.

- **Who decides** is one setting for each repo, in the workspace: `merge = "ask"` (the default) or `"on-go"`. With `on-go`, work that meets the line above may merge without asking. A `HOLD` always waits for the owner.
- It merges only the exact commit that was checked, with the PR's own checks green. Hosts are given the full commit, so they refuse if it moved.
- If the base has moved: the review and the owner's yes still hold when the new work touched none of the PR's files and the tests pass on the new head. Otherwise the change is reviewed again and the owner is asked again. A stack's own PRs merging does not count as new work.
- A stack merges from the bottom up, as the lead-plan design says.

## A stack is reviewed once

The finished build on the work branch goes through the gauntlet **before** it is sorted into PRs. The `reviewer` role runs it, in a session that built none of it, and makes the review's fixes on the work branch. The lead then sorts, and runs the full check on each PR. The top of the stack has exactly the content that was reviewed, so the verdict covers every PR in it. The lead records each PR's commit when it opens the stack, and those are the commits that merge.

## Size

The four skills hold about 34,000 words today, without the comment worker. **The target is under 10,000.** The review-loop alone is 19,000, mostly rounds, gates and reports that this design removes or shortens. As with lead-plan, the build starts from a list of today's rules, each marked kept, merged or dropped, and the owner sees the dropped ones.

Kept without question: reviewers are read-only and one session edits; every finding is checked before it is acted on; a new test is seen to fail without its fix; faults that were there before the change are reported, not fixed, unless the change makes them worse; a check that did not run is never reported as passed.

## What changes elsewhere

- **lead-plan:** the review step above, `release-and-check`, and the comment rule in its chunk and sub-agent briefs. Its design is updated to match.
- **maestro:** it merges by `release-and-check`. Its design is updated to match.
- **The start-up guide:** `review-loop` and `visual-check` are no longer guarded. The gauntlet and the full comment pass still start only when asked.
- **verify and maintain-verification:** the single drive. They become one skill ([design](2026-12-24-verify-and-release.md)).
- **Settings:** `gauntlet.on_go` and both `rounds` settings go; `merge` arrives. An old key is named and ignored.
- **Scenarios:** S01, S07, S10, S17 to S22 and S40 to S44 test what this replaces and are rewritten or dropped, and `select-scenarios.mjs` gets the new list of steps. New ones cover: a small change that ends after verified fixes; a fix that brings a new bug; wording that earns no round; a risky change that looks small; a visual change with no design under `on-go`; a rough design; a walkthrough corrected in the same drive; a changed screen that nobody saw; a bug found by a walkthrough and fixed; a failure that does not hide later results; a comment tidied before a commit.

## Left to the builder

- The wording and layout of the skills, and of the report.
- How many visual checkers run, and how screens are shared among them.
- How a walkthrough's effect on a screen is judged from its text.

## Calls made by the author, for the owner to check

1. **The judge decides on the way forward, not on bookkeeping.** Today a miscounted finding can fail an otherwise good post-mortem.
2. **A clean match to a finished design counts as the visual review.** Under `on-go`, such a change could merge without the owner looking.
3. **Three verdicts in place of five.**
4. **Walkthroughs that match only through a shared file are listed, not run,** unless the change is risky or the owner asks.
5. **The gauntlet never merges by itself.**
6. **Round 2 looks at the fixes and what they touch,** not the whole change again. Today it rereads everything.
7. **A plain "review this" starts the review-loop** without asking first.
8. **The reviewer's session makes the review's fixes,** as today, and does not send them back to the builder.
