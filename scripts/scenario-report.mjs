#!/usr/bin/env node
// The scenarios PR comment, built from the result.json files scripts/run-scenario.mjs writes:
//   node scripts/scenario-report.mjs --results <dir> --selected <json> --added <json> --run-url <url> [--owner spxrogers]
// Prints the markdown, and appends `failed=<json array>` to $GITHUB_OUTPUT when that is set.
import { appendFileSync, existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const MARKER = "<!-- spx-ci:scenarios -->";
const FAILING = ["fail", "no-verdict"];

const cell = (s) => String(s ?? "").replace(/\r?\n/g, " ").replace(/\|/g, "\\|");

export function renderReport({ selected, added, results, runUrl, owner }) {
  const addedSet = new Set(added ?? []);
  const ids = [...new Set([...(selected?.ids ?? []), ...addedSet])].sort();
  const byId = new Map((results ?? []).map((r) => [r.id, r]));
  const lines = [MARKER, ""];
  const failed = [];
  if (ids.length === 0) {
    lines.push("No scenario touches this change.");
    return { markdown: lines.join("\n") + "\n", failed };
  }
  lines.push("| scenario | added | outcome | attempts | last cause |", "| --- | --- | --- | --- | --- |");
  for (const id of ids) {
    const r = byId.get(id);
    const attempts = Array.isArray(r?.attempts) ? r.attempts : [];
    const outcome = r ? r.outcome : "no-verdict";
    const cause = r ? attempts[attempts.length - 1]?.cause ?? "" : "no result";
    if (FAILING.includes(outcome)) failed.push(id);
    lines.push(`| ${cell(id)} | ${addedSet.has(id) ? "added" : ""} | ${cell(outcome)} | ${attempts.length} | ${cell(cause)} |`);
  }
  if (failed.length) {
    lines.push("", `@${owner}: ${failed.join(", ")} failed or gave no verdict. No label clears this; see the run: ${runUrl}`);
  }
  return { markdown: lines.join("\n") + "\n", failed };
}

// Results come from downloaded artifacts in nested folders, so the search is recursive.
export function readResults(dir) {
  if (!dir || !existsSync(dir)) return [];
  const found = [];
  for (const e of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (e.isFile() && e.name === "result.json") found.push(join(e.parentPath ?? e.path, e.name));
  }
  return found.sort().map((f) => JSON.parse(readFileSync(f, "utf8")));
}

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) throw new Error(`unexpected argument ${JSON.stringify(argv[i])}`);
    opts[argv[i].slice(2)] = argv[++i];
  }
  return opts;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const usage = "usage: node scripts/scenario-report.mjs --results <dir> --selected <json> --added <json> --run-url <url> [--owner spxrogers]";
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`${err.message}\n${usage}`);
    process.exit(2);
  }
  if (opts.selected === undefined || opts.added === undefined || opts["run-url"] === undefined) {
    console.error(usage);
    process.exit(2);
  }
  const { markdown, failed } = renderReport({
    selected: JSON.parse(opts.selected),
    added: JSON.parse(opts.added),
    results: readResults(opts.results),
    runUrl: opts["run-url"],
    owner: opts.owner ?? "spxrogers",
  });
  process.stdout.write(markdown);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `failed=${JSON.stringify(failed)}\n`);
}
