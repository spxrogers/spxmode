import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { judgeAudit, parseAudit, parseExtra } from "./audit.mjs";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const SCRIPT = here("./audit.mjs");
const SPEC = here("../docs/superpowers/specs/2026-12-07-ci-scenarios-design.md");
const AUDIT_PROMPT = here("./prompts/audit.md");
const EXTRA_PROMPT = here("./prompts/select-extra.md");

const fence = (body) => "```json\n" + body + "\n```";
const empty = () => ({ new_scenarios: [], stale_scenarios: [], review: { blocking: [], non_blocking: [] } });
const withFindings = (patch) => {
  const a = empty();
  if (patch.added) a.new_scenarios = [{ skill: "verify", behaviour: "reads the index first" }];
  if (patch.stale) a.stale_scenarios = [{ scenario: "S01", mismatch: "pass criterion names an old step" }];
  if (patch.blocking) a.review.blocking = [{ file: "skills/verify/SKILL.md", line: 3, finding: "broken path" }];
  if (patch.nonBlocking) a.review.non_blocking = [{ file: "README.md", line: 0, finding: "a list" }];
  return a;
};

const tmp = () => mkdtempSync(join(tmpdir(), "audit-test-"));
const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });

// AC11
test("parseAudit returns null for bad input", () => {
  assert.equal(parseAudit("no json here"), null);
  assert.equal(parseAudit(""), null);
  assert.equal(parseAudit(fence("{not json")), null);
  for (const drop of ["new_scenarios", "stale_scenarios"]) {
    const a = empty();
    delete a[drop];
    assert.equal(parseAudit(fence(JSON.stringify(a))), null, drop);
  }
  for (const drop of ["blocking", "non_blocking"]) {
    const a = empty();
    delete a.review[drop];
    assert.equal(parseAudit(fence(JSON.stringify(a))), null, drop);
  }
  const notArray = empty();
  notArray.review.blocking = "none";
  assert.equal(parseAudit(fence(JSON.stringify(notArray))), null);
  assert.equal(parseAudit(fence("[]")), null);
});

test("parseAudit takes the last json block", () => {
  const first = withFindings({ blocking: true });
  const text = `${fence(JSON.stringify(first))}\nthen\n${fence(JSON.stringify(empty()))}`;
  assert.deepEqual(parseAudit(text), empty());
  assert.equal(parseAudit(`${fence(JSON.stringify(empty()))}\n${fence("{broken")}`), null);
});

test("judgeAudit null fails as no verdict", () => {
  const r = judgeAudit(null, ["scenarios-ok", "review-ok"]);
  assert.equal(r.pass, false);
  assert.equal(r.reason, "no verdict");
  assert.equal(r.markdown.split("\n")[0], "<!-- spx-ci:audit -->");
  assert.match(r.markdown, /no verdict/);
});

// AC12
test("judgeAudit: no findings pass", () => {
  const r = judgeAudit(empty(), []);
  assert.equal(r.pass, true);
  assert.equal(r.markdown.split("\n")[0], "<!-- spx-ci:audit -->");
  for (const h of ["New scenarios suggested (not blocking)", "Scenarios to update", "Blocking review findings", "Non-blocking review findings", "Overrides in force"]) {
    assert.ok(r.markdown.includes(h), h);
  }
});

test("judgeAudit: a stale scenario finding fails without scenarios-ok and passes with it", () => {
  const a = withFindings({ stale: true });
  assert.equal(judgeAudit(a, []).pass, false);
  assert.equal(judgeAudit(a, ["review-ok"]).pass, false);
  const ok = judgeAudit(a, ["scenarios-ok"]);
  assert.equal(ok.pass, true);
  const overrides = ok.markdown.split("### Overrides in force")[1];
  assert.match(overrides, /scenarios-ok/);
});

