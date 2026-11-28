# Little Word Club

A five-letter word game built with Next.js and Tailwind CSS, with answers from Datamuse.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Guess the word in six tries using your keyboard or the on-screen keys. Green means the letter is in the right spot, gold means it belongs elsewhere, and gray means it was not used in that position. Repeated letters are counted. Each five-letter guess is checked against Datamuse; unrecognized guesses turn muted red and do not use a turn. Delete clears the entire unrecognized guess. If the check fails, press Enter to retry. Datamuse's vocabulary is not a definitive dictionary and may include unusual words or omit valid ones. Each new game has a randomly selected answer rather than a shared daily puzzle.

Completed games and statistics are saved to the current browser's local storage. Clearing browser data clears your history; history is not shared across devices.

## Word API

The server requests five-character words from [Datamuse](https://www.datamuse.com/api/) and caches responses for up to a day. Answers are selected from alphabetic results with a frequency of at least five per million, but are not manually curated. Guess checks require an exact word match, not a spelling suggestion. Starting a game and checking guesses require access to Datamuse (or a cached response); if it is unavailable, the game offers a retry. Datamuse says an API key will be required starting February 1, 2027; consult its documentation for current limits, terms, and authentication changes.

Run `npm run lint`, `npm run build`, and `node --test src/app/*.test.mjs` to verify the app.
