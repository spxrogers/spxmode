import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { check, findTlc, isJar } from "../../../plugins/spx/skills/statechart/scripts/run.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const login = path.join(here, "corpus", "Login");

const script = (file: string, body: string) => {
  fs.writeFileSync(file, `#!/bin/sh\n${body}\n`);
  fs.chmodSync(file, 0o755);
};

const withoutTools = (env: NodeJS.ProcessEnv) => {
  const kept = { ...env };
  delete kept.JAVA;
  delete kept.TLA2TOOLS;
  delete kept.SPX_TOOLS;
  return kept;
};

test("with tools.java=repo the driver uses the java on PATH and never calls mise install", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "statechart-tools-"));
  const bin = path.join(tmp, "bin");
  fs.mkdirSync(bin);
  const used = path.join(tmp, "java-used");
  const miseLog = path.join(tmp, "mise.log");
  script(
    path.join(bin, "java"),
    `echo yes > '${used}'\nexec '${process.execPath}' --disable-warning=ExperimentalWarning '${path.join(here, "java.ts")}' "$@"`,
  );
  fs.writeFileSync(path.join(bin, "tla2tools.jar"), "PK\x03\x04");
  script(path.join(bin, "mise"), `echo "$@" >> '${miseLog}'\nexit 1`);
  const out = path.join(tmp, "out");
  const r = spawnSync(
    process.execPath,
    [path.join(here, "../../../plugins/spx/skills/statechart/scripts/statechart.ts"), path.join(login, "Login.tla"), "--out", out],
    {
      encoding: "utf8",
      env: {
        ...withoutTools(process.env),
        PATH: bin,
        SPX_TOOLS: "repo",
        STATECHART_REPLAY: login,
      },
    },
  );
  assert.equal(r.stderr, "");
  assert.ok(fs.existsSync(path.join(out, "report.md")), "the run writes its report");
  assert.ok(fs.existsSync(used), "the java on PATH ran");
  const calls = fs.existsSync(miseLog) ? fs.readFileSync(miseLog, "utf8") : "";
  assert.doesNotMatch(calls, /\binstall\b/);
});

test("with no mise on PATH and no JAVA/TLA2TOOLS set, check() rejects with a message naming mise and both variables", async () => {
  const saved = process.env;
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), "statechart-nomise-"));
  process.env = { ...withoutTools(saved), PATH: empty };
  try {
    await assert.rejects(check(path.join(login, "Login.tla"), path.join(login, "Login.cfg")), (e) => {
      const message = (e as Error).message;
      assert.match(message, /\bmise is not on PATH\b/);
      assert.match(message, /\bJAVA\b/);
      assert.match(message, /\bTLA2TOOLS\b/);
      return true;
    });
  } finally {
    process.env = saved;
  }
});

test("with SPX_TOOLS=repo a mise shim named tla2tools.jar on PATH is not taken for the jar", async () => {
  const saved = process.env;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "statechart-shim-"));
  const shims = path.join(tmp, "shims");
  const bin = path.join(tmp, "bin");
  fs.mkdirSync(shims);
  fs.mkdirSync(bin);
  script(path.join(bin, "mise"), "exit 1");
  fs.symlinkSync(path.join(bin, "mise"), path.join(shims, "tla2tools.jar"));
  process.env = { ...withoutTools(saved), PATH: [shims, bin].join(path.delimiter), SPX_TOOLS: "repo", JAVA: "java" };
  try {
    await assert.rejects(check(path.join(login, "Login.tla"), path.join(login, "Login.cfg")), /Cannot find TLC: tools\.tlc is repo/);
  } finally {
    process.env = saved;
  }
});

const withEnv = async (env: NodeJS.ProcessEnv, body: () => Promise<void>) => {
  const saved = process.env;
  process.env = { ...withoutTools(saved), ...env };
  try {
    await body();
  } finally {
    process.env = saved;
  }
};

test("with no mise on PATH and JAVA set, the error names only TLC as missing", async () => {
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), "statechart-nomise-"));
  await withEnv({ PATH: empty, JAVA: "java" }, () =>
    assert.rejects(findTlc(), (e) => {
      assert.match((e as Error).message, /^Cannot find TLC: mise is not on PATH/);
      return true;
    }),
  );
});

test("with no mise on PATH and TLA2TOOLS set, the error names only Java as missing", async () => {
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), "statechart-nomise-"));
  await withEnv({ PATH: empty, TLA2TOOLS: "tla2tools.jar" }, () =>
    assert.rejects(findTlc(), (e) => {
      assert.match((e as Error).message, /^Cannot find Java: mise is not on PATH/);
      return true;
    }),
  );
});

test("TLA2TOOLS wins over a tla2tools.jar on PATH, even with SPX_TOOLS=repo", async () => {
  const bin = fs.mkdtempSync(path.join(os.tmpdir(), "statechart-jar-"));
  fs.writeFileSync(path.join(bin, "tla2tools.jar"), "PK\x03\x04");
  const chosen = path.join(bin, "chosen.jar");
  await withEnv({ PATH: bin, SPX_TOOLS: "repo", TLA2TOOLS: chosen, JAVA: "java" }, async () => {
    assert.deepEqual(await findTlc(), { jar: chosen, java: "java" });
  });
});

test("SPX_TOOLS=java=repo takes java from PATH and TLC from spxmode's pins", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "statechart-split-"));
  const bin = path.join(tmp, "bin");
  const pins = path.join(tmp, "pins");
  fs.mkdirSync(bin);
  fs.mkdirSync(pins);
  const miseLog = path.join(tmp, "mise.log");
  script(path.join(bin, "java"), "exit 0");
  script(
    path.join(bin, "mise"),
    `echo "$PWD $@" >> '${miseLog}'\nif [ "$1 $2" = "where http:tla2tools" ]; then echo '${pins}'; exit 0; fi\nexit 1`,
  );
  await withEnv({ PATH: bin, SPX_TOOLS: "java=repo" }, async () => {
    assert.deepEqual(await findTlc(), { jar: path.join(pins, "tla2tools.jar"), java: path.join(bin, "java") });
  });
  const calls = fs.readFileSync(miseLog, "utf8");
  assert.match(calls, /\/tools where http:tla2tools$/m, "TLC comes from spxmode's pins in tools/");
  assert.doesNotMatch(calls, /\bwhich java\b/);
  assert.doesNotMatch(calls, /\binstall\b/);
});

test("isJar skips a file it cannot read instead of throwing", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "statechart-isjar-"));
  assert.equal(isJar(path.join(tmp, "missing.jar")), false);
  assert.equal(isJar(tmp), false);
});
