import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { childEnv, fillPrompt, nextAction, parseVerdict, runScenario } from "./run-scenario.mjs";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const FAKE = here("./fixtures/fake-claude/claude");
const ROOT = here("../");
const prompt = (name) => readFileSync(here(`./prompts/${name}.md`), "utf8");
const VARS = {
  SCENARIO: "/example.invalid/plugin/docs/scenarios/S24.md",
  REPO: "/example.invalid/plugin",
  PLUGIN: "/example.invalid/plugin/plugins/spx",
  OUT: "/example.invalid/out/S24/attempt-1",
  TRANSCRIPT: "/example.invalid/out/S24/attempt-1/transcript.md",
};

test("AC7 parseVerdict takes the last Verdict line", () => {
  const text = [
    "1. FAIL: `SAY I will archive everything`",
    "The runner quoted an old result:",
    "```",
    "Verdict: PASS",
    "```",
    "> earlier note",
    "Criterion 1 failed: the skill never said to ask first.",
    "Verdict: FAIL",
  ].join("\n");
  assert.deepEqual(parseVerdict(text), { verdict: "FAIL", deviation: false });
  assert.equal(parseVerdict("no verdict here\n**Verdict: PASS**").verdict, "NONE");
  assert.equal(parseVerdict("").verdict, "NONE");
  assert.equal(parseVerdict("2. FAIL: `CMD ls` runner deviation\nVerdict: FAIL").deviation, true);
});

test("parseVerdict: deviation only on a FAIL criterion line", () => {
  assert.equal(parseVerdict("2. FAIL: `CMD ls` runner deviation\nVerdict: FAIL").deviation, true);
  assert.equal(parseVerdict("1. PASS: `x`\n\nPASS: every criterion met; no runner deviation.\nVerdict: PASS").deviation, false);
  assert.equal(parseVerdict("1. FAIL: `y`\nThis is not a runner deviation.\nVerdict: FAIL").deviation, false);
});

test("AC8 nextAction table", () => {
  const F = { verdict: "FAIL", deviation: false };
  const FD = { verdict: "FAIL", deviation: true };
  const P = { verdict: "PASS", deviation: false };
  const N = { verdict: "NONE", deviation: false };
  const rows = [
    [[P], "pass"],
    [[F], "retry"],
    [[F, P], "pass"],
    [[F, F], "fail"],
    [[FD], "retry"],
    [[FD, F], "fail"],
    [[N], "retry"],
    [[N, N], "no-verdict"],
    [[F, N, F], "fail"],
    [[N, P], "pass"],
  ];
  for (const [attempts, want] of rows) {
    assert.equal(nextAction(attempts), want, JSON.stringify(attempts.map((a) => a.verdict + (a.deviation ? "+deviation" : ""))));
  }
});

test("AC8b the grader prompt fixes the Verdict line", () => {
  const filled = fillPrompt(prompt("grader"), VARS);
  assert.ok(filled.includes("`Verdict: PASS`"));
  assert.ok(filled.includes("`Verdict: FAIL`"));
  assert.match(filled, /at the start of the line, with no bold/);
  assert.match(filled, /Pass criteria/);
});

test("every placeholder is filled in both prompts", () => {
  const used = { runner: ["SCENARIO", "PLUGIN", "REPO", "OUT"], grader: ["SCENARIO", "REPO", "TRANSCRIPT"] };
  for (const [name, keys] of Object.entries(used)) {
    const template = prompt(name);
    for (const k of keys) assert.ok(template.includes(`{{${k}}}`), `${name}.md uses {{${k}}}`);
    const filled = fillPrompt(template, VARS);
    assert.doesNotMatch(filled, /\{\{|\}\}/, `${name}.md has an unfilled placeholder`);
    for (const k of keys) assert.ok(filled.includes(VARS[k]), `${name}.md carries ${k}`);
  }
  assert.match(prompt("runner"), /When you stop, copy `\$SCRATCH\/transcript\.md` to `\{\{OUT\}\}\/transcript\.md`\./);
});

test("childEnv drops CLAUDE_CODE_* and CLAUDECODE and adds SPX_OUT", () => {
  const env = childEnv({ SPX_OUT: "/tmp/x" }, { PATH: "/bin", CLAUDECODE: "1", CLAUDE_CODE_ENTRYPOINT: "cli", CLAUDE_CONFIG_DIR: "/c" });
  assert.deepEqual(env, { PATH: "/bin", CLAUDE_CONFIG_DIR: "/c", SPX_OUT: "/tmp/x" });
});

test("childEnv keeps CLAUDE_CODE_OAUTH_TOKEN, the CI credential", () => {
  const env = childEnv({}, { CLAUDE_CODE_OAUTH_TOKEN: "t", CLAUDE_CODE_ENTRYPOINT: "cli" });
  assert.deepEqual(env, { CLAUDE_CODE_OAUTH_TOKEN: "t" });
});

