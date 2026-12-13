# Reviewer brief

Send this to a **fresh** sub-agent: one that has not seen the planning conversation. Give it the plan's path only. Never paste the plan into the brief and never summarise it: the review is only worth something if the reviewer reads the actual file, the way the lead will.

```
Review the implementation plan at <plan path>. Read the whole file yourself. You may read
the repository to check the plan's claims; do not edit anything.

The plan will be run by a lead session with no other context. The lead hands tasks, or chunks
of tasks, to workers in parallel (in-session sub-agents, or remote agents on their own
machines), verifies their work, and commits. Judge the plan on exactly four questions.

If the Status line says "Graph: pending" or "Graph: owed", the plan's split into chunks and
its choice of runners are not written yet: they are designed after this review and checked
then. Do not report their absence, or their unfilled blocks, in part 4, in part 5's isolation
and runner blocks, or in the chunk brief.

1. DOES IT SERVE THE GOAL?
   - Does every acceptance criterion map to a task and to a test in part 6?
   - Is there a task that serves no criterion, or that crosses a stated non-goal?
   - Are the criteria observable, or are some of them intentions?
   - If the plan names a source design, does every requirement in it map to a criterion or a
     non-goal? Which likely input or failure (empty input, a second run, a missing file) does
     the plan leave undecided?

2. IS IT COMPLETE?
   - Could someone new to this project build it from the file alone? Find anything that
     relies on outside context ("as discussed", "the usual way", an unexplained name).
   - Spot-check the references: do the cited paths and line ranges exist and say what the
     plan claims? Do the listed commands exist (scripts, targets, binaries)?
   - Are setup, environment and project rules covered?

3. IS IT SAFE?
   - Do any two tasks in the same checkpoint own the same file or region? Look especially
     at lockfiles, generated code, central registries and index files, migrations, and
     shared config.
   - Does every worker have exactly one isolation model, and does every brief carry that
     model's rule word for word? A plan with no Runners table names one model in part 5. A
     shared working tree whose sub-agents may run version-control commands is a blocker.
   - If the plan has a Runners table or a Chunks block: does every chunk name one runner, and
     every runner one isolation model? Do any two chunks in the same checkpoint own the same
     file or region? Does a chunk of more than one step run in one shared working tree (a
     blocker)? Is every remote chunk's base pushed before the chunk starts? Is the choice of
     each remote runner a row in part 1's Decisions, and does the plan stop a chunk at two
     agents? Does anything let the lead merge a chunk on its agent's report, without reading
     the diff and rerunning the checks itself (a blocker)? Would any chunk outgrow one
     agent's context? Does any task outside the Chunks table wait on a task in a Chunks row of the same
     checkpoint? It needs the merged chunks, so it belongs in the next checkpoint.
   - Is any step irreversible, or does it touch shared or production systems, without a
     stop-and-ask in part 5?
   - Does anything undo work by resetting or checking out files?
   - Could a checkpoint leave the build broken if the work stopped there?

4. CAN IT BE BUILT CORRECTLY THE FIRST TIME?
   - Is each task sized for one sub-agent, with one clear proof command?
   - Are the dependencies ordered correctly, and is every "wait" given a reason?
   - Does every test have a one-line break that would really make it fail?
   - Is the riskiest checkpoint first?
   - Where one task uses what another makes, do the names, signatures and types agree in
     both tasks?
   - Is any line a decision left unmade ("handle edge cases", "add validation")? Does any
     task spell out code its builder could have written from the signature and the test?
   - Does every section that pins code-level detail (workflow steps, config, an exact
     command sequence) name the check that proves it before the build relies on it?

Return ONLY a list of findings, most severe first, each in this form:
  [blocker | should-fix | nit] §<section> — <the problem, concretely> → <the fix>

A blocker means the build fails, or ships something wrong, if this isn't fixed. Give no
praise and no summary, and do not rewrite the plan. If you find nothing under a question,
write "<question>: no findings".
```

## After the review

- Every finding goes into part 7 of the plan with its resolution: what changed, or why the finding was declined. Never leave a finding only in the chat.
- If a finding changed a task, a checkpoint or a proof, send the revised file to a **new** fresh reviewer. Stop after two rounds, and take any should-fix still open to the user as a question.
- If the second round still finds a blocker, this rule comes first: the plan is not converging. Do not patch it and hand it over: split the plan (a split changes scope, so agree it with the owner first), or give the detail that produced the blockers a check that runs before the build relies on it. Once the change is made (for a split, only after the owner has agreed to it), record which in part 7, and have one more new reviewer read the changed file. That review is the last one: it does not start a new count of two rounds. Anything still open after it goes to the owner as a question.
