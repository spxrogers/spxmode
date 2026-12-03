import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { check } from "./check.mjs";

const fixture = (name) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));

for (const rule of ["frontmatter", "links", "banned-skill", "reviewlooprc", "stale-ref", "credit", "house-rules", "settings", "worker", "manifest", "asset"]) {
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
