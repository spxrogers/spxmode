#!/usr/bin/env node
// Repo check for the spx plugin: `node scripts/check.mjs [root] [--partial]`.
// `--partial` (or `check(root, { partial: true })`) skips the `complete` rule, for the test fixtures,
// which are deliberately partial trees. Without it every one of SKILLS must exist.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const SKILLS = [
  "blast-radius", "comment-adjudicator", "configure", "correct", "create-formal-verification",
  "create-verification", "gauntlet", "how", "lead-plan", "maestro", "maintain-formal-verification",
  "maintain-verification", "review-loop", "statechart", "verify", "visual-check", "why",
];
// Skills only the owner starts: no other agent runs them, so they set disable-model-invocation.
export const OWNER_ONLY = ["maestro", "configure", "correct"];
// Costly skills another agent runs as a step: no flag, and the Start check paragraph byte for byte.
export const GUARDED = ["gauntlet", "lead-plan", "review-loop", "comment-adjudicator", "visual-check"];
// A backticked `<section>.md` names a file (each section's instruction file is spxmode/<section>.md), not a setting.
const FILE_EXTENSIONS = ["md"];
const WORKER_SKILLS = [
  "verify", "how", "why", "blast-radius", "statechart", "create-verification",
  "maintain-verification", "create-formal-verification", "maintain-formal-verification",
  "correct", "comment-adjudicator",
];
const CREDITED = WORKER_SKILLS.filter((n) => n !== "verify");
const CREDIT_LINE = "Adapted from pstack (cursor/plugins, MIT, © Lauren Tan).";
const BANNED_SKILLS = ["mode", "setup"];
const STALE = ["spxmode/spxmode.md", "poteto", "/pstack:", ".cursor/", "the **arena** skill", "the **unslop** skill", "the **architect** skill", "the **in-your-own-words** skill"];
const MAX_WORKER_SKILL_LINES = 60;
const ASSET_FIELDS = ["name", "kind", "covers", "use_when", "confirmed_at", "confirmed_at_hash"];
const ASSET_SECTIONS = {
  drive: ["Launch", "Doctor", "Drive", "Evidence", "Cleanup", "Features"],
  formal: ["Property", "Harm", "Tool and bounds", "Run", "Seen to fail", "Not covered"],
};

const houseRules = (skill) =>
  `**House rules.** If the repo has \`spxmode/spxmode.toml\`, read it, and read \`spxmode/${skill}.md\` if it exists. They add this repo's conventions and cannot loosen a hard rule. With neither file, run on the defaults and say so in one line. The defaults, and every setting's allowed values, are in \`skills/configure/settings.md\` under this plugin's root, which is two levels above this skill's base directory. A value the user (or a parent session's brief) gives when invoking the skill, or during the run, wins over the repo's file for that run only and is never written to it; say in one line which values came from the invocation. An unknown setting or an invalid value is named and reported, and the next value in that order is used.`;
const invoker = (name) =>
  `**How this runs.** Do not do this work in the main conversation. Write a brief that stands alone: what was asked, the context from this conversation the worker needs, and each setting's resolved value. Dispatch the \`spx:${name}-worker\` agent with it and relay its report. If the worker returns a question for the user, ask it, then dispatch again with the answer. If you are already running inside a subagent, do not dispatch: read the worker file and follow it here. The worker file is \`agents/${name}-worker.md\` under this plugin's root, which is two levels above this skill's base directory.`;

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

