# visual-check: a design-conformance stage for the gauntlet

## Intent

Nothing in the gauntlet compares what renders against the design. The review loop reads code, and verify walks the app against the repo's own recipes. A change can pass both and still not look or flow like the Claude Design, the Figma or the reference page it was built from. `visual-check` closes that gap: it renders what was built, compares it to the references, and loops until they match.

## Goals

- A new skill, `/spx:visual-check [target]`, that also runs as gauntlet stage 4, after review-loop and before the maintain-verification stage.
- It checks layout, visual styling, UX states and user journeys against the references the work names.
- It ends in one of: matched, not matched (with evidence), not applicable, or could not run.
- A change with no UI, or with no references, costs nothing and leaves a GO plain.

## Non-goals

- Judging a design's quality. The reference is the spec; the stage reports where the build departs from it.
- Pixel-diff tooling. Checkers compare screenshots to references by eye and by measured values (sizes, spacing, colours, copy) where the reference gives them.
- Creating or editing verification assets, or replacing verify's walk of the app.
- Accessibility audits beyond what a reference specifies.

## Anti-goals

- A GO that implies the UI was checked when it was not. An unreadable reference is never `pass`.
- A loop that polishes forever. NITs never keep it running.
- Unreviewed product code under a GO. Every fix this stage makes is checked before the stage passes.

## Why this place in the order

The owner's ruling: after review-loop, because the review catches the larger code bugs first and its fixes can move the UI; before the maintain and verify stages, because those walk the finished app and should walk the UI in its final form.

## When it runs

The stage applies when both hold:

