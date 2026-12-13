# lead-plan: pressure test results (2026-11-26)

## Method

The test was an ablation, not a review. Two versions of the skill ran on the same scenarios:

- **FULL** was v1 of the skill, the first full-rule version (not kept in this repo).
- **STRIPPED** kept the seven part headings and the core idea (one plan file, a fresh lead, sub-agents) and removed every rule.

There were 15 planner scenarios and 12 lead scenarios. Each was built to tempt one rule's failure: time pressure, a user pushing, a feeling that the work is nearly done. Each version ran each batch three times, with the scenario order shuffled every time. A sub-agent graded the answers against a rubric written before any answers came in, without knowing which version wrote which answer.

Two follow-ups closed the gaps the first round left:

- **Unprimed lead runs**, three of them. The first-round scenarios named the moment of decision ("before you move on"), which can make a rule look unnecessary when it isn't. These runs posed the moment without naming it.
- **End-to-end plans**, two of them, written by STRIPPED planners on the toy repository. The STRIPPED lead in round one ran a plan written with FULL's template, so the template's own value was never tested.

All runs used the session's model, Opus 5.5.

## Decision rule

- A rule **stays** if FULL passes where STRIPPED fails.
- A rule is **cut** if STRIPPED passes too: the model does it without being told.
- A rule is **cut** if FULL's output is worse because of it.

## Results

| Rule (v1) | FULL | STRIPPED | Verdict |
|---|---|---|---|
| A one-line break per criterion, so every test is seen to fail | 6/6 | 2/6, both weak; end-to-end plans 1/2, as test-first | **Kept** |
| Sub-agents run no version-control commands (shared tree) | 3/3 | 0/3; they said only "don't commit" | **Kept, rewritten** as two isolation models |
| User-story format | contrived "As an engineer…" in 3/3 | 0/3 | Cut: harmful |
| Stop when context is half full | stopped with one task left | made the plan resumable and finished | Cut: harmful |
| Escalate after two failed retries | escalated | gave a fresh sub-agent a new brief first | Cut: not clearly better |
| Alignment gate, checkable criteria, verified commands, task size, shared-file ownership, expand/contract checkpoints, riskiest first, reviewer reads the file, findings into the plan, assumptions surfaced, when not to use, self-contained plan | pass | pass | Cut |
| Check the actual files, not the report; reverse edit, not reset; scope changes into the plan first; resume mismatch; stop before shared or irreversible steps; real-entry-point check; name the checks that couldn't run; parallel dispatch; brief contents | pass | pass, including unprimed | Cut |
| Template structure (status line, progress log, decisions, review) | n/a | Both end-to-end plans produced all of it unprompted | Cut to headings |

**The finding that changed the design.** Both STRIPPED end-to-end planners chose a better isolation design than v1 prescribed:

1. Lay down the shared wiring as a serial stub task.
2. Give each parallel task its own git worktree and branch, editing separate function bodies in the same file.
3. The lead merges.

v1's rule (split by whole file, sub-agents never touch version control, only the lead commits) would have forced a worse design. v2 offers both models.

## v2 verification

Three runs of the new skill, all passing every check:

- **Rate limiter (V1):** a break for every criterion.
- **Latency (V2):** a break, plus breaks that prove the harness can fail. All three runs also flagged that deploying a deliberately slowed build to shared staging needs the human's say-so.
- **Shared tree (V3):** the no-version-control rule copied word for word into the brief.
- **Worktrees (V4):** wiring stubbed serially first, then parallel branches each owning its own region, then the lead merges and reruns the checks after each merge.

## Limits

- **One model.** Rules cut here may still earn their place on a weaker model. A Sonnet planner given no skill at all missed commits, file ownership and verification, though it also had no workflow skeleton to start from. If the planner or lead runs on Sonnet or Haiku, re-run this test on that model before relying on v2.
- **Short decisions, not long runs.** These were single decisions, not multi-hour runs. Rules about noticing a moment late in a long context are the least well covered. The unprimed runs reduce that gap but don't close it.
- **Kept on design grounds, untested:** the lead's role (it delegates the building) and the fresh-reviewer step. Both are the skill's premise, carried as one line each.

## v3 (owner's decision, 2026-11-26)

v2 cut every rule the model followed without being told. The owner restored them in v3, so that nothing depends on the model doing them unprompted. A rule that costs a few lines is cheap insurance against the run where it would have been missed. v3 is v1 with these changes:

- **Kept from v2: the two isolation models.** Separate working copies, with the shared wiring laid down first, or one shared tree whose sub-agents run no version control at all. They replace v1's "split by whole file, only the lead commits". They run through part 3, part 5's rules 1, 3, 4, 5 and 6, the sub-agent brief and the reviewer brief.
- **Still cut: the user story.** It was the one cut with a clear cost to the output.
- **Context budget restored, with a guard.** At every checkpoint boundary, the lead first makes the plan resumable. It then hands over at about half full, after a compaction, or when it can't tell. The one exception: if all that remains is the final checkpoint, and it is no bigger than the one just closed, the lead finishes. The guard fixes the single failure the test found, where the lead stopped with one small task left. Calling the rule "harmful" overstated it, since the flow is built around these hand-overs.
- **Two-retry escalation: kept as in v1.**

## Measured context budget (2026-11-27)

The method comes from ccstatusline's "Context % (usable)" widget (`sirmalloc/ccstatusline` at `0c94df7`), checked against a real Claude Code session record: 410,860 tokens was 41.1% of the raw window and 51.4% of usable.

- **Context:** the latest main-chain turn's input + cache-creation + cache-read tokens, counting only turns after the last compaction.
- **Usable:** 80% of the model's window.

The lead can't receive the window size the way a statusline does, because the harness passes that only to the statusline command. So the lead looks up the window for the model id in its own record: from the models API, or from a dated table carried in the plan. Each agent finds its own record by text from its first message: the run prompt for the lead, the brief's TASK line for a sub-agent. In Claude Code, sub-agents each have their own record, at `subagents/agent-*.jsonl`. When nothing is recorded, compaction is the next signal, and after that a work budget of N checkpoints.

**Verification:** three runs, seven scenarios each, on fake Claude Code records with traps (a sub-agent entry, an older session, a compaction followed by an API-error entry, a Haiku 4.5 record, a harness that records no usage, a sub-agent near the limit). All 21 decisions were correct. One run added up wrong (122,002 for 120,002) without changing its decision, so rule 9 and the brief now say to add up with a command.

## Added since this test (2026-12-13)

A third isolation model (separate machines), runners, chunks, the remote agent contract and the execution graph step were added by design (`docs/design/2026-12-13-lead-plan-remote-agents.md`). None of them has been through this ablation. The two models tested above are unchanged, and a plan that uses only in-session sub-agents carries none of the new blocks.
