import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluateGuess, getHardModeError, getKeyStates } from "./words.mjs";

test("exact matches take priority over repeated misplaced letters", () => {
  assert.deepEqual(evaluateGuess("SHEEP", "PEACH"), ["absent", "present", "present", "absent", "present"]);
  assert.deepEqual(evaluateGuess("ALLEY", "APPLE"), ["correct", "present", "absent", "present", "absent"]);
});

test("keyboard retains the strongest state across guesses", () => {
  assert.equal(getKeyStates(["ALLEY", "LABEL"], "APPLE").L, "present");
  assert.equal(getKeyStates(["ALLEY", "APPLE"], "APPLE").L, "correct");
});

test("hard mode requires revealed letters and keeps correct letters in place", () => {
  assert.equal(getHardModeError("SHEET", ["AGENT"], "ALERT"), "Keep A in position 1.");
  assert.equal(getHardModeError("ABETS", ["AGENT"], "ALERT"), "Keep T in position 5.");
  assert.equal(getHardModeError("ALLOT", ["ALTER"], "ALERT"), "Use the revealed letter E.");
  assert.equal(getHardModeError("ALTER", ["AGENT"], "ALERT"), "Keep E in position 3.");
  assert.equal(getHardModeError("ALRET", ["ALTER"], "ALERT"), null);
  assert.equal(getHardModeError("ALERT", ["AGENT"], "ALERT"), null);
});

test("hard mode accumulates hints without overcounting repeated letters", () => {
  assert.equal(getHardModeError("ALERT", ["LLAMA"], "ALLOT"), "Use 2 copies of L.");
  assert.equal(getHardModeError("AXLES", ["ALLEY", "AMBLE"], "APPLE"), "Keep L in position 4.");
  assert.equal(getHardModeError("APPLE", ["ALLEY", "AMBLE"], "APPLE"), null);
  assert.equal(getHardModeError("APPLE", ["ALIEN", "ALBUM"], "APPLE"), null);
});
