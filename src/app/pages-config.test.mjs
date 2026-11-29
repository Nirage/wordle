import { execFileSync } from "node:child_process";
import { test } from "node:test";
import assert from "node:assert/strict";

function getConfig(basePath) {
  const env = { ...process.env, GITHUB_PAGES: "true", GITHUB_REPOSITORY: "Nirage/wordle" };
  if (basePath === undefined) delete env.PAGES_BASE_PATH;
  else env.PAGES_BASE_PATH = basePath;
  const output = execFileSync(process.execPath, [
    "--input-type=module",
    "-e",
    "import config from './next.config.mjs'; console.log(JSON.stringify({ basePath: config.basePath, publicPath: config.env.NEXT_PUBLIC_BASE_PATH }));",
  ], { cwd: new URL("../../", import.meta.url), env, encoding: "utf8" });
  return JSON.parse(output);
}

test("Pages custom domains use root-relative assets and word lists", () => {
  assert.deepEqual(getConfig(""), { basePath: "", publicPath: "" });
});

test("Pages repository sites retain their subpath", () => {
  assert.deepEqual(getConfig("/wordle"), { basePath: "/wordle", publicPath: "/wordle" });
  assert.deepEqual(getConfig(undefined), { basePath: "/wordle", publicPath: "/wordle" });
});
