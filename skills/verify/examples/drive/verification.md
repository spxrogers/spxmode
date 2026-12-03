---
name: drive
kind: drive
covers:
  - src/server.ts
  - src/routes/**
  - src/views/**
use_when: A change to a page, a form, a route or the list store behind them.
confirmed_at: 2026-12-03T14:05:00Z
confirmed_at_hash: 3f9c2a7e1b4d8c6f0a5e9b2d7c1f4a8e6b3d0c9f
---

# Drive the shopping-list app

An invented example: a small web app where a signed-in user keeps shopping lists, adds items and ticks them off. A Node server (`src/server.ts`) renders pages from `src/views/` and stores lists in SQLite. The repo already has Playwright specs under `e2e/`, so this asset drives the app with Playwright through the repo's own config, not a new harness.

## Launch

Two instances can run side by side: each takes its own port and data file. Never drive an instance this run did not start.

```sh
export RUN_ID=$(date -u +%Y%m%dT%H%M%SZ)
export LIST_DATA=/tmp/lists-verify-$RUN_ID.sqlite PORT=4310
npm ci && npm run build
npm run db:migrate && npm run db:seed      # seeds user ada@example.test, password "verify-only", and the list "Weekend"
node dist/server.js > /tmp/lists-verify-$RUN_ID.log 2>&1 &   # node itself, not `npm run start`, so $! is the listener
echo $! > /tmp/lists-verify-$RUN_ID.pid
```

Ready means usable: wait until the log has `listening on :4310` **and** `GET /healthz` returns `"db":"ok"`. The port answering alone is not ready: the server opens its listener before its database pool has connected, and `/healthz` reports `"db":"starting"` until it has.

## Doctor

Read-only. Run it before the first drive and after anything surprising.

```sh
curl -fsS http://127.0.0.1:4310/healthz
lsof -ti tcp:4310 -sTCP:LISTEN | grep -qx "$(cat /tmp/lists-verify-$RUN_ID.pid)"
```

Healthy: a body of `{"db":"ok","migrations":"current","build":"<sha>"}` whose `build` equals `git rev-parse --short HEAD` (the server reads it from `dist/BUILD`, written by `npm run build`), and the port's listener is the PID this run wrote. Anything else: do not drive; relaunch.

## Drive

Playwright, through the repo's config so the browser version is the pinned one:

```sh
BASE_URL=http://127.0.0.1:4310 npx playwright test --config e2e/playwright.config.ts --project chromium e2e/lists.spec.ts --grep "<feature>"
```

where `<feature>` is the feature's name as Features gives it (`Add an item`, `Tick an item off`, `Share a list`); each has a `test()` of that title in `e2e/lists.spec.ts`.

For a feature with no spec yet, use `npx playwright codegen http://127.0.0.1:4310` only to find handles, then write the steps against them. Handles, in order of preference: ARIA role and name (`getByRole('button', { name: 'Add item' })`), then `data-testid`, then a route path. Never coordinates or tab order. Sign in once per run with `e2e/helpers/sign-in.ts` and reuse its storage state.

## Evidence

Everything goes to `artifacts/verify/$RUN_ID/` at the repo root, which Cleanup never touches.

- Per feature: a screenshot after each step that changes state, the Playwright trace (`--trace on`), and an ARIA snapshot of the final state.
- A side effect is proven by a second view: after adding an item in the browser, read it back with `sqlite3 "$LIST_DATA" "select name, done from items where list_id = (select id from lists where name = 'Weekend')"` and reload the page.
- Only the real sign-in form; never the `/test/login` route the specs use for speed.

## Cleanup

```sh
kill "$(cat /tmp/lists-verify-$RUN_ID.pid)"
rm -f "$LIST_DATA" /tmp/lists-verify-$RUN_ID.pid
```

Kill only the PID this run started; never `pkill node`. Then confirm `artifacts/verify/$RUN_ID/` still holds the evidence.

## Features

Three to start; add one when a new user-facing surface appears.

- **Add an item.** Reached from a list page's `Add item` field and button, and by pressing Enter in the field. Fill `Item` with `Oat milk`, choose `Add item`. Proof: a list item named `Oat milk` appears unticked, survives a reload, and the `items` row exists. Gotcha: names are trimmed on save, so assert the rendered name.
- **Tick an item off.** Reached from the checkbox beside each item. Tick `Oat milk`. Proof: the checkbox is checked, the item moves under `Done`, and `done = 1` in the row after a reload.
- **Share a list.** Reached from `Share` on a list page. Enter `bo@example.test`, choose `Send invite`. Proof: the status `Invite sent` and an `invites` row for that address. Gotcha: the seed has no second user, so accepting the invite is not covered here; that journey fails and says so rather than being skipped.