1. **The change is UI work.** The diff touches something that renders. The session decides from the diff and says in one line how.
2. **A design reference is provided.** References come from the work itself, never from repo configuration: the invocation (or the parent's brief), the PR body, its linked issue or ticket, and the idea, plan or spec the work names. A reference is a Claude Design, a Figma link, a reference page URL, or image files. One repo can carry several kinds, differing by workstream; the stage uses whichever this piece of work names.

If either does not hold, the result is `not applicable`, with the reason. This is not a skipped stage: it does not make a verdict partial, the same way verify's `nothing matched` does not.

If a reference exists but the session cannot open it (a Figma the session is not authorized for, a private page), the result is `could not run`, naming the reference and what is needed. In the gauntlet that goes under *Not run* and makes the verdict partial. When some references open and others do not, the stage runs on the ones that open and its result is `partial`.

## How it renders

The stage needs the app running. It takes how to launch and drive it from the sources of truth the repo already has: its own instructions for running the app (its instruction files, README, run scripts), and the launch steps of the `drive` verification assets that cover the diff (the assets are not run or edited here). It restates none of them. If it cannot find how to launch the app, it asks the owner once, standalone; under a parent it reports `could not run`.

**Viewports** come from the app and the references: the sizes, themes and platforms the references show and the app actually ships. With nothing to go on, one desktop and one mobile width.

## The loop

It runs in the main session and follows the review loop's shape, including its single-writer rule.

```
budget = `visual-check.rounds` (default 3); extended = false
write the context file: references, the screens and journeys in scope,
  how to launch, the mandate, Round history
capture "before": screenshots of every screen and journey step in scope,
  on the head the stage starts from
for round in 1..budget:
  launch READ-ONLY checkers in parallel, one per journey or screen group
    (at most 4): each renders the build at the round's SHA, captures
    screenshots, compares against the references, and reports mismatches
    as BLOCKER / ISSUE / NIT with the screenshot, the reference and the
    measured difference
  audit each finding yourself against the reference and the render
  show the round table
  if no BLOCKER or ISSUE survives the audit: fix NITs worth their risk; stop (matched)
  if this is the last round of the budget: break      # round gate
  fix every accepted BLOCKER and ISSUE; commit + push
if no round matched:
  if extended: stop (not matched)
  write the post-mortem: what is not aligning, by screen, and why
    (ambiguous reference, reference and build disagree on purpose,
     a constraint in the code, fixes undoing each other), and the path to closure
  launch one background judge on the post-mortem
  judge GO: apply the path, budget += 1, extended = true, run that one round
  judge NO-GO, or no verdict: stop (not matched)
```

Differences from the review loop, all deliberate:

- **The extension is one round**, not two: "one more round to closure".
- **The judge answers `JUDGE: GO` or `JUDGE: NO-GO — <reason>`** on two tests: is the post-mortem honest against the saved checker reports and screenshots, and will the path close every held BLOCKER and ISSUE in one round without changing behaviour outside the UI.
- **A mismatch the reference cannot settle** (the Figma and the reference page disagree, or the reference is silent on a state) is not a finding to fix. It awaits the owner's answer, like a proposed deferral in the review loop.
- **Severity** is rated by a rubric of its own, `severity-rubric.md` in the skill's folder. In short: BLOCKER, a journey cannot be completed or a specified screen or state is missing; ISSUE, a visible departure from the reference a user or designer would notice (layout, hierarchy, spacing scale, colour, copy, a wrong state); NIT, a difference within rendering tolerance or one the reference does not pin.
- **Tolerance is a sane default, not a setting.** The bar is good and great, not pedantic: font rendering, sub-pixel and few-pixel differences, and real content standing in for placeholder content are not findings above NIT. A checker asks "would the designer send this back?", not "is every pixel equal?".

## Who reviews the fixes

The owner's ruling: one review at the end, by a single agent, never the review loop.

When the stage has made any edit, before it reports matched it dispatches one read-only **regression checker**. Its brief gives it the SHA the stage started from, the stage's final SHA, the combined diff between them, and the "before" and final screenshots. It asserts two things:

1. the code diff introduces no new BLOCKER or ISSUE (rated by the review loop's `severity-rubric.md`), and changes no behaviour beyond what the visual findings called for;
2. no screen or journey in scope regressed between "before" and "after", other than the changes the findings asked for.

Its last line is `REGRESSION: CLEAN` or `REGRESSION: FOUND`, with findings. The main session audits each finding. On a real one it makes the smallest fix, re-renders the affected screens, and dispatches the checker once more on the new diff. A second `FOUND` that survives the audit ends the stage as failed, with both reports. No edits means no regression checker.

## Under a parent session

As the review loop does: the stage fixes its own findings under a parent, and a question for the owner goes to the parent. A `not matched` result goes up with the stage's report.

## In the gauntlet

- Stage order becomes: fast check, comment-adjudicator, review-loop, **visual-check**, maintain-verification and maintain-formal-verification, verify, full check. Stage numbers after 3 shift by one, wherever they are cited.
- `not matched`, or a failed regression check, is a failed stage: the run ends NO-GO, and the stage's report with its screenshots goes up with it.
- The gauntlet commits nothing for this stage: like review-loop, visual-check commits and pushes its own fixes.
- The fix loop (a failed verify or red full check) is unchanged: its fix still goes back through review-loop, then verify and the full check. It does not rerun visual-check.
- Report row: `visual-check` | `matched`, `partial`, `not matched`, `not applicable`, `could not run`, or `skipped` | rounds run against the budget, open mismatches, the regression checker's verdict | where the screenshots and the report were saved. A `ui` hold can name this evidence in its `show the owner` column.
- "gauntlet without visual-check" skips it like any other stage.

## Settings

A new `visual-check` section in `skills/configure/settings.md`:

| key | default | allowed | meaning |
|---|---|---|---|
| `rounds` | `3` | integer 1-9 | How many visual rounds run before the post-mortem and the judge. |

**No house-rules file of its own** (the owner's ruling). The skill defines no sections for `spxmode/visual-check.md` and depends on none: whether a change is visual is the agent's call, references come from the work, launch comes from the repo's existing instructions, viewports from the app, and tolerances are the defaults above. A per-repo file would add little and would be reductive, since one repo can have several reference types by workstream. The skill still opens with the fixed house-rules paragraph every spx skill carries (`scripts/check.mjs` requires it verbatim), because that is how it reads `visual-check.rounds` from `spxmode/spxmode.toml`.

## Approaches considered

- **A stage skill of its own (chosen).** Every gauntlet stage is another skill, and the check is useful outside the gauntlet, right after building a screen.
- **A fifth lens in the review loop.** Rejected: the lenses are read-only code readers reviewing a diff; this needs the app running and screenshots, and the owner wants it after the code review has settled.
- **A step inside verify.** Rejected: verify never edits code and runs the repo's recipes; this stage fixes what it finds, and its spec is the design, not an asset.

For reviewing the stage's fixes: one single-agent regression check at the end (chosen by the owner), over a review after every round (up to four reviews) or none (unreviewed code under a GO).

## What changes in the repo

- New: `skills/visual-check/` (`SKILL.md`, `severity-rubric.md`, `progress.md`, `report.md`, briefs for the checker, the judge and the regression checker).
- `skills/gauntlet/SKILL.md` and `report.md`: the stage, its row, its results, the description's stage list.
- `skills/configure/settings.md`.
- Stage-number citations: `skills/comment-adjudicator/SKILL.md` and its worker (unchanged numbers, checked), `skills/review-loop/SKILL.md` ("a gauntlet's stage 3", unchanged), the maestro's files where they list gauntlet stages.
- `README.md`, `docs/design/2026-12-02-spxmode-design.md` (the rulings above, dated), `scripts/check.mjs` and its fixtures where they enumerate skills or stages.
- Scenarios: new ones for (a) a non-UI change reading `not applicable` with a plain GO, (b) a UI change with no reference, (c) an unreadable reference giving a partial verdict, (d) the round gate: post-mortem, judge GO, exactly one more round, (e) the regression checker after edits; and updates to the gauntlet scenarios that list report rows (S17, S19 and any other).
- Version: 0.5.0 (0.4.0 when this was approved; main took 0.4.0 first).

## Left to the builder

The wording of the briefs and the rubric, the progress and report formats (modelled on the review loop's), how many scenarios the five cases fold into, and what `scripts/check.mjs` needs to accept the new skill.
