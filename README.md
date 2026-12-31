# Little Word Club

A five-letter word game built with Next.js and Tailwind CSS, with answers from Datamuse.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Guess the word in six tries using your keyboard or the on-screen keys. On mobile, tap the squares to open your device's keyboard. Green means the letter is in the right spot, gold means it belongs elsewhere, and gray means it was not used in that position. Repeated letters are counted. Each five-letter guess is checked against a Datamuse word list generated at build time; unrecognized guesses turn muted red and do not use a turn. Delete clears the entire unrecognized guess. Datamuse's vocabulary is not a definitive dictionary and may include unusual words or omit valid ones. Each new game has a randomly selected answer rather than a shared daily puzzle.

Select the original green four-tile icon for Standard or its warm-coloured variant with a white flame for Hard in the left-hand game bar. All three modes use this same tile-grid design in navigation, history filters, and result rows, with different colours and symbols to distinguish them. In Hard mode, every guess must reuse all green and gold letters revealed so far, including repeated letters, and keep green letters in their revealed positions. Gold letters may be reused in any position. An invalid hard-mode guess does not use a turn. Switching modes starts a new game, with confirmation before an unfinished game is discarded. Both modes share the same history and overall statistics, with separate win and loss counts by mode. Games saved before mode tracking are counted as Standard.

Select the blue four-tile icon marked **1** for One Shot. A pre-filled clue reveals exactly one green letter and three gold letters, and a synonym gives an additional hint. Only valid guess words with a curated synonym and a suitable clue are used as answers in this mode; this larger pool does not change Standard or Hard answers. Hints may still have more than one possible answer. The clue uses another eligible One Shot answer when possible, or another valid guess word otherwise. You have one valid guess and two minutes; the timer starts when the clues appear, and an expired game counts as a loss. The elapsed time is shown in history and synced for signed-in users. Reloading discards an unfinished game; switching modes asks for confirmation first. Like other results, the timer is client-reported and is not cheat-proof.

Each mode has a shareable route: `/` for Standard, `/hard/` for Hard, and `/one-shot/` for One Shot; `/leaderboard/` opens the leaderboard. All four routes render variants of the shared `Home` component. In-page navigation updates the URL without a document reload. Opening the leaderboard preserves the active game, typed letters, account control, and progress filters; **Back to game** returns to that game. Switching to a different mode still asks before discarding an unfinished game. One Shot's timer continues while viewing rankings and still records a loss on expiry. Browser back/forward restores the corresponding view. On a GitHub Pages repository site, these routes follow the repository base path. Opening a route in a new tab or reloading starts a new game; saved results are unchanged.

All game modes and the leaderboard share a footer with the little word club branding and **Theme** toggle. It sits at the bottom of the viewport on short pages and follows the content on longer pages without covering it. Choose White, Dark gray, Rainbow, Minecraft-inspired block world, Stick War Saga-inspired strategy, or Shure. The Shure theme has a green-glowing light and a black shadow beam behind it, following the same route at a five-degree angle with a half-second delay, including the trails and pauses at each edge. Both beams stay still when reduced motion is enabled. The game-inspired landscapes and icons are original artwork, not official game assets; the Shure toggle uses the provided Shure logo. Your choice is saved in this browser when storage is available.

**Word to explore** shows a theme-matched skeleton for the word, definition, and example while authentication and game-history sync settle, rather than briefly displaying a word based on an empty history. The skeleton respects reduced motion and announces loading to screen readers. If cloud sync fails, the word uses the available local history; authentication or history-storage failures show an explicit unavailable message.

After a game, the app looks up the answer's definitions and parts of speech from the [Free Dictionary API](https://dictionaryapi.dev/), with source and licence links shown alongside them. The lookup sends the answer to that service; definitions may be unavailable or unsuitable for children.

Completed games and statistics appear in the progress panel. Select a mode record to filter the game history; select it again or choose **Show all** to clear the filter. The total games played and overall statistics always include all modes. When signed out, results are saved in the current browser. Signed-in results are cached per account and synced to Cloudflare D1 across devices. The first account to sign in on a browser automatically imports the existing local history; that local copy is retained. Results created while signed out after the initial import stay local. Clearing browser data removes local and unsynced results.

