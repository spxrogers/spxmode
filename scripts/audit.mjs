#!/usr/bin/env node
// The audit gate: fill the audit and select-extra prompts (prompts/audit.md, prompts/select-extra.md),
// parse what the agent printed, and judge it against the PR's override labels.
//   node scripts/audit.mjs prompt <template> --diff <file> --list <file> --plugin <dir> [--selected <ids json>]
//   node scripts/audit.mjs judge --output <file> --labels <comma list>
//   node scripts/audit.mjs extra --output <file> --known <ids json>
//   node scripts/audit.mjs check --output <file>
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MARKER = "<!-- spx-ci:audit -->";
const SCENARIOS_OK = "scenarios-ok";
const REVIEW_OK = "review-ok";

function jsonBlocks(text) {
  return [...String(text ?? "").matchAll(/```json[ \t]*\r?\n([\s\S]*?)```/g)].map((m) => m[1]);
}

function tryParse(s) {
  try {
    return { ok: true, value: JSON.parse(s) };
  } catch {
    return { ok: false };
  }
}

export function parseAudit(text) {
  const blocks = jsonBlocks(text);
  if (!blocks.length) return null;
  const parsed = tryParse(blocks[blocks.length - 1]);
  if (!parsed.ok) return null;
  const a = parsed.value;
  if (!a || typeof a !== "object" || Array.isArray(a)) return null;
  if (!Array.isArray(a.new_scenarios) || !Array.isArray(a.stale_scenarios)) return null;
  if (!a.review || typeof a.review !== "object") return null;
  if (!Array.isArray(a.review.blocking) || !Array.isArray(a.review.non_blocking)) return null;
  return a;
}

export function parseExtra(text, known) {
  const allowed = new Set(Array.isArray(known) ? known : []);
  for (const block of jsonBlocks(text).reverse()) {
    const parsed = tryParse(block);
    if (!parsed.ok || !Array.isArray(parsed.value)) continue;
    const ids = parsed.value.filter((id) => typeof id === "string" && allowed.has(id));
    return [...new Set(ids)].sort();
  }
  return [];
}

const oneLine = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
const where = (f) => (f && f.file ? `\`${oneLine(f.file)}${Number(f.line) > 0 ? `:${Number(f.line)}` : ""}\`: ` : "");
const list = (items, render) => (items.length ? items.map((x) => `- ${render(x ?? {})}`) : ["None."]);

export function judgeAudit(audit, labels) {
  const has = new Set((labels ?? []).map((l) => String(l).trim()).filter(Boolean));
  if (!audit) {
    const markdown = [MARKER, "## Audit", "", "**FAIL: no verdict.** The audit agent left no valid JSON verdict.", ""].join("\n");
    return { pass: false, reason: "no verdict", markdown };
  }
  const { new_scenarios: added, stale_scenarios: stale } = audit;
  const { blocking, non_blocking: nonBlocking } = audit.review;
  // A new-scenario suggestion is posted but never blocks: the owner should almost never need a label.
  // A stale scenario contradicts the skill after the diff, a defect that can be checked, so it blocks.
  const overrides = [];
  const failures = [];
  if (stale.length) {
    if (has.has(SCENARIOS_OK)) overrides.push(`\`${SCENARIOS_OK}\`: clears the scenario findings`);
    else failures.push(`scenario findings without \`${SCENARIOS_OK}\``);
  }
  if (blocking.length) {
    if (has.has(REVIEW_OK)) overrides.push(`\`${REVIEW_OK}\`: clears the blocking review findings`);
    else failures.push(`blocking review findings without \`${REVIEW_OK}\``);
  }
  const pass = failures.length === 0;
  const reason = pass ? (overrides.length ? "pass with overrides" : "pass") : failures.join("; ").replace(/`/g, "");
  const markdown = [
    MARKER,
    "## Audit",
    "",
    pass ? `**PASS**${overrides.length ? " (with overrides)" : ""}` : `**FAIL:** ${failures.join("; ")}`,
    "",
    "### New scenarios suggested (not blocking)",
    ...list(added, (f) => `**${oneLine(f.skill)}**: ${oneLine(f.behaviour)}`),
    "",
    "### Scenarios to update",
    ...list(stale, (f) => `**${oneLine(f.scenario)}**: ${oneLine(f.mismatch)}`),
    "",
    "### Blocking review findings",
    ...list(blocking, (f) => `${where(f)}${oneLine(f.finding)}`),
    "",
    "### Non-blocking review findings",
    ...list(nonBlocking, (f) => `${where(f)}${oneLine(f.finding)}`),
    "",
    "### Overrides in force",
    ...list(overrides, (o) => o),
    "",
  ].join("\n");
  return { pass, reason, markdown };
}

function fillPrompt(template, vars) {
  return template.replace(/\{\{(\w+)\}\}/g, (whole, key) => (key in vars ? String(vars[key]) : whole));
}

function flags(args) {
  const out = { _: [] };
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith("--")) out[args[i].slice(2)] = args[++i] ?? "";
    else out._.push(args[i]);
  }
  return out;
}

const readOutput = (p) => (p && existsSync(p) ? readFileSync(p, "utf8") : "");

function fail(message) {
  console.error(message);
  process.exit(2);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, ...rest] = process.argv.slice(2);
  const f = flags(rest);
  if (cmd === "prompt") {
    const template = f._[0];
    if (!template || !f.diff || !f.list || !f.plugin) fail("usage: audit.mjs prompt <template> --diff <file> --list <file> --plugin <dir> [--selected <ids json>]");
    const vars = { DIFF_FILE: resolve(f.diff), SCENARIOS_FILE: resolve(f.list), PLUGIN: resolve(f.plugin), SELECTED: f.selected ?? "[]" };
    process.stdout.write(fillPrompt(readFileSync(template, "utf8"), vars));
  } else if (cmd === "judge") {
    const labels = (f.labels ?? "").split(",").map((l) => l.trim()).filter(Boolean);
    const out = readOutput(f.output);
    const result = judgeAudit(out.trim() ? parseAudit(out) : null, labels);
    console.log(result.markdown);
    process.exit(result.pass ? 0 : 1);
  } else if (cmd === "extra") {
    const known = tryParse(f.known ?? "[]");
    console.log(JSON.stringify(parseExtra(readOutput(f.output), known.ok && Array.isArray(known.value) ? known.value : [])));
  } else if (cmd === "check") {
    process.exit(parseAudit(readOutput(f.output)) ? 0 : 1);
  } else {
    fail("usage: audit.mjs prompt|judge|extra|check ...");
  }
}
