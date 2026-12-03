import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { check } from "./check.mjs";

const fixture = (name) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));

for (const rule of ["frontmatter", "links", "banned-skill", "reviewlooprc", "stale-ref", "credit", "house-rules", "settings", "worker", "manifest"]) {
  test(`${rule}: the bad fixture reports exactly this rule`, () => {
    const found = check(fixture(`${rule}-bad`));
    assert.ok(found.length >= 1);
    assert.deepEqual([...new Set(found.map((v) => v.rule))], [rule]);
  });
}

test("the good fixture is clean", () => assert.deepEqual(check(fixture("good")), []));
