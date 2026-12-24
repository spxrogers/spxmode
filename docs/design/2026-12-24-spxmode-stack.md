# The whole spxmode stack: one redesign (2026-12-24)

Status: draft. Every part's design is still waiting for the owner's approval.

## The goal

From the owner, 2026-12-24. Every design is measured against this.

1. **Talk to as few sessions as possible.** The owner speaks to a session at the top, a maestro or a project coordinator. Under it is a tree of agents.
2. **See everything in one place.** One page tracks all work in flight and where it is, updated from across the tree.
3. **Answer questions in one go.** The page has a section of open questions. The owner answers them there, in a batch, and does not scroll through chat.
4. **Work is grouped the way the owner thinks:** a story by itself, stories in an epic, or a theme.
5. **All work follows one sequence.** How thorough each step is depends on the repo and the size of the change.
6. **Protect context, most of all near the top.** Delegate work and investigation ruthlessly.
7. **A planned, well-defined piece of work goes as far towards production as it can by itself,** without giving up correctness or quality.
8. **Write a way of working down once,** for a repo, a project, or all personal or all work projects, and have it honoured everywhere there.

How agents share state and pass messages is a detail of the work. It is mostly temporary, and no part of the goal.

## The sequence

| Step | What does it | State |
|---|---|---|
| **Plan** | lead-plan | [Designed](2026-12-24-lead-plan-rework.md) |
| **Build** | lead-plan's lead and its agents. Comments are tidied here | Designed |
| **Test** | The repo's own tests | In the [Check design](2026-12-24-check-rework.md) |
| **Review** | review-loop | In the Check design |
| **Verify** | verify, visual-check, formal checks | Partly in the Check design. The rest is Prove |
| **Review and approve** | The owner, from the page | In the maestro and Check designs |
| **Merge and deploy** | `landing.md` | Merging is in the Check design. **Nothing covers deploying** |
| **Check production** (optional) | | **Nothing covers this** |

- The page shows each piece of work on this line, with these names.
- The gauntlet is Test, Review and Verify run together.
- maestro runs work along the line. It is not a step.
- how, why and blast-radius are for every worker at any step, as well as for the owner (*Tools for every worker*).

## Rigour

One judgement, made once for each piece of work and used by every step:

| | Small | Normal | Risky |
|---|---|---|---|
| What it is | One concern, easy to see whole | Everything else | Migrations, sign-in, privacy, money, or what a repo adds |
| Plan | A few lines | A plan | A plan |
| Review | Four lenses, one round, fixes verified | Rounds until clean | Rounds until clean |
| Verify | What changed | What changed | Everything related |

A repo's conventions can raise any of these.

## Tools for every worker

The owner: having these "at the disposal of the workers (planners and builders especially) could be hugely valuable." Today it is ruled out. The start-up guide tells an agent under a plan or a parent to use only the skills its brief names and "start no others", and no brief names these.

| | **Planner** | **Builder** | **Reviewer** |
|---|---|---|---|
| **how** | Before designing in an area it does not know | Before changing code it has not read | |
| **why** | Before planning to change something that looks odd | Before removing or undoing something | When a change reverses an earlier decision |
| **blast-radius** | On the riskiest part of the plan | Before finishing a change to something shared | On a small diff that reaches far |

- **A worker chooses when.** They are on offer, not steps to tick off.
- **They protect context.** Each does its digging in an agent of its own and returns a short answer. A sub-agent that cannot start another follows the same instructions itself.
- **What is learned is passed on.** A planner puts the findings that matter into the plan, so that builders do not look again.
- **Every brief names them,** because a sub-agent does not see the start-up guide. The guide's "start no others" becomes: these three and `verify` are always allowed.
- **correct:** any worker may report a mistake it keeps seeing, with the evidence. It reaches the owner as an open question, and nothing is changed until they choose, because it changes the repo's rules for everyone.
- **configure** stays the owner's.

## Ways of working

In the private workspace, from general to specific. The most specific one wins:

```
CLAUDE.md               everything
areas/personal.md       all personal projects
areas/work.md           all work projects
projects/<name>.md      one project, across its repos
repos/<owner>--<repo>.md
```

Any session that works in an area follows its pages, not only those a maestro started. **Open:** whether work conventions may live in a personal repo, or need a workspace of their own.

## maestro, simpler (proposed)

The owner finds both today's maestro and its new design over-complicated. The proposal, before that design is rewritten:

- **The tree.** Owner → a top session → one session for each story → that session's own agents. The story's session takes it through the whole sequence and does its own delegating. The top session never sees the detail.
- **Each story's session updates its own story on the page,** and puts its own questions there. Today's draft sends all of it through the maestro, which fills the context it is meant to protect.
- **The page's data is the live state.** A copy is saved to the workspace as plain files, so that nothing is lost and no vendor is locked in. Two equal records with rules for when they disagree are gone.
- **Two kinds of document,** a story and a question with its answer, in place of six.
- **Any top session can be replaced** by opening a new one that reads the page. It owns nothing, so there is no hand-over.
- **An agent that cannot write to the page** (another vendor's) has the session that started it do so.

This removes: ownership by a maestro and taking over from one, collecting answers for another maestro, the separate records for decisions, answers and maestros, and most of the rules on who writes what.

It stays: labels and the filter that shows items with all the chosen ones, answers saved on the page with the owner's message as the only trigger, work that can progress always moving, and roles as a simple setting.

## Other things the parts share

- **Roles:** one `builder`, `reviewer` and `verifier` setting that every skill uses.
- **Landing:** one `landing.md` and one `merge` setting for one PR or a stack.
- **Tools:** the same three for every worker, named in every brief.
- **A stack is reviewed once,** as the finished build, before it is sorted into PRs.

## Order

1. Rewrite the maestro design as above.
2. Design **Prove**, then **deploying and checking production**.
3. The owner reviews the designs together.
4. Build the shared pieces first (ways of working, roles, landing), then lead-plan, Check, maestro and the rest.
