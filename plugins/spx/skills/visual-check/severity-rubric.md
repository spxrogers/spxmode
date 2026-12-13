# Rating a visual finding's severity

A checker rates each mismatch between the build and a design reference `BLOCKER`, `ISSUE` or
`NIT`. This file says what each label means and how to choose one, so that two checkers looking
at the same screen reach the same label, and so that the main session can check it.

It is used by every checker of `/spx:visual-check`. It rates a finding. What happens to one
(fixed now, held at the round gate, left for the exit) is decided by the main session, not here.
The regression checker uses two rubrics: `skills/review-loop/severity-rubric.md` for a defect in
the fixes' code, and this file for a screen or journey that regressed.

## The three labels

A label answers one question: **would the designer send this back?** It does not answer "is
every pixel equal?". The reference is the spec, and the bar is good and great, not pedantic.

| Label | What it means | Typical shapes |
|---|---|---|
| `BLOCKER` | A journey cannot be completed, or a specified screen or state is missing | a step's button does nothing or is absent; a screen the reference shows was never built; the error state the reference specifies does not exist |
| `ISSUE` | A visible departure from the reference that a user or designer would notice: layout, hierarchy, spacing scale, colour, copy, a wrong state | a column that wraps under another at a width the reference shows side by side; a primary action styled as secondary; a different heading text; a disabled state shown where the reference shows a loading one |
| `NIT` | A difference within rendering tolerance, or an incidental detail the reference does not pin | a glyph rendered a little heavier; a gap two pixels off; real names where the reference has placeholder ones |

**Tolerance is a default, not a setting.** Font rendering, sub-pixel and few-pixel differences,
and real content standing in for placeholder content never rate above `NIT`. A reference is a
picture of intent and a browser is not the design tool, so those differences say nothing about
whether the design was built.

A few pixels are tolerance only while they stay a few pixels. A gap that is a different step of
the spacing scale (8 where the reference has 24) is an `ISSUE`: a designer sees it without
measuring.

## How to rate

Every finding above `NIT` carries three things, because the main session audits a finding
against the reference and the render and cannot audit a description:

1. **The screenshot**: the path of the capture that shows it, under `shots/round-<n>/`.
2. **The reference**: which one, and where in it (the frame, the page section, the image file).
3. **The measured difference**: both values, the reference's and the build's. A size, a spacing,
   a colour, the two strings of copy, or the step of the journey that fails and what happens.

A finding that cannot name all three is a `NIT`, or it is not a finding. The one exception is a
finding marked unverified (below), which says what was tried in place of the screenshot. A `NIT` names the
screen and the difference in one line.

Three things are not findings, whatever they look like:

- **A mismatch the references cannot settle.** Two references disagree, or the reference is
  silent on a state a designer would want to decide: what an error says, what an empty list
  shows, a step of the journey the reference skips. Report it as a question, with both sides.
  It awaits the owner's answer and is not rated, because either fix could be the wrong one. An
  incidental detail the reference leaves open (a hover shade, a focus ring that follows the
  app's existing pattern) is not such a question: it is a `NIT` at most, and often not worth
  reporting.
- **Changed UI that no reference shows.** Name it as "no reference covers it". It is not checked.
- **An opinion on the design.** The stage reports where the build departs from the reference,
  not whether the reference is good.

Rate what renders at the round's SHA. A claim you could not confirm (a state you could not
reach) is rated as if it were true and marked unverified, with what you tried. Two checkers
naming the same mismatch makes it more likely to be true, not more severe.

## Worked examples

| Finding | Label | Why |
|---|---|---|
| The checkout's "Pay" button stays disabled after a valid card is entered | `BLOCKER` | The journey cannot be completed |
| The reference has an empty-inbox screen; the build shows a blank page | `BLOCKER` | A specified state is missing |
| The mobile reference shows a menu drawer; at that width the build has no way to open the menu | `BLOCKER` | Every journey that starts in the menu stops there |
| Cards sit 8px apart; the reference spaces them 24px | `ISSUE` | A different step of the spacing scale, seen without measuring |
| The dialog's confirm button reads "OK"; the reference says "Delete project" | `ISSUE` | Copy the reference pins, on the action a user reads before confirming |
| The selected tab is underlined in grey `#9aa0a6`; the reference uses the brand blue `#1a56db` | `ISSUE` | A colour that carries state; a designer would send it back |
| Body text looks slightly bolder than in the Figma export | `NIT` | Font rendering |
| The avatar sits 2px lower than in the reference | `NIT` | A few-pixel difference |
| The table shows twelve real rows; the reference shows three placeholder rows | `NIT` | Real content standing in for placeholder content. Often not worth reporting at all |
| The reference never shows the hover state; the build darkens the row on hover | `NIT` | An incidental detail the reference does not pin; not a question for the owner |
| The reference shows the form filled in and never shows a failed submit; the build shows a red banner | a question, not rated | A state a designer would want to decide; it awaits the owner |

## Checking a label you were given

For the main session, which audits every finding before the round table is shown.

- **Check the claim, then the label.** Open the screenshot and the reference side by side and
  confirm the measured difference, rendering the screen again when the capture is unclear. Then
  ask the designer question yourself. A true finding with the wrong label is corrected, up or
  down, and the table shows the checker's label beside yours.
- **Reject with evidence.** A finding the render or the reference contradicts is rejected, and
  the reason names what you saw. A finding with no screenshot, reference or measured difference
  is sent no higher than `NIT` until you have found them yourself; one marked unverified keeps
  its label while you try to reach the state.
- **A label you have not checked is the checker's, and you say so.** "Raised as an ISSUE, not
  yet checked" is honest. Repeating the label as your own makes an unchecked rating look settled.
- **When the owner rates a finding differently from you,** give your rating and what you
  measured first. Their rating stands, and the record keeps all three labels.
