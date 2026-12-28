import { test } from "node:test";
import assert from "node:assert/strict";
import { completeOneShot, createOneShotSession, getOneShotClue, oneShotElapsed, oneShotRemaining } from "./one-shot.mjs";
import { getOneShotSynonyms } from "./one-shot-synonyms.mjs";
import { evaluateGuess } from "./words.mjs";

test("the snapshot includes curated hints only for available answers", () => {
  assert.deepEqual(getOneShotSynonyms(["ANGRY", "APPLE"]), { ANGRY: "furious" });
  assert.throws(() => getOneShotSynonyms(["APPLE"]), /No curated One Shot synonyms/);
});

test("clues reveal exactly one correct and three misplaced letters", () => {
  const clue = getOneShotClue("APPLE", ["APPLE", "AMBLE", "BREAD", "STONE", "ALERT", "PUPPY", "PAPAS", "PLEAT", "PLANE"]);
  const states = evaluateGuess(clue, "APPLE");
  assert.equal(states.filter((state) => state === "correct").length, 1);
  assert.equal(states.filter((state) => state === "present").length, 3);
  assert.equal(clue, "PLANE");
  assert.equal(getOneShotClue("APPLE", ["APPLE", "AMBLE", "BREAD", "STONE", "ALERT", "PUPPY", "PAPAS", "PLEAT"]), null);
  assert.equal(getOneShotClue("APPLE", ["PUPAL"]), "PUPAL");
});

test("the countdown expires at two minutes", () => {
  const session = createOneShotSession(["APPLE", "STONE", "PLANE"], { APPLE: "fruit" }, 1000, () => 0);
  assert.equal(session.synonym, "fruit");
  assert.equal(oneShotElapsed(session.startedAt, 1000), 0);
  assert.equal(oneShotElapsed(session.startedAt, 120999), 119);
  assert.equal(oneShotElapsed(session.startedAt, 121000), 120);
  assert.equal(oneShotElapsed(session.startedAt, 200000), 120);
  assert.equal(oneShotRemaining(session.startedAt, 120999), 1);
  assert.equal(oneShotRemaining(session.startedAt, 121000), 0);
  assert.throws(() => createOneShotSession(["APPLE"], { APPLE: "fruit" }, 1000, () => 0), /No suitable One Shot clue/);
  assert.throws(() => createOneShotSession(["APPLE"], {}, 1000, () => 0), /No One Shot synonym/);
  const eligible = createOneShotSession(["STONE", "ETHOS"], { STONE: "rock" }, 1000, () => 0);
  assert.equal(eligible.answer, "STONE");
  assert.equal(eligible.synonym, "rock");
});

test("skips answers without a suitable clue", () => {
  const session = createOneShotSession(["APPLE", "STONE", "PLANE"], { APPLE: "fruit", STONE: "rock" }, 1000, () => 0.9);
  assert.equal(session.answer, "APPLE");
  assert.equal(session.clue, "PLANE");
  assert.throws(() => createOneShotSession(["APPLE", "STONE"], { APPLE: "fruit", STONE: "rock" }, 1000, () => 0), /No suitable One Shot clue/);
});

test("uses valid guess words when the answer list lacks a suitable clue", () => {
  const session = createOneShotSession(["STONE", "APPLE"], { STONE: "rock" }, 1000, () => 0, ["ETHOS"]);
  assert.equal(session.answer, "STONE");
  assert.equal(session.clue, "ETHOS");
  const preferred = createOneShotSession(["APPLE", "PLANE"], { APPLE: "fruit" }, 1000, () => 0, ["PUPAL"]);
  assert.equal(preferred.clue, "PLANE");
});

test("records wins, misses and expired guesses with their elapsed times", () => {
  const session = createOneShotSession(["APPLE", "STONE", "PLANE"], { APPLE: "fruit" }, 1000, () => 0);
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