test("judgeAudit: a new-scenario suggestion alone passes with no label, and is listed", () => {
  const a = withFindings({ added: true });
  const r = judgeAudit(a, []);
  assert.equal(r.pass, true);
  assert.match(r.markdown, /\*\*PASS\*\*/);
  const suggested = r.markdown.split("### New scenarios suggested (not blocking)")[1].split("###")[0];
  assert.match(suggested, /reads the index first/);
  assert.match(r.markdown.split("### Overrides in force")[1], /None\./);
});

test("judgeAudit: a blocking finding fails without review-ok and passes with it", () => {
  const a = withFindings({ blocking: true });
  assert.equal(judgeAudit(a, []).pass, false);
  assert.equal(judgeAudit(a, ["scenarios-ok"]).pass, false, "scenarios-ok must not clear a blocking finding");
  const ok = judgeAudit(a, ["review-ok"]);
  assert.equal(ok.pass, true);
  assert.match(ok.markdown.split("### Overrides in force")[1], /review-ok/);
  assert.match(ok.markdown, /skills\/verify\/SKILL\.md:3/);
});

test("judgeAudit: stale scenario and blocking findings need both labels", () => {
  const a = withFindings({ stale: true, blocking: true });
  assert.equal(judgeAudit(a, ["scenarios-ok"]).pass, false);
  assert.equal(judgeAudit(a, ["review-ok"]).pass, false);
  assert.equal(judgeAudit(a, ["scenarios-ok", "review-ok"]).pass, true);
});

test("judgeAudit: non-blocking findings alone pass, and are listed", () => {
  const r = judgeAudit(withFindings({ nonBlocking: true }), []);
  assert.equal(r.pass, true);
  assert.match(r.markdown.split("### Non-blocking review findings")[1], /a list/);
  assert.match(r.markdown.split("### Overrides in force")[1], /None\./);
});

// AC13
function reviewLists(spec) {
  const lines = spec.replace(/\r\n/g, "\n").split("\n");
  const start = lines.findIndex((l) => l.trim() === "### The audit and the light review");
  assert.ok(start >= 0, "spec section not found");
  const end = lines.findIndex((l, i) => i > start && l.startsWith("### "));
  const section = lines.slice(start, end);
  const point3 = section.findIndex((l) => /^3\.\s/.test(l.trim()));
  assert.ok(point3 >= 0, "point 3 not found");
  const strip = (l) => l.trim().replace(/^[-*]\s+/, "");
  const blockingAt = section.findIndex((l, i) => i > point3 && strip(l) === "**Blocking:**");
  const neverAt = section.findIndex((l, i) => i > point3 && strip(l).startsWith("**Never blocking:**"));
  assert.ok(blockingAt > 0 && neverAt > blockingAt, "Blocking / Never blocking lines not found");
  const blocking = section.slice(blockingAt + 1, neverAt).map(strip).filter(Boolean);
  const never = [strip(section[neverAt])];
  const doubtLine = section.slice(point3).find((l) => l.includes("When in doubt"));
  assert.ok(doubtLine, "When in doubt line not found");
  const doubt = [strip(doubtLine).match(/When in doubt[^.]*\./)[0]];
  return { blocking, never, doubt };
}

test("audit.md contains the review lists verbatim", () => {
  const { blocking, never, doubt } = reviewLists(readFileSync(SPEC, "utf8"));
  assert.equal(blocking.length, 5);
  assert.ok(never.length > 0 && never[0].length > "**Never blocking:**".length);
  assert.ok(doubt.length > 0);
  const prompt = new Set(readFileSync(AUDIT_PROMPT, "utf8").split("\n").map((l) => l.trim().replace(/^[-*]\s+/, "")));
  for (const line of [...blocking, ...never, ...doubt]) assert.ok(prompt.has(line), `audit.md lacks: ${line}`);
});

// AC13b
test("parseExtra drops unknown ids", () => {
  assert.deepEqual(parseExtra(fence('["S03", "S99", "S01", "S03"]'), ["S01", "S02", "S03"]), ["S01", "S03"]);
});

