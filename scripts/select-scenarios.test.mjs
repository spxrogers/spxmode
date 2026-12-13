import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { listScenarios, parseNameStatus, selectScenarios } from "./select-scenarios.mjs";

const repo = fileURLToPath(new URL("..", import.meta.url));
const fixture = fileURLToPath(new URL("./fixtures/select", import.meta.url));
const allIds = (root) => listScenarios(root).map((s) => s.id);

test("a maestro file selects the maestro scenarios", () => {
  assert.deepEqual(selectScenarios(repo, ["skills/maestro/ledger.md"]), {
    all: false,
    ids: ["S03", "S04", "S06", "S08", "S16", "S24"],
  });
});

test("each shared path selects every scenario", () => {
  const every = allIds(repo);
  assert.ok(every.length > 0);
  for (const path of [
    "skills/configure/settings.md",
    "docs/scenarios/README.md",
    "docs/scenarios/sim/fake-session.md",
    "scripts/run-scenario.mjs",
    "scripts/prompts/runner.md",
    "scripts/prompts/grader.md",
  ]) {
    assert.deepEqual(selectScenarios(repo, [path]), { all: true, ids: every }, path);
  }
});

test("a review-loop change selects its scenarios and the gauntlet's", () => {
  assert.deepEqual(selectScenarios(repo, ["skills/review-loop/SKILL.md"]), {
    all: false,
    ids: ["S01", "S02", "S10", "S17", "S18", "S19", "S20", "S21", "S22", "S40", "S41", "S42", "S43", "S44"],
  });
});

test("a visual-check change selects its scenarios and the gauntlet's, with or without the plugin prefix", () => {
  const ids = ["S17", "S18", "S19", "S20", "S21", "S22", "S40", "S41", "S42", "S43", "S44"];
  assert.deepEqual(selectScenarios(repo, ["skills/visual-check/SKILL.md"]), { all: false, ids });
  assert.deepEqual(selectScenarios(repo, ["plugins/spx/skills/visual-check/briefs/judge.md"]), { all: false, ids });
});

test("a .github or README change selects nothing", () => {
  assert.deepEqual(selectScenarios(repo, [".github/workflows/ci.yml", "README.md"]), { all: false, ids: [] });
});

test("a rename counts under both paths", () => {
  const text = "R100\tskills/old/SKILL.md\tskills/new/SKILL.md\nD\tdocs/gone.md\nM\tscripts/x.mjs\nC75\ta.md\tb.md\n";
  assert.deepEqual(parseNameStatus(text), ["skills/old/SKILL.md", "skills/new/SKILL.md", "docs/gone.md", "scripts/x.mjs", "a.md", "b.md"]);
  assert.deepEqual(parseNameStatus(""), []);
});

test("a Skill section with no $PLUGIN path is selected only by its own file", () => {
  const s04 = listScenarios(fixture).find((s) => s.id === "S04");
  assert.deepEqual(s04.paths, []);
  assert.deepEqual(selectScenarios(fixture, ["docs/scenarios/S04.md"]).ids, ["S04"]);
  for (const path of ["skills/a/SKILL.md", "skills/b/SKILL.md", "skills/gauntlet/SKILL.md", "skills/review-loop/SKILL.md", "docs/scenarios/S01.md", "skills/"]) {
    assert.ok(!selectScenarios(fixture, [path]).ids.includes("S04"), path);
  }
  assert.deepEqual(selectScenarios(fixture, ["docs/scenarios/S02.md"]), { all: false, ids: ["S02"] });
});

test("fixture: listScenarios reads ids, files, paths and the first paragraph", () => {
  assert.deepEqual(listScenarios(fixture), [
    { id: "S01", file: "docs/scenarios/S01.md", paths: ["skills/a/", "skills/b/"], whatItChecks: "Skill a reads skill b first." },
    { id: "S02", file: "docs/scenarios/S02.md", paths: ["skills/b/", "skills/gauntlet/"], whatItChecks: "Skill b hands over to the gauntlet." },
    {
      id: "S03",
      file: "docs/scenarios/S03.md",
      paths: ["skills/comment-adjudicator/", "skills/gauntlet/", "skills/maintain-formal-verification/", "skills/maintain-verification/", "skills/review-loop/", "skills/verify/", "skills/visual-check/"],
      whatItChecks: "The gauntlet runs every stage.",
    },
    { id: "S04", file: "docs/scenarios/S04.md", paths: [], whatItChecks: "Nothing from the plugin is read." },
  ]);
});

test("fixture: the cross-reference scan goes one level only", () => {
  // S01 names a, a references b, b references gauntlet: S01 depends on b but not on gauntlet.
  assert.deepEqual(selectScenarios(fixture, ["skills/b/SKILL.md"]).ids, ["S01", "S02"]);
  assert.deepEqual(selectScenarios(fixture, ["skills/gauntlet/SKILL.md"]).ids, ["S02", "S03"]);
  assert.deepEqual(selectScenarios(fixture, ["skills/a/SKILL.md"]).ids, ["S01"]);
});

test("fixture: skills/<stage>/ expands to every gauntlet stage", () => {
  for (const stage of ["comment-adjudicator", "review-loop", "visual-check", "maintain-verification", "maintain-formal-verification", "verify"]) {
    assert.deepEqual(selectScenarios(fixture, [`skills/${stage}/SKILL.md`]).ids, ["S03"], stage);
  }
  assert.ok(!listScenarios(fixture).some((s) => s.paths.some((p) => p.includes("<"))));
});

test("a file path matches exactly and a folder path matches by prefix", () => {
  assert.deepEqual(selectScenarios(repo, ["agents/statechart-worker.md"]).ids, ["S05"]);
  assert.deepEqual(selectScenarios(repo, ["agents/statechart-worker.md.bak"]).ids, []);
  assert.deepEqual(selectScenarios(fixture, ["skills/ab/SKILL.md"]).ids, []);
});

test("fixture: a copy of another plugin inside a skill adds no paths, and a change under it selects the skill's scenarios", () => {
  const s01 = listScenarios(fixture).find((s) => s.id === "S01");
  // skills/a/SKILL.md names `superpowers/skills/copied/`, and the copied file names `skills/upstream-only/`.
  assert.ok(!s01.paths.includes("skills/copied/"), "a `superpowers/skills/<x>/` reference is not a skill reference");
  assert.ok(!s01.paths.includes("skills/upstream-only/"), "references inside the copy are not followed");
  assert.deepEqual(selectScenarios(fixture, ["skills/a/superpowers/skills/copied/SKILL.md"]).ids, ["S01"]);
});


test("an edit to the start-up guide selects the scenario that loads it", () => {
  assert.deepEqual(selectScenarios(repo, ["hooks/using-spxmode.md"]), { all: false, ids: ["S39"] });
});
