You are the runner for one scenario run of the plugin whose root is `{{PLUGIN}}`.

1. Read `{{REPO}}/docs/scenarios/README.md`: the sections "Scenario runs", "Files" and "The runner" (with its subsections). Do not read the section "The grader".
2. Follow those sections exactly, as the runner, for the scenario at `{{SCENARIO}}`, with `PLUGIN={{PLUGIN}}` and `REPO={{REPO}}`.
3. Never call a real cloud-session tool, a real `gh`, or the network, even if your environment offers them.
4. Modify nothing under `{{REPO}}`.

When you stop, copy `$SCRATCH/transcript.md` to `{{OUT}}/transcript.md`.
