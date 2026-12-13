# The run card

The one screen the maestro shows at kickoff, after the triage list: every setting in force for this run, so the owner sees the whole picture without opening `spxmode/spxmode.toml`, which holds only what the repo changed. The defaults, allowed values and meanings live in the settings catalog of `/spx:configure` (its `settings.md`); this card never restates them, it shows what is in force.

## Shape

```
Run card: <owner/repo> · run <run id> · <date>

Workers   cloud child sessions and sub-agents   (or: sub-agents only, not a cloud session; no archive step)
Spend     readable, enforcing the ceiling        (or: not readable: the owner is monitoring)
Device    needed for items <n, n>                (or: not needed)
Merge     squash allowed; required checks: <names, or none>
Plugin    spx declared and enabled in the repo's settings   (or: not declared: children reach spx skills only at <spx root>, if it exists in their session)

| setting                       | in force          | from                 |
|-------------------------------|-------------------|----------------------|
| maestro.source                | <value>           | default | repo | run |
| maestro.source_filter         | <value or none>   | …                    |
| maestro.ledger                | <value>           | …                    |
| maestro.local_relay           | <value>           | …                    |
| maestro.trusted_computers     | <names or none>   | …                    |
| maestro.spend_ceiling         | <value>           | …                    |
| maestro.small_fix_lines       | <value>           | …                    |
| maestro.found_defects         | <value>           | …                    |
| maestro.checkin_minutes       | <value>           | …                    |
| maestro.model_maestro         | <in force> (<listed choices>; fell back: <why>) | … |
| maestro.model_builder         | <in force> (…)    | …                    |
| maestro.model_reviewer        | <in force> (…)    | …                    |
| maestro.model_investigator    | <in force> (…)    | …                    |
| gauntlet.pr_check_wait_minutes | <value>          | …                    |
```

The card lists every key of the catalog's `maestro` section, each of these:

- `maestro.source`, `maestro.source_filter`: where the work comes from.
- `maestro.ledger`: the ledger's backend ([ledger.md](ledger.md)).
- `maestro.local_relay`, `maestro.trusted_computers`: device work ([device.md](device.md)).
- `maestro.spend_ceiling`: the run's spending limit (SKILL.md, *Spend*).
- `maestro.small_fix_lines`: the review-depth threshold.
- `maestro.found_defects`: what happens to a defect found outside any PR (SKILL.md, *Defects found outside a PR*).
- `maestro.checkin_minutes`: the fallback sweep while children run.
- `maestro.model_maestro`, `maestro.model_builder`, `maestro.model_reviewer`, `maestro.model_investigator`: the models.

It adds `gauntlet.pr_check_wait_minutes`, because the maestro's merge gate waits on the PR's checks by the same rule as the gauntlet.

**The `from` column** says where each value came from: `default` (the catalog), `repo` (the repo's `spxmode/spxmode.toml`), or `run` (said at invocation or during this run). A model row shows the choice in force, the choices listed, and, when the first choice was unavailable, that it fell back and why. A value that is unknown or invalid in the repo's file is named under the card, with the value used in its place.

## Changing a setting mid-run

The owner says it in plain words, at any point: "review depth: treat up to 30 lines as small", "ledger: issue", "add the studio Mac to trusted computers for this run".

1. The maestro echoes the change ("`maestro.small_fix_lines` is now 30 for this run, was the default"), and asks if the words could mean two settings.
2. It shows the changed row with `from: run`, records the owner's words verbatim and dated in the ledger's Rulings, and applies the change from its next decision on. Work already started keeps the value it was briefed with unless the owner says otherwise.
3. It writes nothing to the repo. A run's override lasts for the run only. To make it the repo's value, the owner runs `/spx:configure maestro`.

Some changes carry work:

- **`maestro.ledger`:** the maestro copies the whole ledger to the new backend, gives the owner the new location, and stops writing to the old one.
- **`maestro.trusted_computers`:** adding a computer on the card counts as listing it, for this run. The maestro still asks before raising the trust prompt ([device.md](device.md)).
- **`maestro.spend_ceiling`:** a lower ceiling than the spend so far means starting nothing new, as at the ceiling.
- **A model setting:** applies to workers started from then on.
