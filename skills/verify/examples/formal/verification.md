---
name: formal
kind: formal
covers:
  - src/jobs/lease.ts
  - migrations/*_job_lease.sql
use_when: A change to how a worker takes, renews or releases the job lease.
confirmed_at: 2026-12-03T15:40:00Z
confirmed_at_hash: 8a1d4e7b2c9f6a3e0d5b8c1f7a4e2d9b6c3f0a85
---

# The job lease held by two workers

An invented example: two workers share one queue of nightly jobs. A worker may run the batch only while it holds the lease, a single row in `job_lease` with a `holder` and an `expires_at`. `src/jobs/lease.ts` has three operations, each one SQL statement: `take` (claim the row when it has expired), `renew` (push `expires_at` forward) and `release` (clear the holder). The model, `lease.tla`, and its config, `lease.cfg`, sit beside this file.

## Property

At most one worker believes it holds the lease at any moment: `take`, `renew` and `release` in `src/jobs/lease.ts` never leave two workers each with a successful answer for the same period.

## Harm

If two workers hold the lease at once, the nightly batch runs twice and every customer on it is billed twice.

## Tool and bounds

TLA+, checked with TLC, last confirmed with TLC 2.19 on Java 21 (whichever `tools.tlc` and `tools.java` resolve to is what a run uses; another version is noted, not refused). TLA+ because the question is whether the three operations can interleave in a bad order, not whether one function computes the right value. The model's `Take`, `Renew` and `Release` actions are `take()`, `renew()` and `release()` in `src/jobs/lease.ts`. Each SQL statement is one atomic step in the model, as it is one statement in the database; the worker's local belief ("I hold it until T") is a separate variable, because the worker acts on it after the statement returns.

Bounds: two workers, a clock of up to 6 ticks, a lease length of 2 ticks, and a worker that may pause for up to 3 ticks between any two steps (a long garbage-collection pause or a slow network). Assumption taken on trust: the database's clock is the only clock, and both workers read it through `now()` in the statement.

## Run

Run `/spx:statechart` on `lease.tla` with `lease.cfg`, beside this file. It runs TLC, reads each violation as its shortest path, and on a pass draws how the lease moves between states. About 20 seconds.

## Seen to fail

On a scratch change that removed `AND holder = $1` from the `renew` statement, the check failed with this path: worker A takes the lease; A pauses for 3 ticks and the lease expires; worker B takes it; A wakes and renews, and the statement, no longer checking the holder, succeeds; A and B now both hold it. With the condition restored, the check passes again.

## Not covered

- The batch itself: whether a worker stops work when its lease lapses mid-run. The model ends at "believes it holds the lease".
- More than two workers, or a clock past 6 ticks.
- Clock skew between the database and the workers, which the assumption above rules out.
- The retry loop in `src/jobs/runner.ts`, which is outside `covers`.
