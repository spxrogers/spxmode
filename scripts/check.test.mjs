import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { check as checkTree } from "./check.mjs";

// Every fixture is a deliberately partial tree, so these tests opt out of the `complete` rule.
const check = (root) => checkTree(root, { partial: true });

const fixture = (name) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));

for (const rule of ["frontmatter", "links", "banned-skill", "reviewlooprc", "stale-ref", "credit", "house-rules", "settings", "worker", "manifest", "asset", "invocation"]) {
  test(`${rule}: the bad fixture reports exactly this rule`, () => {
    const found = check(fixture(`${rule}-bad`));
    assert.ok(found.length >= 1);
    assert.deepEqual([...new Set(found.map((v) => v.rule))], [rule]);
  });
}

test("asset: the bad example's kind, confirmed_at and missing confirmed_at_hash are each reported", () => {
  const messages = check(fixture("asset-bad")).map((v) => v.message).join("\n");
  assert.match(messages, /kind "skill" must be drive or formal/);
  assert.match(messages, /confirmed_at must/);
  assert.match(messages, /confirmed_at_hash is missing/);
});

test("asset: a list kind, a block-scalar use_when and a duplicate key are each reported", () => {
  const found = check(fixture("asset-fields-bad"));
  assert.deepEqual([...new Set(found.map((v) => v.rule))], ["asset"]);
  const messages = found.map((v) => v.message).join("\n");
  assert.match(messages, /kind must be one value, drive or formal/);
  assert.match(messages, /use_when must be one line, not a block scalar/);
  assert.match(messages, /duplicate field confirmed_at_hash/);
});