test("parseExtra gives [] for invalid input and takes the last array", () => {
  const known = ["S01", "S02"];
  assert.deepEqual(parseExtra("nothing", known), []);
  assert.deepEqual(parseExtra(fence("[S01"), known), []);
  assert.deepEqual(parseExtra(fence('{"ids":["S01"]}'), known), []);
  assert.deepEqual(parseExtra(`${fence('["S01"]')}\n${fence('["S02"]')}`, known), ["S02"]);
  assert.deepEqual(parseExtra(`${fence('["S01"]')}\n${fence('{"x":1}')}`, known), ["S01"]);
});

test("prompt fills every placeholder", () => {
  const dir = tmp();
  const diff = join(dir, "pr.diff");
  const listFile = join(dir, "list.json");
  writeFileSync(diff, "");
  writeFileSync(listFile, "[]");
  for (const template of [AUDIT_PROMPT, EXTRA_PROMPT]) {
    const r = run("prompt", template, "--diff", diff, "--list", listFile, "--plugin", dir, "--selected", '["S01"]');
    assert.equal(r.status, 0, r.stderr);
    assert.ok(!r.stdout.includes("{{"), `${template} left a placeholder`);
    assert.ok(r.stdout.includes(diff) && r.stdout.includes(listFile));
  }
  const extra = run("prompt", EXTRA_PROMPT, "--diff", diff, "--list", listFile, "--plugin", dir, "--selected", '["S01"]');
  assert.ok(extra.stdout.includes('["S01"]'));
  assert.ok(run("prompt", AUDIT_PROMPT, "--diff", diff, "--list", listFile, "--plugin", dir).stdout.includes(dir));
});

test("CLI judge: exit codes and a missing output file", () => {
  const dir = tmp();
  const clean = join(dir, "clean.txt");
  const blocked = join(dir, "blocked.txt");
  const blank = join(dir, "blank.txt");
  writeFileSync(clean, `All good.\n${fence(JSON.stringify(empty()))}\n`);
  writeFileSync(blocked, fence(JSON.stringify(withFindings({ blocking: true }))));
  writeFileSync(blank, "");
  const ok = run("judge", "--output", clean, "--labels", "");
  assert.equal(ok.status, 0);
  assert.equal(ok.stdout.split("\n")[0], "<!-- spx-ci:audit -->");
  assert.equal(run("judge", "--output", blocked, "--labels", "").status, 1);
  assert.equal(run("judge", "--output", blocked, "--labels", "scenarios-ok").status, 1);
  assert.equal(run("judge", "--output", blocked, "--labels", "scenarios-ok, review-ok").status, 0);
  for (const out of [join(dir, "missing.txt"), blank]) {
    const r = run("judge", "--output", out, "--labels", "scenarios-ok,review-ok");
    assert.equal(r.status, 1);
    assert.match(r.stdout, /no verdict/);
  }
});

test("CLI extra", () => {
  const dir = tmp();
  const out = join(dir, "extra.txt");
  writeFileSync(out, `Pick these.\n${fence('["S02", "S77"]')}\n`);
  const r = run("extra", "--output", out, "--known", '["S01","S02"]');
  assert.equal(r.status, 0);
  assert.deepEqual(JSON.parse(r.stdout), ["S02"]);
  const missing = run("extra", "--output", join(dir, "missing.txt"), "--known", '["S01"]');
  assert.equal(missing.status, 0);
  assert.deepEqual(JSON.parse(missing.stdout), []);
});

test("CLI check", () => {
  const dir = tmp();
  const good = join(dir, "good.txt");
  const bad = join(dir, "bad.txt");
  writeFileSync(good, fence(JSON.stringify(empty())));
  writeFileSync(bad, fence("{oops"));
  assert.equal(run("check", "--output", good).status, 0);
  assert.equal(run("check", "--output", bad).status, 1);
  assert.equal(run("check", "--output", join(dir, "missing.txt")).status, 1);
});