Use **Sign in** above the game to create an email/password account, sign in with email/password or Google, reset a password, or sign out. The account panel overlays the page columns; **Continue with game** closes it and returns focus to the account control. Existing users should sign in with their existing method first and select **Link a Google account** to keep the same account and game history. A Google account already linked to another account cannot be linked; sign in with it to access its history. Google sign-in opens a pop-up, so allow pop-ups if your browser blocks it.

Select **Leaderboard** beside the account button to see all-time rankings for Wordle, Hard, One Shot, and overall. On desktop, leaderboard information and your profile appear on the left, rankings in the middle, and the same personal progress and filterable game history as the game pages on the right. The columns stack on smaller screens. Only signed-in users can view the rankings. Joining is optional: choose a unique nickname to share your aggregate results with other signed-in players, or leave at any time to remove your profile from every ranking. Choose a nickname that does not identify you. Only synced results count; guest or pending results do not appear until synced. Each ranking requires at least five games in that category (overall combines all modes). Players are sorted by exact win rate, then wins; equal scores share a rank, and the next rank is skipped. Displayed percentages are rounded. The top three ranks are highlighted. Results are client-reported and are not cheat-proof.

The shared [`src/components/leaderboard-panel.js`](src/components/leaderboard-panel.js) stays mounted between views and supplies the account profile, avoiding duplicate profile requests and result re-syncs when navigating. Rankings load after result sync, refresh after profile changes or further result syncs, and can be updated using **Refresh rankings**. Account changes clear the previous player's leaderboard state.

Choose from 18 original illustrated player badges inspired by White, Dark, Rainbow, Block, Strategy, and Shure (three per theme), with layered shading, expressive characters, and game-inspired details. The inline SVG artwork stays sharp in both the picker and compact account/ranking icons; refreshed artwork preserves existing avatar selections. Pick one when joining, or change it under your leaderboard profile afterward; changes save automatically and appear beside your nickname in every ranking. Existing profiles start with Little Sprout; profiles with no saved avatar or the default avatar are prompted to personalise their profile. The chooser remains visible while loading or if loading fails, but is disabled until profile data is available. Once joined, the nickname form is hidden; the avatar picker and **Leave leaderboard** remain. Leaving removes the public profile and restores the join form.

Authentication uses Firebase; email verification is not currently required for password accounts. In Firebase Authentication, enable the Email/Password and Google providers, configure the Google provider's support email, and add the site's domain to the authorised domains. Configure authorised domains for email action links too. Firebase Analytics is not enabled by the app. If sync fails, the app retains pending results locally and offers a retry; do not clear browser data until they are synced.

[`src/components/auth-provider.js`](src/components/auth-provider.js) owns one Firebase authentication listener in the root layout. The account control and results hook consume the same user/loading/error state. Result hydration and cloud requests remain account-scoped; previous users' history is hidden immediately when authentication changes.

[`src/components/game-board.js`](src/components/game-board.js) owns guesses, keyboard input, validation, and game sessions, keeping typing updates out of the surrounding header, vocabulary, progress, and leaderboard panels. Its ref exposes only `changeMode` so shared navigation can retain unfinished-game checks without moving hot state back into `Home`. [`src/components/one-shot-timer.js`](src/components/one-shot-timer.js) owns countdown ticks and reports expiry to the board, so each tick updates only the timer. The board stays mounted when rankings are shown, and the timer continues to run.

SWR is not currently needed: the mounted leaderboard already reuses its response across view changes, while results use a persistent pending-sync queue. A future query cache should use account-scoped keys and preserve that queue rather than replacing it.

The vocabulary card teaches a separate word with a simple meaning and example. Its curated list contains 1,000 words and advances at midnight UTC and after each completed game, win or loss. The selection uses the number of games saved in this browser, so it persists on reload and may differ between players. It wraps after 1,000 advances and is not the answer to the five-letter game. At three completed games every day, the rotation takes about 250 days because it also advances once per day.

## Component organisation

All UI components live in [`src/components/`](src/components/), including the shared [`Home`](src/components/home.js) shell. The `page.js` files under [`src/app/`](src/app/) are thin route wrappers; the root layout, styles, hooks, game helpers, and their tests remain there.

## Shared navigation

[`src/components/left-nav.js`](src/components/left-nav.js) provides the sticky game-mode rail on all game pages and the leaderboard. Pass `activeMode` and `disabled` to reflect game state, and optionally `onModeChange` to handle in-page mode switching and confirmation. Without a callback, the links navigate to the corresponding game routes.

## Shared header

