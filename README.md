# Survey Showdown 🎤

A survey-says party game for the office: two teams guess the most popular answers to survey questions.
It's a static website (plain HTML/CSS/JS, no build step), so it runs straight from **GitHub Pages**, or offline by double-clicking `index.html`.

| Game Board (projector, Christmas theme) | Host Console (your laptop) |
|---|---|
| ![Board](docs/board.png) | ![Host](docs/host.png) |

## Project structure

```
index.html          Landing page: links to the Board and the Host Console
board.html          What the audience sees (projector / TV)
host.html           Host-only controls with every answer visible
data/questions.js   ← EDIT THIS: title, games and teams, question pool, lightning settings
js/game.js          Game engine: state, syncing between windows, sounds, shortcuts
js/board.js         Board rendering and animations
js/host.js          Host Console controls
css/style.css       All styling (colors are in :root at the top)
```

## How the event flows

There are three games, listed on the landing page: **Game 1**, **Game 2** and the **Final**.
Each game has its own Host Console and Board (`host.html?game=1`, `board.html?game=2`, `?game=final`) and its own scores and saved progress,
so Game 1 and Game 2 can run **at the same time**, on two computers or side by side on one. The two winners then play the Final.
The Final's Host Console has a **Use the winners of the other games** button that fills in their team names (when those games ran in the same browser).

Every game takes different questions from the shared **question pool**, so no question shows up twice.

## How each game flows

1. **Title screen**: teams are introduced.
2. **3 survey rounds** (normal, double and triple points by default):
   - **Face-off:** one player from each team buzzes in. The higher answer wins, and that team chooses to play or pass.
   - **Play:** the team in control guesses until they clear the board or get **3 strikes**.
   - **Steal:** after 3 strikes, the other team gets one guess. If it's right, they take the bank.
   - Award the bank, reveal the leftover answers, and move on to the next round.
3. **Lightning Round**: two players from the winning team each answer 5 quick questions against the clock (20s / 25s). Player 1's answers are hidden while Player 2 plays. Reach **200** points combined to win.
4. **Winner screen** with confetti. In Game 1 and Game 2 it says the winner is heading to the Final.

## Running it on game day

1. Open the site, pick a game, open its **Host Console** on your laptop and click **Open Board ↗**. Do the same for the other game on its own computer (or in another pair of windows).
2. Drag the Board window onto the projector screen, then click **Click to start**. That turns on sound and switches the Board to full screen. Press **F** or double-click to switch full screen on or off. The Board scales to fit any screen size or shape.
3. Run everything from the Host Console. The Board updates instantly.

> Both windows must be in the **same browser on the same computer**. They sync with your browser's local storage, so no server or internet connection is needed during play.
> Only have one screen? Open just the Board and use the keyboard shortcuts.

Progress is saved automatically, so you won't lose the game if you refresh. Use **Reset game** in the Host Console to start over.

### Keyboard shortcuts (Board or Host)

| Key | Action |
|---|---|
| `1`–`8` | Reveal / hide answer |
| `X` | Strike (counts toward 3) |
| `B` | Single big ✕ (face-off miss or failed steal, doesn't count) |
| `C` | Clear strikes |
| `R` | Reveal remaining answers (no points) |
| `[` / `]` | Award bank to left / right team |
| `→` or `N` / `←` | Next / previous round. Each round keeps its board, so going back loses nothing |
| `Q` | Show / hide the question on the board |
| `F` / double-click | Full screen on/off (Board). The Host Console has a ⛶ Full screen button |

The answer, strike and award keys only work during a round. On the title, Lightning and winner screens they do nothing, and so do `→`/`←` (use the Host Console tabs), so a stray key press can't disturb the board.

## Christmas theme

The board ships with a holiday theme: a blurred winter scene (snowmen, trees, presents and a moonlit sky) behind
frosted-glass panels, twinkling string lights across the top and falling snow.

- Switch it off by setting `theme: "classic"` in `data/questions.js`, or preview either look by adding `?theme=classic` or `?theme=christmas` to the board's URL.
- Change the line under the title with `subtitle` (for example `"Holiday Edition"`, or `""` for none).
- The artwork is drawn in `js/theme-christmas.js` and styled in `css/theme-christmas.css`, so there are no image files to manage.

## Customizing questions

Edit `data/questions.js`. Put every survey question in `pool`:

```js
pool: [
  {
    question: "Name something people do during a boring meeting.",
    answers: [                // up to 8, most popular first
      { text: "Check their phone", points: 32 },
      { text: "Doodle", points: 20 },
    ],
  },
  // ...
],
```

- The pool is shuffled with `seed` and dealt out: each game takes the next unused questions. Change `seed` to deal a different set, and keep it the same on every computer on game day.
- Put Fast Money (Lightning Round) questions in `lightningPool`. Any Lightning spots they don't fill use main-pool questions no game is using.
- For no repeats, you need **24** questions in total (3 games × (3 rounds + 5 lightning)), with at least 9 in `pool`.
- Optional: tag questions with a `group` (e.g. `group: "work"`) and set `perGame: { work: 1 }` to give every game exactly one of them, in a random round.
- Give two questions the same `id` if they're basically the same survey, and only one of them will be used.
- If there aren't enough, questions are reused between games (never inside one game) and the Host Console shows a warning.
- `multipliers: [1, 2, 3]` sets the point multiplier for each round, and the number of rounds.
- `games` sets each game's name and starting team names.

**Tip:** send your coworkers a quick anonymous survey (Google Forms or Microsoft Forms) a week before and use their real answers.

## Hosting on GitHub Pages

1. Create a new repository on GitHub (for example `survey-showdown`) and push this folder to it:
   ```bash
   git remote add origin https://github.com/<your-username>/survey-showdown.git
   git push -u origin main
   ```
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose **main** and **/ (root)**, then click **Save**.
4. After about a minute your game is live at `https://<your-username>.github.io/survey-showdown/`.

> Heads-up: a public GitHub Pages site means anyone with the link can see `data/questions.js`, answers included. Don't share the URL with players before the game!
