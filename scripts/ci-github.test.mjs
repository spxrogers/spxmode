import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ensureLabel, flagFailure, upsertComment } from "./ci-github.mjs";

const FAKE_DIR = fileURLToPath(new URL("./fixtures/fake-gh", import.meta.url));
const SCRIPT = fileURLToPath(new URL("./ci-github.mjs", import.meta.url));
const REPO = "example-org/example-repo";
const MARKER = "<!-- spx-ci:scenarios -->";

// Points the DEFAULT gh wrapper at the fake via PATH, so the real `gh api -i` parsing runs.
async function withFake(answers, fn) {
  const tmp = mkdtempSync(join(tmpdir(), "fake-gh-"));
  const saved = { PATH: process.env.PATH, GH_TOKEN: process.env.GH_TOKEN, FAKE_GH_LOG: process.env.FAKE_GH_LOG, FAKE_GH_ANSWERS: process.env.FAKE_GH_ANSWERS };
  const log = join(tmp, "log");
  const answersFile = join(tmp, "answers.json");
  writeFileSync(answersFile, JSON.stringify(answers));
  Object.assign(process.env, { PATH: `${FAKE_DIR}${delimiter}${process.env.PATH}`, GH_TOKEN: "fake-token", FAKE_GH_LOG: log, FAKE_GH_ANSWERS: answersFile });
  const calls = () => (existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
  try {
    await fn({ calls, tmp });
  } finally {
    for (const [k, v] of Object.entries(saved)) if (v === undefined) delete process.env[k]; else process.env[k] = v;
    rmSync(tmp, { recursive: true, force: true });
  }
}

// "<METHOD> <path>" of each call, as the fake infers it.
function shape(argv) {
  let method = null; let fields = false; let path = null;
  for (let i = 1; i < argv.length; i++) {
    if (argv[i] === "-X") method = argv[++i];
    else if (argv[i] === "-f" || argv[i] === "--input") { fields = true; i++; }
    else if (argv[i] !== "-i") path = argv[i];
  }
  return `${method ?? (fields ? "POST" : "GET")} ${path}`;
}
const fieldsOf = (argv) => argv.flatMap((a, i) => (argv[i - 1] === "-f" ? [a] : []));
const comments = (n, start = 1) => Array.from({ length: n }, (_, i) => ({ id: start + i, body: `unrelated ${start + i}` }));
const page = (n) => `repos/${REPO}/issues/7/comments?per_page=100&page=${n}`;

test("AC10b upsert patches the marked comment", async () => {
  await withFake({
    [`GET ${page(1)}`]: { status: 200, json: [{ id: 11, body: "hello" }, { id: 12, body: `${MARKER}\nold` }] },
    [`PATCH repos/${REPO}/issues/comments/12`]: { status: 200, json: { id: 12 } },
  }, async ({ calls }) => {
    await upsertComment({ repo: REPO, pr: 7, marker: MARKER, body: `${MARKER}\nnew` });
    assert.deepEqual(calls().map(shape), [`GET ${page(1)}`, `PATCH repos/${REPO}/issues/comments/12`]);
    assert.deepEqual(fieldsOf(calls()[1]), [`body=${MARKER}\nnew`]);
  });
  await withFake({
    [`GET ${page(1)}`]: { status: 200, json: [{ id: 11, body: "hello" }] },
    [`POST repos/${REPO}/issues/7/comments`]: { status: 201, json: { id: 13 } },
  }, async ({ calls }) => {
    await upsertComment({ repo: REPO, pr: 7, marker: MARKER, body: `${MARKER}\nfirst` });
    assert.deepEqual(calls().map(shape), [`GET ${page(1)}`, `POST repos/${REPO}/issues/7/comments`]);
    assert.deepEqual(fieldsOf(calls()[1]), [`body=${MARKER}\nfirst`]);
  });
});

test("AC10b recreate deletes then posts", async () => {
  await withFake({
    [`GET ${page(1)}`]: { status: 200, json: [{ id: 12, body: `${MARKER}\nold` }] },
    [`DELETE repos/${REPO}/issues/comments/12`]: { status: 204, json: null },
    [`POST repos/${REPO}/issues/7/comments`]: { status: 201, json: { id: 14 } },
  }, async ({ calls }) => {
    await upsertComment({ repo: REPO, pr: 7, marker: MARKER, body: `${MARKER}\n@spxrogers`, recreate: true });
    assert.deepEqual(calls().map(shape), [`GET ${page(1)}`, `DELETE repos/${REPO}/issues/comments/12`, `POST repos/${REPO}/issues/7/comments`]);
  });
});

test("the marker is found on the second page of comments", async () => {
  await withFake({
    [`GET ${page(1)}`]: { status: 200, json: comments(100) },
    [`GET ${page(2)}`]: { status: 200, json: [...comments(5, 101), { id: 999, body: `x ${MARKER} y` }] },
    [`PATCH repos/${REPO}/issues/comments/999`]: { status: 200, json: { id: 999 } },
  }, async ({ calls }) => {
    await upsertComment({ repo: REPO, pr: 7, marker: MARKER, body: "b" });
    assert.deepEqual(calls().map(shape), [`GET ${page(1)}`, `GET ${page(2)}`, `PATCH repos/${REPO}/issues/comments/999`]);
  });
});

test("AC10b ensureLabel treats 422 as success", async () => {
  await withFake({ [`POST repos/${REPO}/labels`]: { status: 422, json: { message: "Validation Failed" } } }, async ({ calls }) => {
    await ensureLabel({ repo: REPO });
    assert.deepEqual(calls().map(shape), [`POST repos/${REPO}/labels`]);
    assert.deepEqual(fieldsOf(calls()[0]), ["name=scenario-failure", "color=B60205"]);
  });
  await withFake({ [`POST repos/${REPO}/labels`]: { status: 201, json: { name: "scenario-failure" } } }, async () => {
    await ensureLabel({ repo: REPO });
  });
  await withFake({ [`POST repos/${REPO}/labels`]: { status: 500, json: { message: "boom" } } }, async () => {
    await assert.rejects(ensureLabel({ repo: REPO }), /HTTP 500: boom/);
  });
});

test("AC10b flagFailure comments on the open issue or creates it", async () => {
  const issues = `repos/${REPO}/issues?state=open&labels=scenario-failure&per_page=100&page=1`;
  const args = { repo: REPO, id: "alpha", pr: 7, sha: "abc123", runUrl: "https://github.example.invalid/run/9", details: "grader said no" };
  await withFake({
    [`POST repos/${REPO}/labels`]: { status: 422, json: { message: "exists" } },
    [`GET ${issues}`]: { status: 200, json: [
      { number: 3, title: "Scenario alpha failed in CI", pull_request: { url: "x" } },
      { number: 4, title: "Scenario alpha failed in CI (old)" },
      { number: 5, title: "Scenario alpha failed in CI" },
    ] },
    [`POST repos/${REPO}/issues/5/comments`]: { status: 201, json: { id: 1 } },
  }, async ({ calls }) => {
    await flagFailure(args);
    assert.deepEqual(calls().map(shape), [`POST repos/${REPO}/labels`, `GET ${issues}`, `POST repos/${REPO}/issues/5/comments`]);
    const [body] = fieldsOf(calls()[2]);
    for (const s of [`https://github.com/${REPO}/pull/7`, "abc123", args.runUrl, "grader said no"]) assert.ok(body.includes(s), s);
  });
  await withFake({
    [`POST repos/${REPO}/labels`]: { status: 201, json: {} },
    [`GET ${issues}`]: { status: 200, json: [{ number: 4, title: "Scenario beta failed in CI" }] },
    [`POST repos/${REPO}/issues`]: { status: 201, json: { number: 6 } },
  }, async ({ calls }) => {
    await flagFailure(args);
    assert.deepEqual(calls().map(shape), [`POST repos/${REPO}/labels`, `GET ${issues}`, `POST repos/${REPO}/issues`]);
    const f = fieldsOf(calls()[2]);
    assert.ok(f.includes("title=Scenario alpha failed in CI"));
    assert.ok(f.includes("labels[]=scenario-failure"));
    const body = f.find((x) => x.startsWith("body="));
    for (const s of [`https://github.com/${REPO}/pull/7`, "abc123", args.runUrl, "grader said no"]) assert.ok(body.includes(s), s);
  });
});

test("a non-2xx list response throws a clear error", async () => {
  await withFake({}, async () => {
    await assert.rejects(upsertComment({ repo: REPO, pr: 7, marker: MARKER, body: "b" }), /GET repos\/example-org\/example-repo\/issues\/7\/comments failed with HTTP 404/);
  });
});

test("CLI comment posts the body file", async () => {
  await withFake({
    [`GET ${page(1)}`]: { status: 200, json: [] },
    [`POST repos/${REPO}/issues/7/comments`]: { status: 201, json: { id: 1 } },
  }, async ({ calls, tmp }) => {
    const bodyFile = join(tmp, "body.md");
    writeFileSync(bodyFile, `${MARKER}\nreport\n`);
    execFileSync(process.execPath, [SCRIPT, "comment", "--repo", REPO, "--pr", "7", "--marker", MARKER, "--body-file", bodyFile], { env: process.env });
    assert.deepEqual(calls().map(shape), [`GET ${page(1)}`, `POST repos/${REPO}/issues/7/comments`]);
    assert.deepEqual(fieldsOf(calls()[1]), [`body=${MARKER}\nreport\n`]);
  });
});
