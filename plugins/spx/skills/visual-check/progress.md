# What the user sees while the visual check runs

The user follows a long run in the conversation, often on a phone. This file sets what the loop
shows them, so each round reads the same way: the **round table** after every round's audit, and
the **judge's verdict** at the round gate. The final report is in [`report.md`](report.md).

A severity shown to the user carries its colour: 🔴 BLOCKER, 🟠 ISSUE, 🟡 NIT. Briefs, checker
reports and the context file keep the plain labels, because they are searched as text.

## The round table

Shown once per round, after its audit and before any fix, and saved beside the context file as
`round-<n>-table.md`, which is updated when a later event changes a verdict. The final report is
written from the saved tables, never from memory: the conversation may have been compacted.

````markdown
### Round 2 of 3 · `a1b2c3d`

🔴 0 · 🟠 2 · 🟡 1 — not matched yet

| Severity | Finding | Verdict |
|---|---|---|
| **checkout journey** | | |
| 🟠 ISSUE | Payment step: confirm button reads "OK", reference says "Pay now" | ✅ Accept |
| 🟡 NIT ← 🟠 | Cart: totals row 2px lower than the reference | ✅ Accept — rated down: within tolerance · exit |
| **settings screens** | | |
| 🟠 ISSUE | Profile: cards 8px apart, reference 24px | ✅ Accept |
| 🟠 ISSUE | Billing: plan badge grey, reference green | ❌ Reject — the reference's frame 14 shows grey |
| **onboarding** 💚 CLEAN | | |
````

**The heading** is `Round <n> of <m> · <SHA>`: `<m>` is the rounds the run has so far (the
budget, plus one after a `JUDGE: GO`), and the SHA is the short form of the one the checkers
rendered. The extension is one round, granted once, so it reads `Round 4 of 4` on the default.
**The tally under it** counts the audited BLOCKERs, ISSUEs and NITs of the round's rows, a
rejected row not included, and says how the round ends: `matched`, `not matched yet`,
`round gate — fixes held`, `awaiting you`, or, for an extension round that does not match,
`not matched`.

**Rows are grouped by checker**, each group opened by a row holding only the checker's journey
or screen group in bold. A checker whose report ended `CLEAN — ship it` is one row,
`**<checker>** 💚 CLEAN`. Within a group, rows run from most severe to least. A mismatch two
checkers raised is one row, in the first one's group, with the other named at its end.

**Severity** is the main session's audited rating ([`severity-rubric.md`](severity-rubric.md)).
When it differs from the checker's, the checker's follows an arrow: `🟡 NIT ← 🟠`. A rejected
row keeps the checker's own label. **Finding** is one line that names the screen first, then
the difference, in a dozen words or so. The evidence stays in the checker's saved report,
`round-<n>-<checker>.md`, because the table has to fit a phone.

**Verdict** is one of these, then `· exit` for a NIT left for the exit or `· held` for a fix
held at the round gate. An accepted BLOCKER or ISSUE with neither is fixed in this round's commit.

| Verdict | When |
|---|---|
| `✅ Accept` | true, audited, at the checker's label or above |
| `✅ Accept — rated down: <reason>` | true, but rated below the checker's label |
| `⏸ Awaiting you — <question>` | a mismatch the references cannot settle; it is not rated and not fixed until the owner answers |
| `❌ Reject — <reason>` | dropped as false; the reason is the evidence, in a few words |

## The judge's verdict

The judge decides the rest of the run, and in a long conversation its verdict is easy to scroll
past. So it is shown by itself as soon as it arrives, between two rules:

````markdown
---

## ⚖️ Judge: GO ✅ — one more round granted (round 4 of 4)

> <the judge's reasoning, in its own words, two to four lines>

- **Post-mortem honest against the saved reports and screenshots:** yes — <one clause>
- **Path closes every held BLOCKER and ISSUE in one round, UI only:** yes — <one clause>

**Next:** applying the path's fixes to <files>, then round 4.

---
````

The heading gives the verdict as the loop reads it, not only as the judge wrote it. A GO with
conditions is read as NO-GO, and its test lines are the conditions. The other two headings:

- `## ⚖️ Judge: NO-GO ❌ — <reason>; the run ends not matched; the report follows`. The body
  is the same: the reasoning, then the two test lines saying which test failed.
- `## ⚖️ Judge: no verdict 🙋❓ — the run ends not matched; the report follows`, for a report
  whose last line is neither `JUDGE: GO` nor `JUDGE: NO-GO — <reason>`. It has no test lines,
  since the judge stated none the loop can read. Its body is the report's last two or three
  lines, verbatim, and `**Next:** the report, with the judge's full report. No second judge.`
