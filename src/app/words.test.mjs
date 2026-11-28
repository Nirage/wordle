import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluateGuess, getKeyStates } from "./words.mjs";

test("exact matches take priority over repeated misplaced letters", () => {
  assert.deepEqual(evaluateGuess("SHEEP", "PEACH"), ["absent", "present", "present", "absent", "present"]);
  assert.deepEqual(evaluateGuess("ALLEY", "APPLE"), ["correct", "present", "absent", "present", "absent"]);
});

test("keyboard retains the strongest state across guesses", () => {
  assert.equal(getKeyStates(["ALLEY", "LABEL"], "APPLE").L, "present");
  assert.equal(getKeyStates(["ALLEY", "APPLE"], "APPLE").L, "correct");
});
