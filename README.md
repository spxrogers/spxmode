# spxmode

The source repository for **spx**, a Claude Code plugin with spxrogers' agent workflow: orchestration, plan execution, review and verification.

- The plugin lives in [`plugins/spx/`](plugins/spx/). Its [README](plugins/spx/README.md) covers what it does, the skills it adds and how to install it.
- Everything else here supports developing it: `docs/` (design notes and the scenario runs that test the skills), `scripts/` (the repo checker, scenario runner and CI helpers), `tests/` and `.github/`.
- The licence ([`LICENSE`](LICENSE)) and attributions ([`NOTICE`](NOTICE)) are also copied into the plugin folder, because the plugin installs on its own.

To install, add this repo as a marketplace and install `spx` from it:

```
/plugin marketplace add spxrogers/spxmode
/plugin install spx@spxmode
```
