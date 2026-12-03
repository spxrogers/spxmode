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
  assert.match(messages, /kind/);
  assert.match(messages, /confirmed_at must/);
  assert.match(messages, /confirmed_at_hash is missing/);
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
