#!/usr/bin/env node
// Picks the scenarios a change can affect: `node scripts/select-scenarios.mjs --base <sha> --head <sha>`
// prints {"all":…,"ids":[…]}; `--list` prints every scenario with the paths it depends on.
// A path ending in `/` matches every path under it; any other path matches exactly.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const GAUNTLET_STAGES = ["comment-adjudicator", "review-loop", "visual-check", "maintain-verification", "maintain-formal-verification", "verify"];

// A change to any of these selects every scenario.
export const SHARED = [
  "skills/configure/settings.md",
  "docs/scenarios/README.md",
  "docs/scenarios/sim/",
  "scripts/run-scenario.mjs",
  "scripts/prompts/runner.md",
  "scripts/prompts/grader.md",
];

const STAGE = "skills/<stage>/";
// `skills/configure/` is covered by SHARED, so its cross-references are not followed.
const NOT_SCANNED = ["skills/configure/"];
// A `skills/<y>/` reference with a skill-like name (lowercase, digits, single hyphens) or the `<stage>` template.
// Not inside lead-plan's copy of superpowers (`superpowers/skills/<name>/`): those folders are part of lead-plan.
const SKILL_REF = /(?<![A-Za-z0-9_.-])(?<!superpowers\/)skills\/(<stage>|[a-z][a-z0-9]*(?:-[a-z0-9]+)*)\//g;

const read = (p) => readFileSync(p, "utf8");
const isDir = (p) => existsSync(p) && statSync(p).isDirectory();

function walk(dir) {
  if (!isDir(dir)) return [];
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory() && e.name === "node_modules") continue;
    if (e.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const expandStage = (p) => (p === STAGE ? GAUNTLET_STAGES.map((s) => `skills/${s}/`) : [p]);

const matches = (pattern, path) => (pattern.endsWith("/") ? path.startsWith(pattern) : path === pattern);

function section(text, heading) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const start = lines.findIndex((l) => l.trim() === `## ${heading}`);
  if (start < 0) return [];
  const out = [];
  for (const l of lines.slice(start + 1)) {
    if (/^##\s/.test(l)) break;
    out.push(l);
  }
  return out;
}

function firstParagraph(lines) {
  const out = [];
  for (const l of lines) {
    if (l.trim() === "") { if (out.length) break; continue; }
    out.push(l.trim());
  }
  return out.join(" ");
}

// The skill folder a path names: `skills/x/` for `skills/x/` itself or any file under it.
const skillFolder = (p) => p.match(/^skills\/([^/]+)\//)?.[0] ?? null;

// The plugin's own folder: plugins/spx in the repo, or the root itself in a fixture.
const pluginDir = (root) => (isDir(join(root, "plugins", "spx")) ? join(root, "plugins", "spx") : root);
const PLUGIN_PREFIX = "plugins/spx/";

function crossRefs(root, folder) {
  root = pluginDir(root);
  const found = new Set();
  for (const f of walk(join(root, folder))) {
    // lead-plan's copy of superpowers names upstream's own paths (`skills/brainstorming/`), which are not spx skills.
    if (relative(root, f).split("\\").join("/").includes("/superpowers/")) continue;
    let text;
    try { text = read(f); } catch { continue; }
    for (const m of text.matchAll(SKILL_REF)) for (const p of expandStage(m[0])) found.add(p);
  }
  return found;
}

export function listScenarios(root) {
  const dir = join(root, "docs", "scenarios");
  if (!isDir(dir)) return [];
  const files = readdirSync(dir).filter((n) => /^S\d+\.md$/.test(n)).sort();
  const cache = new Map();
  return files.map((name) => {
    const full = join(dir, name);
    const text = read(full);
    const named = [];
    for (const line of section(text, "Skill")) {
      for (const m of line.matchAll(/\$PLUGIN\/([^\s`)]+)/g)) {
        const p = m[1].replace(/[.,;:]+$/, "");
        named.push(...expandStage(p));
      }
    }
    const paths = new Set(named);
    // One level only: scan the folders the Skill section names, never the folders the scan finds.
    const folders = new Set(named.map(skillFolder).filter(Boolean));
    for (const folder of folders) {
      if (NOT_SCANNED.includes(folder)) continue;
      if (!cache.has(folder)) cache.set(folder, crossRefs(root, folder));
      for (const p of cache.get(folder)) paths.add(p);
    }
    return {
      id: name.replace(/\.md$/, ""),
      file: relative(root, full).split("\\").join("/"),
      paths: [...paths].sort(),
      whatItChecks: firstParagraph(section(text, "What it checks")),
    };
  });
}

// Every path in `git diff --name-status` output; a rename or copy gives both its old and new path.
export function parseNameStatus(text) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const [status, ...paths] = line.split("\t");
    if (/^[RC]/.test(status)) out.push(...paths.slice(0, 2));
    else if (paths.length) out.push(paths[0]);
  }
  return out;
}

export function selectScenarios(root, changed) {
  // Scenarios name plugin files relative to the plugin ($PLUGIN/skills/...), a git diff names them from the repo root.
  changed = changed.map((c) => (c.startsWith(PLUGIN_PREFIX) ? c.slice(PLUGIN_PREFIX.length) : c));
  const scenarios = listScenarios(root);
  if (changed.some((c) => SHARED.some((s) => matches(s, c)))) {
    return { all: true, ids: scenarios.map((s) => s.id).sort() };
  }
  const ids = scenarios
    .filter((s) => changed.some((c) => c === s.file || s.paths.some((p) => matches(p, c))))
    .map((s) => s.id)
    .sort();
  return { all: false, ids };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const args = process.argv.slice(2);
  const opt = (name) => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  if (args.includes("--list")) {
    console.log(JSON.stringify(listScenarios(root), null, 2));
  } else {
    const base = opt("--base");
    const head = opt("--head");
    if (!base || !head) {
      console.error("usage: node scripts/select-scenarios.mjs --base <sha> --head <sha> | --list");
      process.exit(2);
    }
    const diff = execFileSync("git", ["diff", "--name-status", `${base}...${head}`], { cwd: root, encoding: "utf8" });
    console.log(JSON.stringify(selectScenarios(root, parseNameStatus(diff))));
  }
}
