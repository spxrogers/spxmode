#!/usr/bin/env node
// Every GitHub call the CI workflows make, so the logic is tested rather than left in YAML shell.
//   node scripts/ci-github.mjs comment --repo <r> --pr <n> --marker <m> --body-file <f> [--recreate]
//   node scripts/ci-github.mjs flag --repo <r> --pr <n> --sha <s> --run-url <u> --id <id> --details-file <f>
// Each function takes `gh(args) -> { status, json }` last; the default runs `gh api -i ...args`.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PER_PAGE = 100;
export const FAILURE_LABEL = "scenario-failure";

// Parses what `gh api -i` prints: a status line, headers, a blank line, then the body.
export function parseInclude(stdout) {
  const text = stdout.replace(/\r\n/g, "\n");
  const m = text.match(/^HTTP\/\S+ (\d{3})/);
  if (!m) throw new Error(`gh api printed no HTTP status line: ${JSON.stringify(text.slice(0, 200))}`);
  const blank = text.indexOf("\n\n");
  const body = blank === -1 ? "" : text.slice(blank + 2).trim();
  return { status: Number(m[1]), json: body ? JSON.parse(body) : null };
}

// gh exits non-zero on a status >= 400; that is not an error here, the status is returned.
export function defaultGh(args) {
  if (!process.env.GH_TOKEN) return Promise.reject(new Error("GH_TOKEN must be set to call gh api"));
  return new Promise((resolvePromise, reject) => {
    const child = spawn("gh", ["api", "-i", ...args], { env: process.env, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (d) => { stdout += d; });
    child.stderr.setEncoding("utf8").on("data", (d) => { stderr += d; });
    child.on("error", reject);
    child.on("close", (code) => {
      try {
        resolvePromise(parseInclude(stdout));
      } catch (err) {
        reject(new Error(`gh api ${args.join(" ")} exited ${code}: ${err.message}${stderr ? `\n${stderr.trim()}` : ""}`));
      }
    });
  });
}

const ok = (status) => status >= 200 && status < 300;

function fail(what, res) {
  const msg = res.json && typeof res.json === "object" && res.json.message ? `: ${res.json.message}` : "";
  return new Error(`GitHub ${what} failed with HTTP ${res.status}${msg}`);
}

async function call(what, args, gh) {
  const res = await gh(args);
  if (!ok(res.status)) throw fail(what, res);
  return res.json;
}

// Follows pages of `per_page=100` until one comes back with fewer than 100 items.
async function* pages(path, gh) {
  const sep = path.includes("?") ? "&" : "?";
  for (let page = 1; ; page++) {
    const items = await call(`GET ${path}`, [`${path}${sep}per_page=${PER_PAGE}&page=${page}`], gh);
    if (!Array.isArray(items)) throw new Error(`GitHub GET ${path} page ${page} returned no list`);
    yield* items;
    if (items.length < PER_PAGE) return;
  }
}

export async function upsertComment({ repo, pr, marker, body, recreate = false }, gh = defaultGh) {
  let found = null;
  for await (const c of pages(`repos/${repo}/issues/${pr}/comments`, gh)) {
    if (typeof c.body === "string" && c.body.includes(marker)) { found = c; break; }
  }
  if (found && !recreate) {
    await call("PATCH comment", ["-X", "PATCH", `repos/${repo}/issues/comments/${found.id}`, "-f", `body=${body}`], gh);
    return;
  }
  // An edit that adds a mention sends no notification, so recreate deletes and posts afresh.
  if (found) await call("DELETE comment", ["-X", "DELETE", `repos/${repo}/issues/comments/${found.id}`], gh);
  await call("POST comment", ["-X", "POST", `repos/${repo}/issues/${pr}/comments`, "-f", `body=${body}`], gh);
}

export async function ensureLabel({ repo, name = FAILURE_LABEL, color = "B60205" }, gh = defaultGh) {
  const res = await gh(["-X", "POST", `repos/${repo}/labels`, "-f", `name=${name}`, "-f", `color=${color}`]);
  if (ok(res.status) || res.status === 422) return; // 422: the label already exists
  throw fail("POST label", res);
}

export async function flagFailure({ repo, id, pr, sha, runUrl, details }, gh = defaultGh) {
  await ensureLabel({ repo }, gh);
  const title = `Scenario ${id} failed in CI`;
  const body = [
    `Scenario \`${id}\` failed or gave no verdict in CI.`,
    "",
    `- PR: https://github.com/${repo}/pull/${pr}`,
    `- Commit: ${sha}`,
    `- Run: ${runUrl}`,
    "",
    details ?? "",
  ].join("\n").trimEnd() + "\n";
  let issue = null;
  for await (const it of pages(`repos/${repo}/issues?state=open&labels=${FAILURE_LABEL}`, gh)) {
    if (it.pull_request) continue;
    if (it.title === title) { issue = it; break; }
  }
  if (issue) {
    await call("POST issue comment", ["-X", "POST", `repos/${repo}/issues/${issue.number}/comments`, "-f", `body=${body}`], gh);
  } else {
    await call("POST issue", ["-X", "POST", `repos/${repo}/issues`, "-f", `title=${title}`, "-f", `body=${body}`, "-f", `labels[]=${FAILURE_LABEL}`], gh);
  }
}

function parseArgs(argv) {
  const opts = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--recreate") opts.recreate = true;
    else if (a.startsWith("--")) opts[a.slice(2)] = argv[++i];
    else opts._.push(a);
  }
  return opts;
}

function need(opts, keys, usage) {
  const missing = keys.filter((k) => opts[k] === undefined || opts[k] === "");
  if (missing.length || opts._.length !== 1) {
    console.error(`${missing.length ? `missing --${missing.join(", --")}\n` : ""}usage: ${usage}`);
    process.exit(2);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const opts = parseArgs(process.argv.slice(2));
  const cmd = opts._[0];
  try {
    if (cmd === "comment") {
      need(opts, ["repo", "pr", "marker", "body-file"], "node scripts/ci-github.mjs comment --repo <r> --pr <n> --marker <m> --body-file <f> [--recreate]");
      await upsertComment({ repo: opts.repo, pr: opts.pr, marker: opts.marker, body: readFileSync(opts["body-file"], "utf8"), recreate: !!opts.recreate });
    } else if (cmd === "flag") {
      need(opts, ["repo", "pr", "sha", "run-url", "id", "details-file"], "node scripts/ci-github.mjs flag --repo <r> --pr <n> --sha <s> --run-url <u> --id <id> --details-file <f>");
      await flagFailure({ repo: opts.repo, id: opts.id, pr: opts.pr, sha: opts.sha, runUrl: opts["run-url"], details: readFileSync(opts["details-file"], "utf8") });
    } else {
      console.error("usage: node scripts/ci-github.mjs comment|flag ...");
      process.exit(2);
    }
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
