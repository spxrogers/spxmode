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
is choosing how much of the work runs side by side. There are three leans:
- `max parallel`: everything that can safely run side by side does. The shortest time to done,
  for the most workers, the most branches to merge and recheck, and the most contracts to settle
  or stub before the split.
- `least parallel`: the fewest workers at once, so the least to coordinate at a join. The
  simplest graph that works.
- `balanced`: gives up some of the parallel work, but not all, to cut what parallel work costs
  here: merge coordination, checks run again at joins, interfaces stubbed ahead of time.
Two graphs with the same lean are one too many. One graph always starts no remote
agent, when the plan can be built that way, so that spending nothing outside this session is
always on offer; it is usually the `least parallel` one. The lean is about how much runs side by
side, not about which runner does it. When only one graph is sensible, as for a small plan,
return one, label it by what it is, and say why.

For each graph, in this form:

GRAPH <n>: <a short name>
LEAN: max parallel | least parallel | balanced
  <one line: what this lean buys and gives up here, against your other graphs: relative time to
  done, relative cost, and the merges, repeated checks and stubbed interfaces it adds or saves>
QUALITY: <one line: what this graph changes about how well the work gets checked, for better or
  worse, against your other graphs: a fuller check a chunk can run on its own machine, smaller
  diffs for the lead to read, an earlier join, a bigger merge; or "the same as the others". The
  lead reads every diff and reruns every check in every graph, so a faster graph is not a
  better-checked one unless you can say why>
DRAWING: a timeline, in a plain fenced block. Time runs left to right.
  - Lanes. Each worker is a lane: one line. A chunk's lane is labelled with its chunk and its
    runner. A task in no chunk has a lane of its own, labelled with its runner. Tasks on
    different workers never share a lane.
  - Nodes. Each task is a node on its lane: its id and, where there is room, a word or two,
    `[T3 load]`. Nodes joined by `──` on one lane run in order, on that one worker.
  - Stacks. Tasks that run side by side inside one chunk are stacked on lines under the chunk's
    lane, and the stack closes in one column: `┬` on the first line, `┤` on any middle line, `┘`
    on the last.
  - The fan-out bar, on the left, splits the lanes from what must come first: `┐` at the end of
    the lane that comes first, or `┌` on the top lane when nothing does; then `├` on each lane
    between and `└` on the bottom one, with `│` where the bar passes a stacked line. A checkpoint
    with one lane has no fan-out bar.
  - The join bar, on the right, closes the checkpoint: `┤` on each lane and `│` where it passes
    a stacked line. Every checkpoint ends in a join bar, the last one included. Pad every lane
    with `─` so that all of them reach the join bar in the same column: that column is the one
    thing that has to be exact.
  - A later checkpoint with one lane starts from the join bar before it, with `└` on a new line.
    A later checkpoint with more than one lane is drawn as a block of its own, under the first,
    with its own heading line. The drawing ends `┤──▶ PR`, on the last join bar's bottom lane.
  - Draw no task between a checkpoint's join bar and the next checkpoint. A task that needs a
    checkpoint's merged chunks is the next checkpoint's work: if the plan has it in the same
    checkpoint as those chunks, say under NEEDS that the plan needs a checkpoint there.
  - Head the columns (wiring, side by side, each join). Inside the block, under the lanes, give
    one line for each join: what it merges, in order, and the check it runs.
  For example:

                             wiring   side by side                    join C1      join C2
    sub-agent                [T0]──┐
    chunk A · child-session        ├──[T3 load]──────────────────────────┤
    chunk B · child-session        ├──[T4 dedupe]────────────────────────┤
    chunk C · child-session        ├──[T1 parse]──┬──[T5 flag]───────────┤
                                   │  [T2 valid]──┘                      │
    sub-agent                      └──[T6 docs]──────────────────────────┤
    sub-agent                                                            └──[T7 e2e]──┤──▶ PR

    join C1: merge T6, C, A, B → `npm test`
    join C2: merge T7 → `npm run test:e2e`

  If the timeline would be wider than about 100 columns, lane labels included, do not squeeze it
  and do not fall back to a list: draw the graph as a Mermaid flowchart instead, in a fenced
  block marked `mermaid`, left to right. Give each chunk one subgraph, titled with its chunk and
  runner, each task one node (a task outside a chunk names its runner in its own label), and each
  join one node that says what it merges, in order, and the check it runs. Draw an arrow for each
  "runs before". Every arrow runs between nodes (a task, a join, or the final PR), never to or
  from a subgraph: arrows to subgraphs tangle. For example:

    flowchart LR
      T0[T0 wiring · sub-agent]
      subgraph A[chunk A · child-session]
        T3[T3 load]
      end
      subgraph B[chunk B · child-session]
        T4[T4 dedupe]
      end
      subgraph C[chunk C · child-session]
        T1[T1 parse] --> T5[T5 flag]
        T2[T2 valid] --> T5
      end
      T6[T6 docs · sub-agent]
      T0 --> T3
      T0 --> T4
      T0 --> T1
      T0 --> T2
      T0 --> T6
      J1{{join C1: merge T6, C, A, B<br/>npm test}}
      T3 --> J1
      T4 --> J1
      T5 --> J1
      T6 --> J1
      J1 --> T7[T7 e2e · sub-agent]
      J2{{join C2: merge T7<br/>npm run test:e2e}}
      T7 --> J2 --> PR([PR])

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
- Write the picked graph into parts 4 and 5, add any task under its NEEDS to part 3 (and any checkpoint it asks for to part 4, with a check of its own), note the graphs not picked in the plan's appendix for them, and set `Graph: picked` on the Status line.
- Send the changed file to one new fresh reviewer, with the reviewer brief whole and one line added at its top: "Answer question 3 only. Under the other three, write 'not reviewed'." Record its findings in part 7.
