import { test } from "node:test";
import assert from "node:assert/strict";
import { getModePath, getPagePath, getPathMode, getPathPage } from "./mode-routes.mjs";

test("mode URLs work at the domain root and under a Pages base path", () => {
  for (const basePath of ["", "/wordle"]) {
    for (const [mode, suffix] of [["standard", "/"], ["hard", "/hard/"], ["one-shot", "/one-shot/"]]) {
      const path = `${basePath}${suffix}`;
      assert.equal(getModePath(mode, basePath), path);
      assert.equal(getPathMode(path, basePath), mode);
      if (path !== "/") assert.equal(getPathMode(path.slice(0, -1), basePath), mode);
    }
  }
  assert.equal(getPathMode("/wordle-other/hard/", "/wordle"), null);
  assert.equal(getPathMode("/unknown/"), null);
  assert.throws(() => getModePath("unknown"), /Unknown game mode/);
});

test("leaderboard and game navigation resolve with root and Pages base paths", () => {
  for (const basePath of ["", "/wordle"]) {
    for (const page of ["standard", "hard", "one-shot", "leaderboard"]) {
      const path = getPagePath(page, basePath);
      assert.equal(getPathPage(path, basePath), page);
      if (path !== "/") assert.equal(getPathPage(path.slice(0, -1), basePath), page);
    }
    assert.equal(getPathPage(`${basePath}/leaderboard-other/`, basePath), null);
  }
  assert.equal(getPathPage("/wordle-other/leaderboard/", "/wordle"), null);
});
