import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderReport } from "./scenario-report.mjs";

const SCRIPT = fileURLToPath(new URL("./scenario-report.mjs", import.meta.url));
const RUN = "https://github.example.invalid/run/1";
const att = (verdict, cause = "") => ({ verdict, deviation: false, cause, dir: "x/attempt-1" });
const res = (id, outcome, attempts) => ({ id, outcome, attempts });
const render = (o) => renderReport({ added: [], results: [], runUrl: RUN, owner: "spxrogers", ...o });

test("AC10 a fail and a no-verdict mention the owner", () => {
  const r = render({
    selected: { all: false, ids: ["gamma", "alpha", "beta"] },
    results: [
      res("alpha", "pass", [att("PASS")]),
      res("beta", "fail", [att("FAIL"), att("FAIL")]),
      res("gamma", "no-verdict", [att("NONE", "timeout"), att("NONE", "no verdict line")]),
    ],
  });
  assert.equal(r.markdown.split("\n")[0], "<!-- spx-ci:scenarios -->");
  assert.deepEqual(r.failed, ["beta", "gamma"]);
  assert.match(r.markdown, /@spxrogers: beta, gamma failed or gave no verdict\. No label clears this; see the run: https:\/\/github\.example\.invalid\/run\/1/);
  assert.equal(r.markdown.match(/@spxrogers/g).length, 1);
  assert.match(r.markdown, /\| gamma \|  \| no-verdict \| 2 \| no verdict line \|/);
  const rows = r.markdown.split("\n").filter((l) => /^\| (alpha|beta|gamma) /.test(l));
  assert.deepEqual(rows.map((l) => l.split(" | ")[0].slice(2)), ["alpha", "beta", "gamma"]);

  const onlyFail = render({ selected: { all: false, ids: ["beta"] }, results: [res("beta", "fail", [att("FAIL"), att("FAIL")])] });
  assert.deepEqual(onlyFail.failed, ["beta"]);
  assert.match(onlyFail.markdown, /@spxrogers/);
  const onlyNone = render({ selected: { all: false, ids: ["gamma"] }, results: [res("gamma", "no-verdict", [att("NONE"), att("NONE")])] });
  assert.deepEqual(onlyNone.failed, ["gamma"]);
  assert.match(onlyNone.markdown, /@spxrogers/);

  const allPass = render({ selected: { all: true, ids: ["alpha"] }, results: [res("alpha", "pass", [att("PASS")])] });
  assert.deepEqual(allPass.failed, []);
  assert.doesNotMatch(allPass.markdown, /@/);

  const none = render({ selected: { all: false, ids: [] }, results: [res("stray", "fail", [att("FAIL")])] });
  assert.deepEqual(none.failed, []);
  assert.match(none.markdown, /No scenario touches this change\./);
  assert.doesNotMatch(none.markdown, /@|stray/);
});

test("a selected id with no result is no-verdict", () => {
  const r = render({ selected: { all: false, ids: ["alpha", "beta"] }, results: [res("alpha", "pass", [att("PASS")]), res("stray", "fail", [])] });
  assert.deepEqual(r.failed, ["beta"]);
  assert.match(r.markdown, /\| beta \|  \| no-verdict \| 0 \| no result \|/);
  assert.doesNotMatch(r.markdown, /stray/);
  assert.match(r.markdown, /@spxrogers: beta failed/);
});

test("an added id that fails is in failed and mentioned", () => {
  const r = render({
    selected: { all: false, ids: ["alpha"] },
    added: ["delta"],
    results: [res("alpha", "pass", [att("PASS")]), res("delta", "fail", [att("FAIL", "exit 1"), att("FAIL")])],
  });
  assert.deepEqual(r.failed, ["delta"]);
  assert.match(r.markdown, /\| delta \| added \| fail \| 2 \|  \|/);
  assert.match(r.markdown, /\| alpha \|  \| pass \| 1 \|  \|/);
  assert.match(r.markdown, /@spxrogers: delta failed or gave no verdict/);
});

test("CLI reads nested result.json files and writes failed= to GITHUB_OUTPUT", () => {
  const tmp = mkdtempSync(join(tmpdir(), "scenario-report-"));
  try {
    const results = join(tmp, "results");
    for (const [dir, r] of [
      ["scenario-alpha/alpha", res("alpha", "pass", [att("PASS")])],
      ["scenario-beta/out/deep/beta", res("beta", "fail", [att("FAIL"), att("FAIL", "exit 2")])],
    ]) {
      mkdirSync(join(results, dir), { recursive: true });
      writeFileSync(join(results, dir, "result.json"), JSON.stringify(r));
    }
    const output = join(tmp, "github_output");
    writeFileSync(output, "earlier=1\n");
    const run = (args) => execFileSync(process.execPath, [SCRIPT, ...args], { env: { ...process.env, GITHUB_OUTPUT: output }, encoding: "utf8" });
    const md = run(["--results", results, "--selected", '{"all":false,"ids":["alpha","beta","gamma"]}', "--added", "[]", "--run-url", RUN]);
    assert.equal(md.split("\n")[0], "<!-- spx-ci:scenarios -->");
    assert.match(md, /\| beta \|  \| fail \| 2 \| exit 2 \|/);
    assert.match(md, /\| gamma \|  \| no-verdict \| 0 \| no result \|/);
    assert.match(md, /@spxrogers: beta, gamma failed/);
    assert.equal(readFileSync(output, "utf8"), 'earlier=1\nfailed=["beta","gamma"]\n');

    const missing = run(["--results", join(tmp, "nope"), "--selected", '{"all":false,"ids":["alpha"]}', "--added", "[]", "--run-url", RUN, "--owner", "someone"]);
    assert.match(missing, /\| alpha \|  \| no-verdict \| 0 \| no result \|/);
    assert.match(missing, /@someone: alpha failed/);
    assert.match(readFileSync(output, "utf8"), /failed=\["alpha"\]\n$/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
