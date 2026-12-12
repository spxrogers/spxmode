import { test } from "node:test";
import assert from "node:assert/strict";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEST, EDITS, PATHS, PIN, applyEdit, build, compare, gitEnv, parseArgs, upstreamNote } from "./sync-superpowers.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));

test("applyEdit: replaces text found exactly once, and fails when it is absent or repeated", () => {
  const e = { file: "f", from: "old", to: "new" };
  assert.equal(applyEdit("a old b", e), "a new b");
  assert.throws(() => applyEdit("a b", e), /exactly once, found 0/);
  assert.throws(() => applyEdit("old old", e), /exactly once, found 2/);
  assert.equal(applyEdit("x old", { ...e, to: "$&$1" }), "x $&$1");
});

test("the committed copy carries every edit and no superpowers: skill name upstream would route to", () => {
  for (const e of EDITS) {
    const text = readFileSync(join(root, DEST, e.file), "utf8");
    assert.ok(text.includes(e.to), `${e.file} lacks the edit for: ${e.why}`);
    assert.ok(!text.includes(e.from), `${e.file} still holds upstream's text: ${e.from}`);
  }
  for (const f of ["skills/brainstorming/SKILL.md", "skills/systematic-debugging/SKILL.md"]) {
    assert.doesNotMatch(readFileSync(join(root, DEST, f), "utf8"), /superpowers:[a-z]/, f);
  }
});

test("the committed UPSTREAM.md is the note the script writes for the pin", () => {
  assert.equal(readFileSync(join(root, DEST, "UPSTREAM.md"), "utf8"), upstreamNote(PIN, EDITS));
});

test("build and compare: a fake upstream round-trips, and drift, extra files and lost modes are reported", (t) => {
  const temp = (prefix) => {
    const d = mkdtempSync(join(tmpdir(), prefix));
    t.after(() => rmSync(d, { recursive: true, force: true }));
    return d;
  };
  const up = temp("sp-up-");
  writeFileSync(join(up, "LICENSE"), "MIT\n");
  mkdirSync(join(up, "skills/brainstorming/scripts"), { recursive: true });
  mkdirSync(join(up, "skills/systematic-debugging"), { recursive: true });
  const real = (f) => readFileSync(join(root, DEST, f), "utf8");
  // Undo the edits on the committed copy to get upstream's text back.
  const upstreamText = (f) => EDITS.filter((e) => e.file === f).reduce((t, e) => t.replace(e.to, e.from), real(f));
  writeFileSync(join(up, "skills/brainstorming/SKILL.md"), upstreamText("skills/brainstorming/SKILL.md"));
  writeFileSync(join(up, "skills/brainstorming/scripts/start-server.sh"), "#!/bin/sh\n");
  chmodSync(join(up, "skills/brainstorming/scripts/start-server.sh"), 0o755);
  writeFileSync(join(up, "skills/systematic-debugging/SKILL.md"), upstreamText("skills/systematic-debugging/SKILL.md"));
  assert.deepEqual(PATHS.sort(), ["LICENSE", "skills/brainstorming", "skills/systematic-debugging"]);

  assert.deepEqual([...PATHS].sort(), ["LICENSE", "skills/brainstorming", "skills/systematic-debugging"]);
  const a = temp("sp-a-");
  const b = temp("sp-b-");
  build(up, a, PIN);
  build(up, b, PIN);
  assert.deepEqual(compare(a, b), []);
  assert.equal(readFileSync(join(a, "skills/brainstorming/SKILL.md"), "utf8"), real("skills/brainstorming/SKILL.md"));

  writeFileSync(join(b, "skills/brainstorming/SKILL.md"), "hand edit\n");
  writeFileSync(join(b, "extra.md"), "x\n");
  chmodSync(join(b, "skills/brainstorming/scripts/start-server.sh"), 0o644);
  assert.deepEqual(compare(a, b).sort(), [
    "differs: skills/brainstorming/SKILL.md",
    "mode differs: skills/brainstorming/scripts/start-server.sh",
    "not upstream: extra.md",
  ]);
});

test("parseArgs: --check and --ref <ref>; a missing or option-like ref, or an unknown argument, is refused", () => {
  assert.deepEqual(parseArgs([]), { check: false, ref: null });
  assert.deepEqual(parseArgs(["--check"]), { check: true, ref: null });
  assert.deepEqual(parseArgs(["--ref", "v7.1.0"]), { check: false, ref: "v7.1.0" });
  assert.throws(() => parseArgs(["--ref"]), /needs a tag/);
  assert.throws(() => parseArgs(["--ref", "--check"]), /needs a tag/);
  assert.throws(() => parseArgs(["--chek"]), /unknown argument: --chek/);
});

test("gitEnv: drops the variables that point git at another repository, keeps the rest", () => {
  const env = gitEnv({ GIT_DIR: "/r/.git", GIT_WORK_TREE: "/r", GIT_INDEX_FILE: "/r/i", GIT_SSL_CAINFO: "/ca", HOME: "/h" });
  assert.deepEqual(env, { GIT_SSL_CAINFO: "/ca", HOME: "/h" });
});

test("upstreamNote: a pin made from a bare commit names the commit once", () => {
  const sha = "0123456789abcdef0123456789abcdef01234567";
  assert.match(upstreamNote({ ref: sha, commit: sha }, []), new RegExp(`\\*\\*Pin:\\*\\* \`${sha}\`\n`));
});
