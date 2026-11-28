export function evaluateGuess(guess, answer) {
  const states = Array(5).fill("absent");
  const remaining = {};
  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) states[i] = "correct";
    else remaining[answer[i]] = (remaining[answer[i]] || 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (states[i] !== "correct" && remaining[guess[i]] > 0) {
      states[i] = "present";
      remaining[guess[i]]--;
    }
  }
  return states;
}

export function getKeyStates(guesses, answer) {
  const priority = { absent: 1, present: 2, correct: 3 };
  const keys = {};
  for (const guess of guesses) {
    const states = evaluateGuess(guess, answer);
    for (let i = 0; i < 5; i++) {
      if (!keys[guess[i]] || priority[states[i]] > priority[keys[guess[i]]]) keys[guess[i]] = states[i];
    }
  }
  return keys;
}
