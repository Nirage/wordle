# Little Word Club

A five-letter word game built with Next.js and Tailwind CSS, with answers from Datamuse.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Guess the word in six tries using your keyboard or the on-screen keys. On mobile, tap the squares to open your device's keyboard. Green means the letter is in the right spot, gold means it belongs elsewhere, and gray means it was not used in that position. Repeated letters are counted. Each five-letter guess is checked against a Datamuse word list generated at build time; unrecognized guesses turn muted red and do not use a turn. Delete clears the entire unrecognized guess. Datamuse's vocabulary is not a definitive dictionary and may include unusual words or omit valid ones. Each new game has a randomly selected answer rather than a shared daily puzzle.

After a game, the app looks up the answer's definitions and parts of speech from the [Free Dictionary API](https://dictionaryapi.dev/), with source and licence links shown alongside them. The lookup sends the answer to that service; definitions may be unavailable or unsuitable for children.

Completed games and statistics appear in the progress panel and are saved to the current browser's local storage. Clearing browser data clears your history; history is not shared across devices.

Use **Sign in** above the game to create an email/password account, sign in, reset a password, or sign out. Authentication uses Firebase; accounts do not yet back up or sync game history, and signing in or out does not change the results saved in this browser. Enable the Email/Password provider in Firebase Authentication and configure authorised domains for any email action links. Firebase Analytics is not enabled by the app.

The vocabulary card teaches a separate word with a simple meaning and example. Its curated list contains 1,000 words and advances at midnight UTC and after each completed game, win or loss. The selection uses the number of games saved in this browser, so it persists on reload and may differ between players. It wraps after 1,000 advances and is not the answer to the five-letter game. At three completed games every day, the rotation takes about 250 days because it also advances once per day.

## Word API

`npm run dev` and `npm run build` first generate a local snapshot of five-letter words from [Datamuse](https://www.datamuse.com/api/). Answers are selected from frequent alphabetic results but are not manually curated. Guesses are matched exactly against the generated list, not live API suggestions. The list is refreshed on each build; running the game does not contact Datamuse. The build requires network access and fails if the list cannot be generated. Datamuse says an API key will be required starting February 1, 2027; its authentication changes may require updating the generator.

## GitHub Pages

1. Push the project to GitHub and select **Settings → Pages → Build and deployment → Source → GitHub Actions**.
2. Push to `main` or run the **Deploy to GitHub Pages** workflow manually. The workflow builds a static export and deploys `out/`.
3. Open the URL shown in the workflow's deployment step. Repository sites use `https://OWNER.github.io/REPOSITORY/` by default; a configured custom domain such as `wordle.nirage.co.uk` uses the domain root.

The workflow gets the base path from GitHub Pages when it builds. After changing the Pages custom domain, rerun the workflow to rebuild the app with the right asset paths. Each deployment refreshes the word list; no app server is needed to serve it. Results stay in the browser for that site and are not transferred from localhost or another domain.

Run `npm run lint`, `npm run build`, and `node --test src/app/*.test.mjs` to verify the app.
