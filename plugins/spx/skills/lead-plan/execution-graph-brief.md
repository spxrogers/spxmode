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
- `least parallel`: the fewest workers at once and the fewest merges. The simplest graph that
  works, which is usually in-session sub-agents only.
- `balanced`: gives up some of the parallel work, but not all, to cut what parallel work costs
  here: merge coordination, checks run again at joins, interfaces stubbed ahead of time.
Two graphs with the same lean are one too many. One graph is always `least parallel`, so that
starting no remote agent is always on offer when the plan can be built that way. When only one
graph is sensible, as for a small plan, return one and say why.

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
DRAWING: a timeline, in a fenced block. Time runs left to right. Each worker is a lane: one line,
  labelled with its chunk and its runner. Each task is a node, `[T3 load]`, on its lane. Nodes
  joined by `──` on one lane run in order. Tasks that run together inside one chunk are stacked
  on two lines and bracketed with `┬` and `┘`. A vertical bar on the left fans the lanes out
  from what must come first; a vertical bar on the right is the join. Pad every lane with `─` so
  that all of them reach the join bar in the same column: that column is the one thing that has
  to be exact. Head the columns (wiring, side by side, join, the next checkpoint), and under the
  block say what each join merges, in order, and the check it runs. For example:

                      wiring   side by side                    join C1   C2
    sub-agent         [T0]──┐
    chunk A · child         ├──[T3 load]──────────────────────────┤
    chunk B · child         ├──[T4 dedupe]────────────────────────┤
    chunk C · child         ├──[T1 parse]──┬──[T5 flag]───────────┤
                            │  [T2 valid]──┘                      │
    sub-agent               └──[T6 docs]──────────────────────────┤
    sub-agent                                                     └──[T7 end-to-end]──▶ PR

    join C1: merge T6, C, A, B → `npm test`

  If the timeline would be wider than about 100 columns, do not squeeze it and do not fall back
  to a list: draw the graph as a Mermaid flowchart instead, in a fenced `mermaid` block, left to
  right. Give each chunk one subgraph, titled with its chunk and runner, each task one node
  (a task outside a chunk names its runner in its own label), and each join one node that says
  what it merges, in order, and the check it runs. Draw an arrow for each "runs before", and
  draw every arrow from a task node to a task node or a join node, never to or from a subgraph:
  arrows to subgraphs tangle. For example:

    flowchart LR
      T0[T0 wiring · sub-agent]
      subgraph A[chunk A · child-session]
        T3[T3 load]
      end
      subgraph B[chunk B · child-session]
        T4[T4 dedupe]
      end
      subgraph C[chunk C · child-session]
        direction LR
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
      J1 --> T7[T7 end-to-end · sub-agent] --> PR([PR])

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
