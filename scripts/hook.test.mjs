import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { GUARDED, OWNER_ONLY, SKILLS } from "./check.mjs";

const root = fileURLToPath(new URL("../plugins/spx/", import.meta.url));
const guide = readFileSync(`${root}hooks/using-spxmode.md`, "utf8");
const run = (env) => JSON.parse(execFileSync("/bin/bash", [`${root}hooks/session-start`], { env, encoding: "utf8" }));

// PATH must be set to a directory with no tools: unset, bash falls back to its built-in default PATH.
const NO_TOOLS = "/nonexistent";

test("session-start: with no tools on PATH, it prints the guide and the plugin root as Claude Code's SessionStart context", () => {
  const out = run({ PATH: NO_TOOLS, CLAUDE_PLUGIN_ROOT: '/opt/a "quoted"\\dir' });
  assert.equal(out.hookSpecificOutput.hookEventName, "SessionStart");
  const ctx = out.hookSpecificOutput.additionalContext;
  assert.ok(ctx.includes(guide.trimEnd()), "the guide, byte for byte");
  assert.ok(ctx.includes('The spx root is /opt/a "quoted"\\dir;'));
});

test("session-start: a plugin root holding control characters still gives valid JSON, and round-trips", () => {
  const rootPath = "/opt/a\x1bb\x01c\fd\be\x1ff";
  const ctx = run({ PATH: NO_TOOLS, CLAUDE_PLUGIN_ROOT: rootPath }).hookSpecificOutput.additionalContext;
  assert.ok(ctx.includes(`The spx root is ${rootPath};`));
});

// The guide is injected at every session start, /clear and compaction, so its size is a standing cost.
test("using-spxmode: stays within its size budget", () => {
  const BUDGET = 4500;
  assert.ok(Buffer.byteLength(guide) <= BUDGET, `the guide is ${Buffer.byteLength(guide)} bytes; the budget is ${BUDGET}. Cut before you add: a skill's own description already carries its trigger.`);
});

test("using-spxmode: holds no control characters other than newlines", () => {
  assert.doesNotMatch(guide, /[\x00-\x09\x0b-\x1f]/);
});

test("hooks.json runs session-start on startup, clear and compact", () => {
  const h = JSON.parse(readFileSync(`${root}hooks/hooks.json`, "utf8")).hooks.SessionStart[0];
  assert.equal(h.matcher, "startup|clear|compact");
  assert.equal(h.hooks[0].command, 'bash "${CLAUDE_PLUGIN_ROOT}/hooks/session-start"');
});

test("using-spxmode: names every skill, and sorts each into the kind check.mjs gives it", () => {
  for (const n of SKILLS) assert.ok(guide.includes(`\`${n}\``) || guide.includes(`spx:${n}`), `the guide never names ${n}`);
  const kind = (label) => guide.match(new RegExp(`^- \\*\\*${label}:\\*\\* (.*)$`, "m"))[1];
  const names = (line) => [...new Set([...line.matchAll(/`([a-z-]+)`/g)].map((m) => m[1]))].sort();
  assert.deepEqual(names(kind("Owner-only")), [...OWNER_ONLY].sort());
  assert.deepEqual(names(kind("Guarded")), [...GUARDED].sort());
  // The split between Free and On request is the guide's own: On request skills write assets or install tools.
  const free = ["blast-radius", "how", "verify", "why"];
  const onRequest = ["create-formal-verification", "create-verification", "maintain-formal-verification", "maintain-verification", "statechart"];
  assert.deepEqual(names(kind("Free")), free);
  assert.deepEqual(names(kind("On request")), onRequest);
  assert.deepEqual([...free, ...onRequest].sort(), SKILLS.filter((n) => !OWNER_ONLY.includes(n) && !GUARDED.includes(n)).sort());
  assert.deepEqual(names(kind("Light")), ["lead-plan"]);
});

test("using-spxmode: the debugging guide it points to exists", () => {
  const path = guide.match(/`(skills\/lead-plan\/superpowers\/[^`]+)`/)[1];
  assert.ok(readFileSync(`${root}${path}`, "utf8").length > 0);
});
