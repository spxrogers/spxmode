#!/usr/bin/env node
// Run one scenario with retries: `node scripts/run-scenario.mjs <id> --out <dir> [--claude <path>]`.
// Each attempt is a runner call (prompts/runner.md) and, when it left a transcript, a grader call
// (prompts/grader.md). nextAction decides whether to retry; at most MAX_ATTEMPTS attempts.
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_ATTEMPTS = 3;
const MINUTE = 60 * 1000;
const DEFAULT_TIMEOUTS = { runner: 30 * MINUTE, grader: 10 * MINUTE };
const KILL_GRACE_MS = 5000;
const COMMON_FLAGS = ["--setting-sources", "project", "--strict-mcp-config", "--disable-slash-commands"];
const RUNNER_ARGS = [
  "-p", "--model", "opus", "--effort", "medium", "--permission-mode", "bypassPermissions",
  "--max-turns", "200", ...COMMON_FLAGS,
];
const graderArgs = (root) => [
  "-p", "--model", "opus", "--effort", "medium", "--tools", "Read", "--max-turns", "30",
  "--add-dir", root, ...COMMON_FLAGS,
];
const PROMPTS = fileURLToPath(new URL("./prompts/", import.meta.url));
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

export function parseVerdict(text) {
  const matches = [...String(text).matchAll(/^Verdict:\s*(PASS|FAIL)\b/gm)];
  const verdict = matches.length ? matches[matches.length - 1][1] : "NONE";
  const deviation = /^\s*\d+\.\s*FAIL\b.*runner deviation/m.test(String(text));
  return { verdict, deviation };
}

export function nextAction(attempts) {
  if (attempts.length && attempts[attempts.length - 1].verdict === "PASS") return "pass";
  if (attempts.filter((a) => a.verdict === "FAIL" || a.deviation).length >= 2) return "fail";
  if (attempts.filter((a) => a.verdict === "NONE").length >= 2) return "no-verdict";
  return "retry";
}

export function fillPrompt(template, vars) {
  return template.replace(/\{\{(\w+)\}\}/g, (whole, key) => (key in vars ? String(vars[key]) : whole));
}

// The child's environment drops CLAUDECODE and every CLAUDE_CODE_* key but one, so a nested CLI starts clean.
// CLAUDE_CODE_OAUTH_TOKEN stays: it is the credential CI's runs authenticate with.
export function childEnv(extra = {}, base = process.env) {
  const env = {};
  for (const [k, v] of Object.entries(base)) {
    if (k === "CLAUDE_CODE_OAUTH_TOKEN") {
      env[k] = v;
      continue;
    }
    if (k.startsWith("CLAUDE_CODE_") || k === "CLAUDECODE") continue;
    env[k] = v;
  }
  return { ...env, ...extra };
}

// Spawns and never rejects. A run past `timeout` ms has its process group killed and comes back timedOut.
function run(cmd, args, { input, cwd, env, timeout }) {
  return new Promise((done) => {
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    let spawnError = null;
    let child;
    try {
      child = spawn(cmd, args, { cwd, env, stdio: ["pipe", "pipe", "pipe"], detached: true });
    } catch (err) {
      done({ code: 127, signal: null, timedOut, stdout, stderr: String(err) });
      return;
    }
    const kill = (signal) => {
      try { process.kill(-child.pid, signal); } catch { try { child.kill(signal); } catch { /* gone */ } }
    };
    let graceTimer;
    const timer = setTimeout(() => {
      timedOut = true;
      kill("SIGTERM");
      graceTimer = setTimeout(() => kill("SIGKILL"), KILL_GRACE_MS);
    }, timeout);
    child.stdout.on("data", (d) => { stdout += d; });
    child.stderr.on("data", (d) => { stderr += d; });
    child.stdin.on("error", () => { /* the child may exit before reading its stdin */ });
    child.on("error", (err) => { spawnError = err; });
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      clearTimeout(graceTimer);
      if (spawnError) stderr += `\n${spawnError}`;
      done({ code: spawnError ? 127 : code, signal, timedOut, stdout, stderr });
    });
    child.stdin.end(input);
  });
}

const exitCause = (r) => (r.code !== 0 ? `exit ${r.code ?? r.signal}` : null);