test("asset: an examples INDEX.md that disagrees with the examples is reported", () => {
  const found = check(fixture("asset-index-bad"));
  assert.deepEqual([...new Set(found.map((v) => v.rule))], ["asset"]);
  const messages = found.map((v) => v.message).join("\n");
  assert.match(messages, /index line for sample: kind "formal" does not match the example's "drive"/);
  assert.match(messages, /index line for sample: covers .* does not match the example's/);
  assert.match(messages, /index names ghost, which has no example/);
});

test("the good fixture is clean", () => assert.deepEqual(check(fixture("good")), []));

test("an installed node_modules folder under a skill is not checked", async () => {
  const { cpSync, mkdtempSync, mkdirSync, writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const root = join(mkdtempSync(join(tmpdir(), "check-")), "good");
  cpSync(fixture("good"), root, { recursive: true });
  const pkg = join(root, "skills", "hello", "node_modules", "dep");
  mkdirSync(pkg, { recursive: true });
  writeFileSync(join(pkg, "README.md"), "See [this](MISSING.md) and poteto.\n");
  assert.deepEqual(check(root), []);
});

// A copy of the good fixture with some files replaced or appended to.
async function variant(edits) {
  const { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { dirname, join } = await import("node:path");
  const root = join(mkdtempSync(join(tmpdir(), "check-")), "good");
  cpSync(fixture("good"), root, { recursive: true });
  for (const [file, edit] of Object.entries(edits)) {
    const p = join(root, file);
    if (edit === null) { rmSync(p); continue; }
    // A string edit may add a file the good fixture does not have.
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, typeof edit === "function" ? edit(readFileSync(p, "utf8")) : edit);
  }
  return root;
}
const rules = (found) => [...new Set(found.map((v) => v.rule))];

test("settings: a key must be backticked under its own section, not anywhere in the catalog", async () => {
  const root = await variant({
    "skills/configure/settings.md": (t) => `${t}\n## notes\n\n- See \`review.other\`.\n`,
    "skills/hello/SKILL.md": (t) => `${t}\nAlso uses \`review.other\`.\n`,
  });
  const found = check(root);
  assert.deepEqual(rules(found), ["settings"]);
  assert.match(found[0].message, /review\.other is not in skills\/configure\/settings\.md/);
});

test("settings: a section heading matches its token whatever its case", async () => {
  const root = await variant({
    "skills/configure/settings.md": (t) => t.replace("## review", "## Review"),
    "skills/hello/SKILL.md": (t) => `${t}\nAlso uses \`review.missing\`.\n`,
  });
  const found = check(root);
  assert.deepEqual(rules(found), ["settings"]);
  assert.equal(found.length, 1, "review.depth is still found under ## Review");
  assert.match(found[0].message, /review\.missing/);
});

test("links: a malformed percent sequence is reported, not thrown", async () => {
  const root = await variant({ "skills/hello/SKILL.md": (t) => `${t}\nSee [this](a%zz.md).\n` });
  const found = check(root);
  assert.deepEqual(rules(found), ["links"]);
  assert.match(found[0].message, /a%zz\.md/);
});

test("worker: an invoker that sets context: fork is reported", async () => {
  const root = await variant({ "skills/how/SKILL.md": (t) => t.replace("name: how\n", "name: how\ncontext: fork\n") });
  const found = check(root);
  assert.deepEqual(rules(found), ["worker"]);
  assert.match(found[0].message, /must not set context: fork/);
});

test("worker: an invoker over 60 lines is reported", async () => {
  const root = await variant({ "skills/how/SKILL.md": (t) => t + "\nfiller\n".repeat(40) });
  const found = check(root);
  assert.deepEqual(rules(found), ["worker"]);
  assert.match(found[0].message, /the cap is 60/);
});

test("worker: a missing agent file is reported", async () => {
  const root = await variant({ "agents/how-worker.md": null });
  const found = check(root);
  assert.deepEqual(rules(found), ["worker"]);
  assert.match(found[0].message, /agents\/how-worker\.md is missing/);
});

test("asset: a quoted use_when that starts with > or | is one line, not a block scalar", async () => {
  const line = "> 2 workers run at once";
  const root = await variant({
    "skills/verify/examples/sample/verification.md": (t) => t.replace(/^use_when: .*$/m, `use_when: "${line}"`),
    "skills/verify/examples/INDEX.md": (t) => t.replace("A change to the sample app's pages.", line),
  });
  assert.deepEqual(check(root), []);
});

test("settings: keys and sections with underscores are checked too", async () => {
  const root = await variant({
    "skills/configure/settings.md": (t) => `${t}\n## maestro\n\n- \`checkin_minutes\`: x.\n\n## my_tools\n\n- \`a_key\`: y.\n`,
    "skills/hello/SKILL.md": (t) => `${t}\nUses \`maestro.checkin_minutes\`, \`maestro.no_such_key\`, \`my_tools.a_key\` and \`my_tools.missing_key\`.\n`,
  });
  const found = check(root);
  assert.deepEqual(rules(found), ["settings"]);
  assert.deepEqual(found.map((v) => v.message).sort(), [
    "maestro.no_such_key is not in skills/configure/settings.md",
    "my_tools.missing_key is not in skills/configure/settings.md",
  ]);
});

test("settings: a worker file under agents/ is checked too", async () => {
  const root = await variant({ "agents/how-worker.md": (t) => `${t}\nUses \`review.missing\`.\n` });
  const found = check(root);
  assert.deepEqual(rules(found), ["settings"]);
  assert.match(found[0].message, /review\.missing is not in skills\/configure\/settings\.md/);
  assert.equal(found[0].path, "agents/how-worker.md");
});

const SEVENTEEN = [
  "blast-radius", "comment-adjudicator", "configure", "correct", "create-formal-verification",
  "create-verification", "gauntlet", "how", "lead-plan", "maestro", "maintain-formal-verification",
  "maintain-verification", "review-loop", "statechart", "verify", "visual-check", "why",
];

test("complete: without the partial option, every one of the seventeen skills must exist", () => {
  const found = checkTree(fixture("good"));
  assert.deepEqual(rules(found), ["complete"]);
  const present = ["configure", "gauntlet", "how", "verify"];
  assert.deepEqual(
    found.map((v) => v.path).sort(),
    SEVENTEEN.filter((n) => !present.includes(n)).map((n) => `skills/${n}/SKILL.md`).sort(),
  );
});

test("complete: a skill folder without its SKILL.md counts as missing", async () => {
  const root = await variant({ "skills/verify/SKILL.md": null });
  const found = checkTree(root).filter((v) => v.path === "skills/verify/SKILL.md");
  assert.ok(rules(found).includes("complete"), "frontmatter reports the missing file as well; complete must too");
});

test("stale-ref: a worker file under agents/ is scanned too", async () => {
  const root = await variant({ "agents/how-worker.md": (t) => `${t}\nSee poteto-mode and the **arena** skill.\n` });
  const found = check(root);
  assert.deepEqual(rules(found), ["stale-ref"]);
  assert.equal(found.length, 2);
  assert.ok(found.every((v) => v.path === "agents/how-worker.md"));
});

test("links: a worker file under agents/ is scanned too", async () => {
  const root = await variant({ "agents/how-worker.md": (t) => `${t}\nSee [the method](../skills/how/MISSING.md).\n` });
  const found = check(root);
  assert.deepEqual(rules(found), ["links"]);
  assert.equal(found[0].path, "agents/how-worker.md");
});

test("links: a worker file's relative link resolves from agents/", async () => {
  const root = await variant({ "agents/how-worker.md": (t) => `${t}\nSee [the invoker](../skills/how/SKILL.md).\n` });
  assert.deepEqual(check(root), []);
});

test("frontmatter: an unquoted value holding a colon and a space is reported, in a skill and in a worker", async () => {
  const root = await variant({
    "skills/how/SKILL.md": (t) => t.replace("description: A fixture skill called how.", "description: Explains in two passes: read, then write."),
    "agents/how-worker.md": (t) => t.replace(/^description: (.*)$/m, "description: Two passes: read, then write."),
  });
  const found = check(root);
  assert.deepEqual(rules(found), ["frontmatter"]);
  assert.deepEqual(found.map((v) => v.path).sort(), ["agents/how-worker.md", "skills/how/SKILL.md"]);
  assert.match(found[0].message, /put the value in double quotes/);
});

test("start-check: a guarded skill whose Start check paragraph is altered is reported", async () => {
  const root = await variant({ "skills/gauntlet/SKILL.md": (t) => t.replace("ask the operator once", "ask the operator") });
  const found = check(root);
  assert.deepEqual(rules(found), ["start-check"]);
  assert.match(found[0].message, /gauntlet must carry the Start check paragraph/);
});

test("start-check: visual-check is guarded, so its altered Start check paragraph is reported", async () => {
  const { readFileSync } = await import("node:fs");
  const { join } = await import("node:path");
  const skill = readFileSync(join(fixture("good"), "skills", "gauntlet", "SKILL.md"), "utf8").replaceAll("gauntlet", "visual-check");
  assert.deepEqual(check(await variant({ "skills/visual-check/SKILL.md": skill })), [], "the unaltered copy is clean");
  const root = await variant({ "skills/visual-check/SKILL.md": skill.replace("ask the operator once", "ask the operator") });
  const found = check(root);
  assert.deepEqual(rules(found), ["start-check"]);
  assert.match(found[0].message, /visual-check must carry the Start check paragraph/);
});

test("house-rules: a paragraph that leaves out a parent session's brief is reported", async () => {
  const root = await variant({ "skills/hello/SKILL.md": (t) => t.replace("the user (or a parent session's brief) gives", "the user gives") });
  const found = check(root);
  assert.deepEqual(rules(found), ["house-rules"]);
  assert.match(found[0].path, /hello/);
});

test("invocation: a guarded skill that sets disable-model-invocation is reported", async () => {
  const root = await variant({ "skills/gauntlet/SKILL.md": (t) => t.replace("name: gauntlet\n", "name: gauntlet\ndisable-model-invocation: true\n") });
  const found = check(root);
  assert.deepEqual(rules(found), ["invocation"]);
  assert.match(found[0].message, /gauntlet must not set disable-model-invocation/);
});

test("invocation: an owner-only skill without disable-model-invocation is reported", async () => {
  const root = await variant({ "skills/configure/SKILL.md": (t) => t.replace("disable-model-invocation: true\n", "") });
  const found = check(root);
  assert.deepEqual(rules(found), ["invocation"]);
  assert.match(found[0].message, /configure must set disable-model-invocation: true/);
});

test("invocation: any other skill that sets disable-model-invocation is reported", async () => {
  const root = await variant({ "skills/how/SKILL.md": (t) => t.replace("name: how\n", "name: how\ndisable-model-invocation: true\n") });
  const found = check(root);
  assert.deepEqual(rules(found), ["invocation"]);
  assert.match(found[0].message, /how must not set disable-model-invocation/);
});

test("settings: a backticked Markdown file name is not a setting", async () => {
  const root = await variant({ "skills/hello/SKILL.md": (t) => `${t}\nThe repo's \`review.md\` file.\n` });
  assert.deepEqual(check(root), []);
});

test("stale-ref and links: a file under hooks/ is scanned too", async () => {
  const { mkdirSync, writeFileSync } = await import("node:fs");
  const { join } = await import("node:path");
  const root = await variant({});
  mkdirSync(join(root, "hooks"));
  writeFileSync(join(root, "hooks", "guide.md"), "# Guide\n\nSee poteto-mode and [the method](../skills/how/MISSING.md).\n");
  const found = check(root);
  assert.deepEqual(rules(found).sort(), ["links", "stale-ref"]);
  assert.ok(found.every((v) => v.path === "hooks/guide.md"));
});