[`src/components/header.js`](src/components/header.js) provides the themed header and persistent account control on all game pages and the leaderboard. The default game layout includes the centered title and Leaderboard link; pass `onLeaderboardClick` for in-page navigation. Pass `leaderboard` for the Back to game layout, with `backHref` and `onBackClick` to return to the preserved mode. Links respect the GitHub Pages base path and retain normal modified-click/new-tab behaviour.

The account button shows the signed-in player's leaderboard nickname and avatar when a profile exists, otherwise My Account; guests see Sign in. Pass `accountProfile` when profile data is already available (including `null` for no profile) to avoid another request and reflect nickname/avatar changes immediately. Without it, the account control loads the current user's profile and cancels outdated requests when accounts change. Email and account-dialog behaviour are unchanged.

## Shared dialog

[`src/components/dialog.js`](src/components/dialog.js) provides the themed, document-level popup shell. Pass `open`, an accessible `label`, `onClose`, and the popup content as `children`; `closeLabel` optionally customises the Close button text. Start closed when server rendering and open it from a client interaction. The caller manages open state and restores focus to its trigger, as the account control does.

## Word API

`npm run dev` and `npm run build` first generate a local snapshot of five-letter words from [Datamuse](https://www.datamuse.com/api/) and include curated One Shot synonym hints for matching valid guesses. Standard and Hard answers are selected from frequent alphabetic results but are not manually curated. Guesses are matched exactly against the generated list, not live API suggestions. The list is refreshed on each build; running the game does not contact Datamuse. The build requires network access and fails if the list cannot be generated or has no valid guesses with curated hints. Datamuse says an API key will be required starting February 1, 2027; its authentication changes may require updating the generator.

## GitHub Pages

1. Push the project to GitHub and select **Settings → Pages → Build and deployment → Source → GitHub Actions**.
2. Push to `main` or run the **Deploy to GitHub Pages** workflow manually. The workflow builds a static export and deploys `out/`.
3. Open the URL shown in the workflow's deployment step. Repository sites use `https://OWNER.github.io/REPOSITORY/` by default; a configured custom domain such as `wordle.nirage.co.uk` uses the domain root.

The workflow gets the base path from GitHub Pages when it builds. After changing the Pages custom domain, rerun the workflow to rebuild the app with the right asset paths. Each deployment refreshes the word list; no app server is needed to serve it. Browser-only results are not transferred from localhost or another domain.

## Cloudflare results service

The site remains on GitHub Pages. Before deploying the updated frontend:

1. In Cloudflare, open the D1 database bound to `wordle-api` and select **Console**. For a new database, run `worker/schema.sql`. For an existing database created before mode tracking, first run `worker/add-game-mode.sql` once; existing results will be marked Standard. If One Shot is not installed, run `worker/add-one-shot.sql`. For every existing database, run `worker/add-leaderboard.sql` to add opt-in profiles, then run `worker/add-profile-avatar.sql` once to add avatars. Do not run the avatar migration on a fresh database created with the current schema.
2. Open **Workers & Pages → wordle-api → Edit code**, replace the starter code with `worker/index.js`, add `worker/avatars.mjs` as a module named `avatars.mjs` alongside the entry module, and deploy. This shared catalog defines the same allowed avatars for the Worker and frontend. Keep the existing D1 binding named `DB`.
3. Confirm the Worker URL in `src/app/use-results.js` matches the deployed Worker. The Worker allows requests from `https://wordle.nirage.co.uk` and `http://localhost:3000`; update the allowed origins if the site moves.
4. Deploy the frontend through GitHub Pages, then sign in and test saving and retrieving a game on another device. Test joining, changing avatars, reloading to confirm the selection persists, and leaving the leaderboard with a second signed-in account.

Deploy the database change and Worker before the frontend. The updated frontend keeps results pending and reports a sync error if the Worker does not yet support One Shot.

The Worker sends each Firebase ID token to Firebase's account lookup endpoint over HTTPS and checks the project and user claims before accessing results or leaderboard data. Only opted-in nicknames, avatar choices, and aggregate scores are sent to signed-in leaderboard viewers, never account IDs or email addresses. D1 is accessible only through its Worker binding; the browser never connects directly to the database. Results are client-reported and are not cheat-proof.

Run `npm run lint`, `npm run build`, and `node --test src/app/*.test.mjs worker/*.test.mjs` to verify the app.
