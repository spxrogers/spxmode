# The whole spxmode stack: one redesign (2026-12-24)

Status: draft, a map to work from. Each part gets its own design and its own approval.

The owner is reviewing all of spxmode as one system: "all of these component ideations are deeply related". This page holds what the parts share, so that each shared thing is decided once.

## The parts

| Part | Skills | State |
|---|---|---|
| **Direct** the work | maestro | [Designed](2026-12-22-maestro-rebuild.md), waiting for approval |
| **Shape and build** | lead-plan | [Designed](2026-12-24-lead-plan-rework.md), waiting for approval |
| **Check** | gauntlet, review-loop, visual-check, comment-adjudicator | Not started |
| **Prove** | verify, create-verification, maintain-verification, create-formal-verification, maintain-formal-verification, statechart | Not started |
| **Understand** | how, why, blast-radius | Not started. Already small |
| **Tune** | configure, correct | Follows from the rest |

## What they share

No design is approved yet. "Owner" marks what the owner has said they want. Everything else is a proposal.

1. **The workspace and what wins.** Owner: how a repo's PRs are split is kept in the workspace. Proposed: one order for every setting of every skill: the owner's words, then the workspace, then the repo's files, then the default. Today no skill knows about the workspace, and a repo's file is the top saved layer.
2. **Roles.** Owner: who does what is a simple preference, and remote agents are the default for building. Proposed: one `builder`, `reviewer` and `verifier` setting that every skill uses, so no skill picks its own.
3. **Landing.** Three sets of rules exist:
   - lead-plan (proposed): the owner says "land it", and the lead merges the stack.
   - gauntlet (today): `on_go = "merge"` lets a clean verdict merge.
   - maestro (proposed): `merge = "ask"` or `"on-go"` for each repo.

   Proposed: one landing rule and one setting that all three use, able to land one PR or a stack.
4. **Depth.** Owner: the skills are too prescriptive, and the heavy ones need a light version. Proposed: light is the default everywhere, and heavy is for when the owner asks or the change is risky (migrations, sign-in, privacy, money).
5. **Messages.** lead-plan and maestro share `QUESTION`, `BLOCKED`, `CHECKPOINT`, `DONE`. The gauntlet has a verdict line of its own. Proposed: a verdict travels inside a `DONE`.

## Where the designs do not meet yet

- **Nobody reviews a stack.** lead-plan lands "what was reviewed" but never says who reviews it. The gauntlet judges one PR at one commit. Proposed: review the tested build once, *before* it is sorted into PRs, so that fixes do not have to be carried up through a stack.
- **maestro expects one PR per item.** An item must be able to land as a stack.
- **Two copies of the safety rules for merging** (gauntlet and maestro) would become three with lead-plan. See Landing.

## Order

1. Design **Check** next. lead-plan and maestro both hand their work to it, and it settles landing, depth and who reviews a stack.
2. Then **Prove**, then a short pass over **Understand** and **Tune**.
3. Bring the maestro and lead-plan designs in line, then the owner approves them.
4. Build the shared pieces first (workspace, order of settings, roles, landing), then lead-plan, Check, maestro and the rest.

Nothing is built until the designs that share a piece agree on it.
