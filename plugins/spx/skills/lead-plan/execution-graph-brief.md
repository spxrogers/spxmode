# Execution graph brief

Send this to a **fresh** sub-agent once the plan's review has converged: one that has not seen the planning conversation. Give it the plan's path and the runners on offer. Never paste the plan into the brief and never summarise it. The designer proposes; the owner picks.

```
Design how the implementation plan at <plan path> should be split and run. Read the whole file
yourself. You may read the repository to check what the plan says; do not edit anything.

The plan's tasks are settled: what each one changes, owns, needs from other tasks, waits for, and
needs from its machine (part 3), and the checkpoints where the work must stand on its own (part 4).
You do not change them. You decide how each checkpoint's tasks are grouped and who runs them.

THE WORDS
- A chunk is an ordered run of steps in one checkpoint, owned by one worker. A step is one or more
  of the chunk's tasks, with a check. Chunks of one checkpoint run side by side.
- A join closes a checkpoint: the lead proves each chunk itself, merges the chunk branches and
  runs the checkpoint's check. Checkpoints run one after another.
- A runner is a kind of worker. Each has one isolation model: one shared working tree (workers
  share files and version control, and run no version-control commands), separate working copies
  (workers share the machine), or separate machines (a remote agent with its own clone, which
  shares nothing but the remote).

RUNNERS ON OFFER: <each runner the lead could start, with its isolation model, whether it costs
  money, whether it sends the brief to an outside service, and whether it can dispatch workers of
  its own>

THE RULES A GRAPH MUST KEEP
1. No two chunks in one checkpoint own the same file or region. Where several need one file,
   name a serial wiring task that runs on the work branch before the chunks start.
2. Chunks run side by side only while neither needs the other's output. Where one does, the plan
   must already fix the contract; otherwise put the two tasks in one chunk as ordered steps, or
   say under NEEDS that the plan needs a checkpoint between them. You add no checkpoint yourself.
3. A chunk of more than one step never runs in one shared working tree.
4. A chunk fits comfortably in one agent's context: a handful of tasks. One that would need a
   successor to finish is too big.
5. A task goes on a remote runner for a reason the plan states: it is heavy on the machine, or it
   needs its own port, service or data. A remote agent costs a fresh clone and setup, and the lead
   reruns its checks at the join, so a light task is cheaper on a sub-agent.
6. A remote chunk gets two agents at most: one try and one replacement. Count on one.
7. The riskiest checkpoint stays first.

RETURN ONE TO THREE GRAPHS. When you return more than one, they must lean differently: the owner
is choosing between a budget path, a speed-and-quality path, and something between. Two graphs
with the same lean are one too many. One graph is always the simplest that works, which is usually
in-session sub-agents only, so that starting no remote agent is always on offer. When only one
graph is sensible, as for a small plan, return one and say why.

For each graph, in this form:

GRAPH <n>: <a short name>
LEAN: cheapest | fastest and strongest | balanced
  <one line: what this lean buys and gives up here, against your other graphs: relative cost,
  relative time to done, and what it does for quality>
DRAWING: an ASCII graph, in a fenced block. Every task is a node, drawn inside its chunk's box.
  Each chunk's box names its runner. Steps inside a chunk run top to bottom; tasks side by side in
  one step sit side by side. Chunks that run at the same time sit side by side. Each join is a
  labelled line across. For example:

    C1 ─ wiring ── [T0]  sub-agent
          │
          ├─────────────────────┬──────────────────────┐
    ┌ chunk A: child-session ┐  ┌ chunk B: sub-agent ┐  ┌ chunk C: sub-agent ┐
    │ 1  [T1]                │  │ 1  [T5]            │  │ 1  [T7]            │
    │ 2  [T2] ∥ [T3]         │  │ 2  [T6]            │  └────────────────────┘
    │ 3  [T4]                │  └────────────────────┘
    └────────────────────────┘
          ├─────────────────────┴──────────────────────┘
    ══ join C1: merge A, B, C → `npm test` ══
          │
    C2 ─ [T8]  sub-agent

CHUNKS: one line per chunk: checkpoint, chunk, runner, isolation model, its steps in order
  (tasks → check), and what it owns.
MERGE ORDER: for each join.
COSTS AND RISKS: how many agents it starts; which of them cost money or send the brief outside;
  the most workers running at once; where the big merges fall; what is lost if a remote agent
  fails twice.
NEEDS: anything the plan lacks for this graph (a wiring task, a contract between two tasks, a
  lighter early check for a step, a silence limit); or "nothing".

End with:
RECOMMENDED: GRAPH <n>, <its lean> — <why, in two or three lines>

Give no praise and no summary of the plan, and do not rewrite it.
```

## After the designer returns

- Show the owner every graph as returned, with its drawing and its lean, then the recommendation, then your own view if it differs. Wait for the pick. Under a parent session, send them as one `QUESTION`.
- Record the pick in part 1's **Decisions**, confirmed, in the owner's words, naming every runner the graph uses.
- Write the picked graph into parts 4 and 5, add any task under its NEEDS to part 3, note the graphs not picked in the plan's appendix for them, and set `Graph: picked` on the Status line.
- Send the changed file to one new fresh reviewer, with the reviewer brief whole and one line added at its top: "Answer question 3 only. Under the other three, write 'not reviewed'." Record its findings in part 7.
