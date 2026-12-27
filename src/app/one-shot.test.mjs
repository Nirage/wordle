import { test } from "node:test";
import assert from "node:assert/strict";
import { completeOneShot, createOneShotSession, getOneShotClue, oneShotElapsed, oneShotRemaining } from "./one-shot.mjs";
import { getOneShotSynonyms } from "./one-shot-synonyms.mjs";
import { evaluateGuess } from "./words.mjs";

test("the snapshot includes curated hints only for available answers", () => {
  assert.deepEqual(getOneShotSynonyms(["ANGRY", "APPLE"]), { ANGRY: "furious" });
  assert.throws(() => getOneShotSynonyms(["APPLE"]), /No curated One Shot synonyms/);
});

test("clues reveal exactly one correct and one misplaced letter", () => {
  const clue = getOneShotClue("APPLE", ["APPLE", "AMBLE", "BREAD", "STONE", "PLANE", "ACRES"]);
  const states = evaluateGuess(clue, "APPLE");
  assert.equal(states.filter((state) => state === "correct").length, 1);
  assert.equal(states.filter((state) => state === "present").length, 1);
  assert.equal(clue, "ACRES");
  assert.equal(getOneShotClue("APPLE", ["APPLE", "AMBLE", "BREAD", "STONE", "PLANE"]), null);
});

test("the countdown expires at two minutes", () => {
  const session = createOneShotSession(["APPLE", "STONE", "ACRES", "ABOUT"], { APPLE: "fruit" }, 1000, () => 0);
  assert.equal(session.synonym, "fruit");
  assert.equal(oneShotElapsed(session.startedAt, 1000), 0);
  assert.equal(oneShotElapsed(session.startedAt, 120999), 119);
  assert.equal(oneShotElapsed(session.startedAt, 121000), 120);
  assert.equal(oneShotElapsed(session.startedAt, 200000), 120);
  assert.equal(oneShotRemaining(session.startedAt, 120999), 1);
  assert.equal(oneShotRemaining(session.startedAt, 121000), 0);
  assert.throws(() => createOneShotSession(["APPLE"], { APPLE: "fruit" }, 1000, () => 0), /No suitable One Shot clue/);
  assert.throws(() => createOneShotSession(["APPLE"], {}, 1000, () => 0), /No One Shot synonym/);
  const eligible = createOneShotSession(["APPLE", "STONE", "ABOUT"], { STONE: "rock" }, 1000, () => 0);
  assert.equal(eligible.answer, "STONE");
  assert.equal(eligible.synonym, "rock");
});

test("skips answers without a suitable clue", () => {
  const session = createOneShotSession(["APPLE", "STONE", "ACRES"], { APPLE: "fruit", STONE: "rock" }, 1000, () => 0.9);
  assert.equal(session.answer, "APPLE");
  assert.equal(session.clue, "ACRES");
  assert.throws(() => createOneShotSession(["APPLE", "STONE"], { APPLE: "fruit", STONE: "rock" }, 1000, () => 0), /No suitable One Shot clue/);
});

test("records wins, misses and expired guesses with their elapsed times", () => {
  const session = createOneShotSession(["APPLE", "STONE", "ACRES"], { APPLE: "fruit" }, 1000, () => 0);
  const win = completeOneShot(session, "APPLE", 42500);
  assert.equal(win.result.won, true);
  assert.equal(win.result.attempts, 1);
  assert.equal(win.result.elapsedSeconds, 41);
  const miss = completeOneShot(session, "STONE", 5000);
  assert.equal(miss.result.won, false);
  assert.equal(miss.result.attempts, 1);
  const timeout = completeOneShot(session, "APPLE", 121000);
  assert.equal(timeout.guess, null);
  assert.equal(timeout.result.won, false);
  assert.equal(timeout.result.attempts, 0);
  assert.equal(timeout.result.elapsedSeconds, 120);
  assert.equal(timeout.result.date, new Date(121000).toISOString());
});