async function attempt({ n, id, root, out, claude, timeouts }) {
  const dir = join(out, id, `attempt-${n}`);
  mkdirSync(dir, { recursive: true });
  const transcript = join(dir, "transcript.md");
  const vars = {
    SCENARIO: join(root, "docs", "scenarios", `${id}.md`),
    REPO: root,
    PLUGIN: existsSync(join(root, "plugins", "spx")) ? join(root, "plugins", "spx") : root,
    OUT: dir,
    TRANSCRIPT: transcript,
  };
  const env = childEnv({ SPX_OUT: dir });
  const causes = [];
  const result = { verdict: "NONE", deviation: false, cause: "", dir: relative(out, dir) };

  const runner = await run(claude, RUNNER_ARGS, {
    input: fillPrompt(readFileSync(join(PROMPTS, "runner.md"), "utf8"), vars),
    cwd: dir, env, timeout: timeouts.runner,
  });
  writeFileSync(join(dir, "runner.txt"), runner.stdout);
  writeFileSync(join(dir, "runner.stderr.txt"), runner.stderr);
  if (runner.timedOut) causes.push("timeout");
  else if (exitCause(runner)) causes.push(exitCause(runner));

  if (!existsSync(transcript)) {
    causes.push("no transcript");
  } else {
    const grader = await run(claude, graderArgs(root), {
      input: fillPrompt(readFileSync(join(PROMPTS, "grader.md"), "utf8"), vars),
      cwd: dir, env, timeout: timeouts.grader,
    });
    writeFileSync(join(dir, "grader.txt"), grader.stdout);
    if (grader.stderr) writeFileSync(join(dir, "grader.stderr.txt"), grader.stderr);
    if (grader.timedOut) causes.push("timeout");
    else if (exitCause(grader)) causes.push(exitCause(grader));
    Object.assign(result, parseVerdict(grader.stdout));
    if (result.verdict === "NONE") causes.push("no verdict line");
  }

  const order = (c) => ["timeout", "exit", "no transcript", "no verdict line"].findIndex((p) => c.startsWith(p));
  result.cause = causes.sort((a, b) => order(a) - order(b))[0] ?? "";
  return result;
}

export async function runScenario({ id, root, out, claude = "claude", timeouts = {} }) {
  const result = { id, outcome: "no-verdict", attempts: [] };
  try {
    if (!ID_PATTERN.test(String(id))) {
      result.error = `invalid scenario id ${JSON.stringify(id)}`;
      return result;
    }
    root = resolve(root);
    out = resolve(out);
    const limits = { ...DEFAULT_TIMEOUTS, ...timeouts };
    rmSync(join(out, id), { recursive: true, force: true });
    mkdirSync(join(out, id), { recursive: true });
    let action = "retry";
    for (let n = 1; n <= MAX_ATTEMPTS && action === "retry"; n++) {
      result.attempts.push(await attempt({ n, id, root, out, claude, timeouts: limits }));
      action = nextAction(result.attempts);
    }
    // Three attempts always settle the table; "retry" here would mean the rules changed.
    result.outcome = action === "retry" ? "fail" : action;
    writeFileSync(join(out, id, "result.json"), JSON.stringify(result, null, 2) + "\n");
  } catch (err) {
    result.error = String(err?.stack ?? err);
  }
  return result;
}

function parseArgs(argv) {
  const opts = {};
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--out" || argv[i] === "--claude") opts[argv[i].slice(2)] = argv[++i];
    else rest.push(argv[i]);
  }
  return { id: rest[0], extra: rest.slice(1), ...opts };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { id, extra, out, claude } = parseArgs(process.argv.slice(2));
  if (!id || !out || extra.length) {
    console.error("usage: node scripts/run-scenario.mjs <id> --out <dir> [--claude <path>]");
    process.exit(2);
  }
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const result = await runScenario({ id, root, out, ...(claude ? { claude } : {}) });
  for (const a of result.attempts) console.log(`${a.dir}: ${a.verdict}${a.deviation ? " (runner deviation)" : ""}${a.cause ? ` [${a.cause}]` : ""}`);
  if (result.error) console.error(result.error);
  console.log(`${id}: ${result.outcome}`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    const last = result.attempts[result.attempts.length - 1];
    const graderFile = last ? join(resolve(out), last.dir, "grader.txt") : null;
    const grader = graderFile && existsSync(graderFile) ? readFileSync(graderFile, "utf8") : "";
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### ${id}: ${result.outcome}\n\n${grader}${grader.endsWith("\n") || !grader ? "" : "\n"}\n`);
  }
  process.exit(result.outcome === "pass" ? 0 : 1);
}
