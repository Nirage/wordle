import { evaluateGuess } from "./words.mjs";

export const ONE_SHOT_LIMIT_SECONDS = 120;

export function getOneShotClue(answer, words, start = 0) {
  for (let offset = 0; offset < words.length; offset++) {
    const word = words[(start + offset) % words.length];
    if (word === answer) continue;
    const states = evaluateGuess(word, answer);
    const correct = states.filter((state) => state === "correct").length;
    const present = states.filter((state) => state === "present").length;
    if (correct === 1 && present === 3) return word;
  }
  return null;
}

export function createOneShotSession(answers, synonyms, now = Date.now(), random = Math.random, clueWords = answers) {
  const eligible = answers.filter((answer) => synonyms[answer]);
  if (!eligible.length) throw new Error("No One Shot synonym is available.");
  const start = Math.floor(random() * eligible.length);
  const clueStart = random();
  for (let offset = 0; offset < eligible.length; offset++) {
    const answer = eligible[(start + offset) % eligible.length];
    const clue = getOneShotClue(answer, answers, Math.floor(clueStart * answers.length)) ||
      getOneShotClue(answer, clueWords, Math.floor(clueStart * clueWords.length));
    if (clue) return { id: `${now}-${random().toString(36).slice(2)}`, answer, clue, synonym: synonyms[answer], startedAt: now };
  }
  throw new Error("No suitable One Shot clue is available.");
}

export function oneShotElapsed(startedAt, now) {
  return Math.min(ONE_SHOT_LIMIT_SECONDS, Math.max(0, Math.floor((now - startedAt) / 1000)));
}

export function oneShotRemaining(startedAt, now = Date.now()) {
  return Math.min(ONE_SHOT_LIMIT_SECONDS, Math.max(0, Math.ceil((startedAt + ONE_SHOT_LIMIT_SECONDS * 1000 - now) / 1000)));
}

export function completeOneShot(session, guess, now) {
  const elapsedSeconds = oneShotElapsed(session.startedAt, now);
  const acceptedGuess = elapsedSeconds < ONE_SHOT_LIMIT_SECONDS ? guess : null;
  return {
    ...session,
    guess: acceptedGuess,
    result: {
      id: session.id,
      date: new Date(acceptedGuess === null ? session.startedAt + ONE_SHOT_LIMIT_SECONDS * 1000 : now).toISOString(),
      word: session.answer,
      won: acceptedGuess === session.answer,
      attempts: acceptedGuess === null ? 0 : 1,
      mode: "one-shot",
      elapsedSeconds: acceptedGuess === null ? ONE_SHOT_LIMIT_SECONDS : elapsedSeconds,
    },
  };
}