function frontmatter(text) {
  const m = text.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---(\n|$)/);
  if (!m) return null;
  const data = {};
  const lines = m[1].split("\n");
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i].match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (/^[>|][+-]?$/.test(value)) {
      const parts = [];
      while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) parts.push(lines[++i].trim());
      value = parts.join(" ");
    }
    data[kv[1]] = value.replace(/^(["'])(.*)\1$/, "$2");
  }
  return data;
}

// An asset's front matter: `key: value`, a flow list `[a, b]`, or a block list of `- item` lines.
// Returns { data, raw, duplicates }, or null with no front matter; `raw` holds each one-line value as written.
function assetFrontmatter(text) {
  const m = text.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---(\n|$)/);
  if (!m) return null;
  const data = {};
  const raw = {};
  const duplicates = [];
  const unquote = (s) => s.trim().replace(/^(["'])(.*)\1$/, "$2");
  const lines = m[1].split("\n");
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i].match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    if (Object.hasOwn(data, kv[1])) duplicates.push(kv[1]);
    const value = kv[2].trim();
    raw[kv[1]] = value;
    if (value === "") {
      const items = [];
      while (i + 1 < lines.length && /^\s*-\s/.test(lines[i + 1])) items.push(unquote(lines[++i].replace(/^\s*-\s/, "")));
      data[kv[1]] = items.length ? items : "";
    } else if (/^\[.*\]$/.test(value)) {
      data[kv[1]] = value.slice(1, -1).split(",").map(unquote).filter(Boolean);
    } else {
      data[kv[1]] = unquote(value);
    }
  }
  return { data, raw, duplicates };
}

function isUtcTimestamp(s) {
  const m = typeof s === "string" && s.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(\.\d+)?Z$/);
  if (!m) return false;
  const d = new Date(s);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 19) === s.slice(0, 19);
}

