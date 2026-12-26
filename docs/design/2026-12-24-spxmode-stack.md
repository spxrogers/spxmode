# The whole spxmode stack: one redesign (2026-12-24)

Status: draft. Every part's design is still waiting for the owner's approval.

## The goal

From the owner, 2026-12-24. Every design is measured against this.

1. **Talk to as few sessions as possible.** The owner speaks to a session at the top, a maestro or a project coordinator. Under it is a tree of agents.
2. **See everything in one place.** One page tracks all work in flight and where it is, kept up to date from across the tree.
3. **Answer questions in one go.** The page has a section of open questions. The owner answers them there, in a batch, and does not scroll through chat.
4. **Work is grouped the way the owner thinks:** a story by itself, stories in an epic, or a theme.
5. **All work follows one sequence.** How thorough each step is depends on the repo and the size of the change.
6. **Protect context, most of all near the top.** Delegate work and investigation ruthlessly.
7. **A planned, well-defined piece of work goes as far towards production as it can by itself,** without giving up correctness or quality.
8. **Write a way of working down once,** for a repo, a project, or all personal or all work projects, and have it honoured everywhere there.
9. **Keep the workspace clean (a P1).** The tree of sessions is managed at every level, and finished ones are archived.

How agents share state and pass messages is a detail of the work. It is mostly temporary, and no part of the goal.

## The sequence

| Step | What does it | State |
|---|---|---|
| **Plan** | lead-plan | [Designed](2026-12-24-lead-plan-rework.md) |
| **Build** | lead-plan's lead and its agents. Comments are tidied here | Designed |
| **Test** | The repo's own tests | In the [Check design](2026-12-24-check-rework.md) |
| **Review** | review-loop | In the Check design |
| **Verify** | verify, visual-check, formal checks | Partly in the Check design. The rest is in the [verify and release design](2026-12-24-verify-and-release.md) |
| **Review and approve** | The owner, from the page | In the maestro and Check designs |
| **Merge and deploy** | `release-and-check`, a new skill | In the verify and release design |
| **Check production** (optional) | `release-and-check` | In the verify and release design |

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
| Check production | It is live | Plus errors and the changed path | Plus metrics, data and a second look |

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
state/                  the stories and questions the page shows
```

Any session that works in an area follows its pages, not only those a maestro started. Work conventions are likely to live here too, says the owner, in `areas/work.md` and the work repos' pages. They stay private: never quoted or named in a commit, a PR or a public repo.

**Some settings stay in the project repo,** in its `spxmode/` folder, as today:

| In the project repo | In the workspace |
|---|---|
| What anyone's agents there need: the test commands, the walkthroughs, the paths that need a sign-off | How the owner likes to work: roles, when to merge, how PRs are split, conventions for an area |

**What wins:** the owner's words in the conversation, then the workspace, then the repo's own files, then the defaults. A repo's required checks and sign-offs always hold.

## maestro, simpler

[The design](2026-12-22-maestro-rebuild.md) has been rewritten, at under half its length.

- **The tree.** Owner → a main chat → one session for each story → that session's own agents.
- **The main chat is the only writer of the state** (the owner's decision). Story sessions send it short updates, and it saves them and shows them on the page. So writes never collide, and the main chat is never behind the page.
- **Each update gives the story's whole position,** in a few lines, and only when something moved. That keeps the main chat small, and a lost update does no harm.
- **Open questions come first on the page,** answered in a batch.
- **Two kinds of document,** a story and a question with its answer, in place of six.

## Other things the parts share

- **Roles:** one setting for `planner`, `builder`, `reviewer` and `explorer` that every skill uses. The reviewer runs the whole gauntlet, so there is no separate verifier.
- **Merging and releasing:** one `release-and-check` skill and one `merge` setting for one PR or a stack, through to production.
- **Tools:** the same three for every worker, named in every brief.
- **Closing sessions:** whoever starts a session closes it once its result is used, with or without a maestro. The rules are in the maestro design (*Keeping the tree clean*), and every skill that starts sessions follows them.
- **A stack is reviewed once,** as the finished build, before it is sorted into PRs.

## Order

1. The owner reviews the designs together, with [the page's mockup](2026-12-22-maestro-status-page.html).
2. Build the shared pieces first (ways of working, roles, `release-and-check`), then lead-plan, Check, maestro and the rest.