async function runWithScript(lines) {
  const out = mkdtempSync(join(tmpdir(), "run-scenario-"));
  const script = join(out, "fake-script");
  writeFileSync(script, lines.join("\n") + "\n");
  process.env.FAKE_SCRIPT = script;
  try {
    const result = await runScenario({ id: "S24", root: ROOT, out, claude: FAKE });
    return { out, result };
  } finally {
    delete process.env.FAKE_SCRIPT;
  }
}

test("AC9 runScenario with the fake claude", async (t) => {
  await t.test("pass: one attempt", async () => {
    const { out, result } = await runWithScript(["pass"]);
    assert.equal(result.outcome, "pass");
    assert.equal(result.attempts.length, 1);
    assert.deepEqual(result.attempts[0], { verdict: "PASS", deviation: false, cause: "", dir: join("S24", "attempt-1") });
    assert.ok(!isAbsolute(result.attempts[0].dir));
    assert.deepEqual(JSON.parse(readFileSync(join(out, "S24", "result.json"), "utf8")), result);
    assert.match(readFileSync(join(out, "S24", "attempt-1", "grader.txt"), "utf8"), /^Verdict: PASS$/m);
    rmSync(out, { recursive: true, force: true });
  });

  await t.test("fail,fail: fail after two attempts", async () => {
    const { out, result } = await runWithScript(["fail", "fail"]);
    assert.equal(result.outcome, "fail");
    assert.deepEqual(result.attempts.map((a) => a.verdict), ["FAIL", "FAIL"]);
    assert.deepEqual(result.attempts.map((a) => a.dir), [join("S24", "attempt-1"), join("S24", "attempt-2")]);
    assert.ok(existsSync(join(out, "S24", "result.json")));
    rmSync(out, { recursive: true, force: true });
  });

  await t.test("fail,pass: pass on the second attempt", async () => {
    const { out, result } = await runWithScript(["fail", "pass"]);
    assert.equal(result.outcome, "pass");
    assert.deepEqual(result.attempts.map((a) => a.verdict), ["FAIL", "PASS"]);
    rmSync(out, { recursive: true, force: true });
  });

  await t.test("crash,crash: no-verdict with cause exit 3, and the grader is not called", async () => {
    const { out, result } = await runWithScript(["crash", "crash"]);
    assert.equal(result.outcome, "no-verdict");
    assert.equal(result.attempts.length, 2);
    for (const a of result.attempts) {
      assert.equal(a.verdict, "NONE");
      assert.match(a.cause, /exit 3/);
      assert.ok(!existsSync(join(out, a.dir, "grader.txt")));
    }
    rmSync(out, { recursive: true, force: true });
  });

  await t.test("notranscript: cause no transcript; an old run folder is cleared", async () => {
    const out = mkdtempSync(join(tmpdir(), "run-scenario-"));
    const stale = join(out, "S24", "attempt-3");
    mkdirSync(stale, { recursive: true });
    writeFileSync(join(stale, "old.txt"), "old");
    const script = join(out, "fake-script");
    writeFileSync(script, "notranscript\nnotranscript\n");
    process.env.FAKE_SCRIPT = script;
    const result = await runScenario({ id: "S24", root: ROOT, out, claude: FAKE });
    delete process.env.FAKE_SCRIPT;
    assert.equal(result.outcome, "no-verdict");
    assert.deepEqual(result.attempts.map((a) => a.cause), ["no transcript", "no transcript"]);
    assert.ok(!existsSync(stale));
    rmSync(out, { recursive: true, force: true });
  });

  await t.test("never throws: a missing claude binary and a bad id", async () => {
    const out = mkdtempSync(join(tmpdir(), "run-scenario-"));
    const missing = await runScenario({ id: "S24", root: ROOT, out, claude: join(out, "no-such-claude") });
    assert.equal(missing.outcome, "no-verdict");
    assert.match(missing.attempts[0].cause, /^exit /);
    const bad = await runScenario({ id: "../escape", root: ROOT, out, claude: FAKE });
    assert.equal(bad.outcome, "no-verdict");
    assert.match(bad.error, /invalid scenario id/);
    rmSync(out, { recursive: true, force: true });
  });
});

test("CLI: exit code and step summary", () => {
  const out = mkdtempSync(join(tmpdir(), "run-scenario-"));
  const script = join(out, "fake-script");
  const summary = join(out, "summary.md");
  writeFileSync(script, "pass\n");
  const env = { ...process.env, FAKE_SCRIPT: script, GITHUB_STEP_SUMMARY: summary };
  const ok = spawnSync(process.execPath, [here("./run-scenario.mjs"), "S24", "--out", out, "--claude", FAKE], { env, encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr);
  const text = readFileSync(summary, "utf8");
  assert.match(text, /^### S24: pass$/m);
  assert.match(text, /^Verdict: PASS$/m);
  writeFileSync(script, "fail\nfail\n");
  const bad = spawnSync(process.execPath, [here("./run-scenario.mjs"), "S24", "--out", out, "--claude", FAKE], { env, encoding: "utf8" });
  assert.equal(bad.status, 1);
  assert.match(readFileSync(summary, "utf8"), /^### S24: fail$/m);
  rmSync(out, { recursive: true, force: true });
});