const stripFences = (text) => text.replace(/^(```|~~~)[\s\S]*?^\1.*$/gm, "");

export function check(root, { partial = false, marketplace = join(resolve(root), ".claude-plugin", "marketplace.json"), source = "./" } = {}) {
  root = resolve(root);
  const found = [];
  const add = (rule, file, message) => found.push({ rule, path: relative(root, file) || ".", message });

  const skillsDir = join(root, "skills");
  const skills = isDir(skillsDir)
    ? readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort()
    : [];
  const skillFile = (n) => join(skillsDir, n, "SKILL.md");
  const agentFile = (n) => join(root, "agents", `${n}-worker.md`);

  // complete
  if (!partial) {
    for (const n of SKILLS) if (!existsSync(skillFile(n))) add("complete", skillFile(n), `the skill ${n} is missing; spx ships all ${SKILLS.length}`);
  }

  // banned-skill
  for (const n of BANNED_SKILLS) {
    if (isDir(join(skillsDir, n))) add("banned-skill", join(skillsDir, n), `no skill may be named "${n}"`);
  }

  // frontmatter, and context: fork
  for (const n of skills) {
    const f = skillFile(n);
    if (!existsSync(f)) {
      if (!BANNED_SKILLS.includes(n)) add("frontmatter", f, "SKILL.md is missing");
      continue;
    }
    const fm = frontmatter(read(f));
    if (!fm) { add("frontmatter", f, "no YAML frontmatter"); continue; }
    if (fm.name !== n) add("frontmatter", f, `name "${fm.name ?? ""}" must equal the folder name "${n}"`);
    if (!fm.description) add("frontmatter", f, "description is missing or empty");
    if (fm.context === "fork") add("worker", f, "SKILL.md must not set context: fork");
    for (const k of unquotedColons(read(f))) add("frontmatter", f, `${k} holds ": " or " #" unquoted, which is not valid YAML; put the value in double quotes`);
    if (OWNER_ONLY.includes(n) && fm["disable-model-invocation"] !== "true") {
      add("invocation", f, `${n} must set disable-model-invocation: true; only the owner starts it`);
    }
    if (SKILLS.includes(n) && !OWNER_ONLY.includes(n) && Object.hasOwn(fm, "disable-model-invocation")) {
      add("invocation", f, `${n} must not set disable-model-invocation: other agents and plain-words asks must be able to start it${GUARDED.includes(n) ? ", and its Start check paragraph is the guard" : ""}`);
    }
    if (GUARDED.includes(n) && !read(f).includes(startCheck(n))) {
      add("start-check", f, `${n} must carry the Start check paragraph byte for byte (startCheck() in scripts/check.mjs)`);
    }
  }

  for (const f of walk(join(root, "agents")).filter((f) => f.endsWith(".md"))) {
    for (const k of unquotedColons(read(f))) add("frontmatter", f, `${k} holds ": " or " #" unquoted, which is not valid YAML; put the value in double quotes`);
  }

  // links
  const linkFiles = [...walk(skillsDir), ...walk(join(root, "agents")), ...walk(join(root, "hooks"))].filter((f) => f.endsWith(".md")).concat(join(root, "README.md")).filter(existsSync);
  for (const f of linkFiles) {
    const text = stripFences(read(f)).replace(/`[^`\n]*`/g, "");
    for (const m of text.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      let target = m[1].replace(/^<|>$/, "");
      if (/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(target)) continue;
      try {
        target = decodeURIComponent(target.split("#")[0].split("?")[0]);
      } catch {
        add("links", f, `link target is not valid percent-encoding: ${m[1]}`);
        continue;
      }
      if (!target) continue;
      if (!existsSync(resolve(dirname(f), target))) add("links", f, `link target does not exist: ${m[1]}`);
    }
  }

  // reviewlooprc
  const rcScan = [...walk(skillsDir), ...walk(join(root, "agents")), ...walk(join(root, "commands")), ...walk(join(root, "hooks")), join(root, "README.md")].filter(existsSync);
  for (const f of rcScan) {
    const rel = relative(root, f).split("\\").join("/");
    if (rel.startsWith("skills/configure/") || rel.startsWith("skills/review-loop/")) continue;
    if (read(f).includes(".reviewlooprc")) add("reviewlooprc", f, ".reviewlooprc may be named only under skills/configure/ and skills/review-loop/");
  }

  // stale-ref
  for (const f of [...walk(skillsDir), ...walk(join(root, "agents")), ...walk(join(root, "hooks"))]) {
    const text = read(f);
    for (const s of STALE) if (text.includes(s)) add("stale-ref", f, `stale reference: ${s}`);
  }

  // house-rules
  for (const n of skills) {
    if (n === "configure" || !existsSync(skillFile(n))) continue;
    const text = read(skillFile(n));
    if (!text.includes(houseRules(n))) add("house-rules", skillFile(n), "the fixed house-rules paragraph is missing or altered");
    for (const m of text.matchAll(/spxmode\/([A-Za-z0-9_-]+)\.md/g)) {
      if (m[1] !== n && m[1] !== "spxmode") add("house-rules", skillFile(n), `names another skill's file: spxmode/${m[1]}.md`);
    }
  }

  // settings
  const catalog = join(skillsDir, "configure", "settings.md");
  if (existsSync(catalog)) {
    const catText = read(catalog);
    const sections = new Map();
    const headings = [...catText.matchAll(/^(#{1,6})[ \t]+(.+?)[ \t]*$/gm)];
    headings.forEach((h, i) => {
      let end = catText.length;
      for (let j = i + 1; j < headings.length; j++) {
        if (headings[j][1].length <= h[1].length) { end = headings[j].index; break; }
      }
      sections.set(h[2].replace(/`/g, "").trim().toLowerCase(), catText.slice(h.index + h[0].length, end));
    });
    for (const f of [...walk(skillsDir), ...walk(join(root, "agents"))].filter((p) => p.endsWith(".md"))) {
      for (const m of read(f).matchAll(/`([a-z][a-z0-9_-]*)\.([a-z][a-z0-9_-]*)`/g)) {
        const [token, section, key] = m;
        if (FILE_EXTENSIONS.includes(key)) continue;
        const body = sections.get(section.toLowerCase());
        if (body === undefined) continue;
        if (!body.includes(`\`${key}\``)) {
          add("settings", f, `${token.replace(/`/g, "")} is not in skills/configure/settings.md`);
        }
      }
    }
  }

  // worker, credit
  for (const n of WORKER_SKILLS) {
    if (!existsSync(skillFile(n))) continue;
    const sf = skillFile(n);
    const text = read(sf);
    if (!text.includes(`spx:${n}-worker`)) add("worker", sf, `SKILL.md must name spx:${n}-worker`);
    if (!text.includes(invoker(n))) add("worker", sf, "the fixed invoker paragraph is missing or altered");
    const lines = text.replace(/\n$/, "").split("\n").length;
    if (lines > MAX_WORKER_SKILL_LINES) add("worker", sf, `SKILL.md is ${lines} lines; the cap is ${MAX_WORKER_SKILL_LINES}`);
    const af = agentFile(n);
    if (!existsSync(af)) { add("worker", af, `agents/${n}-worker.md is missing`); continue; }
    const atext = read(af);
    const fm = frontmatter(atext);
    if (!fm || fm.name !== `${n}-worker`) add("worker", af, `front matter name must be ${n}-worker`);
    if (!fm || !fm.description) add("worker", af, "description is missing or empty");
    if (atext.includes("**House rules.**")) add("worker", af, "a worker file carries no house-rules paragraph");
    if (CREDITED.includes(n) && !atext.includes(CREDIT_LINE)) add("credit", af, `missing the line: ${CREDIT_LINE}`);
  }

  // asset
  const examplesDir = join(skillsDir, "verify", "examples");
  const exampleNames = isDir(examplesDir)
    ? readdirSync(examplesDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort()
    : [];
  const examples = new Map();
  for (const n of exampleNames) {
    const f = join(examplesDir, n, "verification.md");
    if (!existsSync(f)) { add("asset", f, "the example's verification.md is missing"); continue; }
    const text = read(f);
    const parsed = assetFrontmatter(text);
    if (!parsed) { add("asset", f, "no YAML front matter"); continue; }
    const fm = parsed.data;
    examples.set(n, { fm, raw: parsed.raw });
    for (const k of new Set(parsed.duplicates)) add("asset", f, `duplicate field ${k}`);
    for (const k of ASSET_FIELDS) if (!Object.hasOwn(fm, k)) add("asset", f, `${k} is missing`);
    for (const k of Object.keys(fm)) if (!ASSET_FIELDS.includes(k)) add("asset", f, `unknown field ${k}; the fields are ${ASSET_FIELDS.join(", ")}`);
    if (Object.hasOwn(fm, "name") && fm.name !== n) add("asset", f, `name "${fm.name}" must equal the folder name "${n}"`);
    const kindOk = typeof fm.kind === "string" && Object.hasOwn(ASSET_SECTIONS, fm.kind);
    if (Object.hasOwn(fm, "kind") && !kindOk) {
      add("asset", f, typeof fm.kind === "string" ? `kind "${fm.kind}" must be drive or formal` : "kind must be one value, drive or formal");
    }
    if (Object.hasOwn(fm, "covers")) {
      const ok = Array.isArray(fm.covers) && fm.covers.length > 0
        && fm.covers.every((c) => c && !c.startsWith("/") && !c.split("/").includes(".."));
      if (!ok) add("asset", f, "covers must be a non-empty list of repo-relative paths or globs");
    }
    if (Object.hasOwn(fm, "use_when")) {
      if (typeof fm.use_when !== "string" || !fm.use_when) add("asset", f, "use_when must be one non-empty line");
      else if (/^[>|]/.test(parsed.raw.use_when)) add("asset", f, "use_when must be one line, not a block scalar");
    }
    if (Object.hasOwn(fm, "confirmed_at") && !isUtcTimestamp(fm.confirmed_at)) {
      add("asset", f, `confirmed_at must be a UTC timestamp such as 2026-12-03T14:05:00Z, not "${fm.confirmed_at}"`);
    }
    if (Object.hasOwn(fm, "confirmed_at_hash") && !/^[0-9a-f]{40}$/.test(fm.confirmed_at_hash)) {
      add("asset", f, "confirmed_at_hash must be a full commit SHA: 40 lowercase hex characters");
    }
    if (kindOk) {
      const headings = new Set([...stripFences(text).matchAll(/^##[ \t]+(.+?)[ \t]*$/gm)].map((h) => h[1]));
      for (const s of ASSET_SECTIONS[fm.kind]) if (!headings.has(s)) add("asset", f, `a ${fm.kind} asset needs the section "## ${s}"`);
    }
  }

  // asset: the examples' INDEX.md agrees with their front matter
  if (exampleNames.length) {
    const indexFile = join(examplesDir, "INDEX.md");
    if (!existsSync(indexFile)) add("asset", indexFile, "the examples need an INDEX.md with one line per example");
    else {
      const lines = new Map();
      for (const line of read(indexFile).split("\n").filter((l) => l.startsWith("- "))) {
        const [name, kind, covers, ...rest] = line.slice(2).split("|").map((p) => p.trim());
        if (lines.has(name)) add("asset", indexFile, `index names ${name} twice`);
        lines.set(name, { kind, covers: (covers ?? "").split(",").map((c) => c.trim()).filter(Boolean), use_when: rest.join("|").trim() });
      }
      for (const name of lines.keys()) if (!examples.has(name)) add("asset", indexFile, `index names ${name}, which has no example`);
      for (const [name, { fm, raw }] of examples) {
        const line = lines.get(name);
        if (!line) { add("asset", indexFile, `index has no line for ${name}`); continue; }
        // A field the example itself gets wrong is reported above, not again here.
        if (typeof fm.kind === "string" && line.kind !== fm.kind) add("asset", indexFile, `index line for ${name}: kind "${line.kind}" does not match the example's "${fm.kind}"`);
        const want = Array.isArray(fm.covers) ? fm.covers : [];
        if (Array.isArray(fm.covers) && line.covers.join(", ") !== want.join(", ")) add("asset", indexFile, `index line for ${name}: covers "${line.covers.join(", ")}" does not match the example's "${want.join(", ")}"`);
        if (typeof fm.use_when === "string" && !/^[>|]/.test(raw.use_when) && line.use_when !== fm.use_when) add("asset", indexFile, `index line for ${name}: use_when does not match the example's`);
      }
    }
  }

  // manifest
  const plugin = join(root, ".claude-plugin", "plugin.json");
  const market = marketplace;
  const json = (f) => {
    if (!existsSync(f)) { add("manifest", f, "file is missing"); return null; }
    try { return JSON.parse(read(f)); } catch { add("manifest", f, "not valid JSON"); return null; }
  };
  const p = json(plugin);
  if (p) {
    if (p.name !== "spx") add("manifest", plugin, 'name must be "spx"');
    if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/.test(p.version ?? "")) add("manifest", plugin, "version must be semver");
  }
  const mk = json(market);
  if (mk) {
    const list = Array.isArray(mk.plugins) ? mk.plugins : [];
    if (list.length !== 1) add("manifest", market, "must list exactly one plugin");
    else {
      if (list[0].name !== "spx") add("manifest", market, 'the plugin must be named "spx"');
      if (list[0].source !== source) add("manifest", market, `source must be "${source}"`);
    }
  }

  return found;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const partial = args.includes("--partial");
  // The plugin lives in plugins/spx; the marketplace file stays at the repo root.
  const root = args.find((a) => a !== "--partial") ?? "plugins/spx";
  const found = args.some((a) => a !== "--partial")
    ? check(root, { partial })
    : check(root, { partial, marketplace: resolve(".claude-plugin", "marketplace.json"), source: "./plugins/spx" });
  if (found.length === 0) {
    const dir = join(resolve(root), "skills");
    const n = isDir(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(dir, e.name, "SKILL.md"))).length : 0;
    console.log(`ok: ${n} skills`);
  } else {
    for (const v of found) console.log(`${v.rule} ${v.path}: ${v.message}`);
    process.exit(1);
  }
}

// Front-matter keys whose plain (unquoted) value a YAML parser rejects or cuts short.
function unquotedColons(text) {
  const m = text.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---(\n|$)/);
  if (!m) return [];
  const keys = [];
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (kv && !/^["'>|\[{]/.test(kv[2]) && /: | #|:$/.test(kv[2])) keys.push(kv[1]);
  }
  return keys;
}

export function startCheck(n) {
  return `**Start check.** Start this skill only on a clear ask, because it is costly or it changes things. A clear ask is one of: the user asks for it by name, as \`/spx:${n}\` or in plain words; a parent session's brief names it; another spx skill runs it as one of its steps. A plain-words ask is as good as the slash command: never tell the user to type the command instead. If you are here for any other reason (the description seemed to fit, or the ask could mean something smaller), ask the operator once whether this skill is what they want, name the cheaper option if there is one, and wait for the answer. The operator is the user, or the parent session when there is one.`;
}
