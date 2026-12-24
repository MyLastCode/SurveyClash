# Handover: Survey Showdown (office survey party game)

Picking this up in VS Code with Claude Code? Start with: *"Read HANDOVER.md and CLAUDE.md, then help me with the next steps."*

## What this is

This is a survey-says party game for an office holiday event, in the same style as the TV game-show format but with its own name and look. It's a **static website** (plain HTML, CSS and JavaScript, with no build step or dependencies). It's meant to be hosted on **GitHub Pages** and run from one laptop connected to a projector.

## Current status

| Area | Status |
|---|---|
| Game board (projector view) | ✅ Done and tested in Chromium |
| Host console (host's laptop) | ✅ Done and tested |
| Two-window sync (board ↔ host) | ✅ Works (same browser only) |
| Main rounds, strikes, steal, bank, double/triple rounds | ✅ Done |
| Lightning (bonus) round with timer | ✅ Done |
| Winner screen + confetti | ✅ Done |
| Christmas theme (blurred winter scene, string lights, snow) | ✅ Done, blur increased at the user's request |
| Figma mockup of the themed board | ✅ Done (link below) |
| Pushed to GitHub / GitHub Pages | ✅ Live at https://mylastcode.github.io/SurveyClash/ (repo MyLastCode/SurveyClash). Full playthrough verified on the live site |
| Favicon | ✅ `favicon.svg` + PNG fallbacks (`favicon-32.png`, `apple-touch-icon.png`) |
| Multiple games (Game 1, Game 2, Final), each with its own state | ✅ `?game=<id>`; separate localStorage key and BroadcastChannel per game |
| Question pool dealt across games with no repeats | ✅ Seeded shuffle in `deal()` in `js/game.js` |
| 3 rounds + Lightning Round per game | ✅ Set by `multipliers` in `questions.js` |
| Real survey answers from coworkers | ✅ 9 general main-round questions (exactly enough) + 15 Fast Money questions: exactly enough, no repeats |

## Run it locally

- Easiest: double-click `index.html`, or
- From the project folder, run `python3 -m http.server 8765` and open http://localhost:8765, or
- Use the VS Code "Live Server" extension.

Open **Host Console** and click **Open Board ↗**. Both windows must be in the **same browser**.

## How the code is organized

```
index.html              Landing page (links to Board + Host Console)
board.html              Projector view
host.html               Host-only controls (shows all answers)
data/questions.js       ALL game content + settings (title, subtitle, theme, teams, rounds, lightning)
js/game.js              Engine: state, sync, actions, synthesized sounds, keyboard shortcuts
js/board.js             Board rendering, tile flips, strike overlay, timer, confetti
js/host.js              Host console UI
js/theme-christmas.js   Builds the holiday background (inline SVG art, string lights, snow on a canvas)
css/style.css           Base styles (colors in :root)
css/theme-christmas.css Theme overrides, scoped under body.theme-christmas
docs/                   README screenshots
```

### Key design decisions

- **Games:** `games` in `questions.js` lists the games. The page picks one with `?game=<id>` (default: the first). `js/game.js` builds `Game.DATA` for that game (its teams, its 3 rounds and its Lightning questions), so `board.js` and `host.js` only ever see one game.
- **Question pool:** `deal()` shuffles `pool` with `seed` and deals each game the next unused questions (all games' rounds first, then the Lightning Rounds from `lightningPool`, then leftover `pool` questions). Questions sharing an `id` count as one. Optional `perGame` gives each game a quota from a `group`; grouped questions never fill other spots. It depends only on `questions.js`, so separate computers get the same split. If the pool is short, it starts over but skips questions the same game already has, and the Host Console shows a warning.
- **State and sync:** each game's state is one JSON object in `localStorage` (key `survey-showdown-state-v2-<game id>`), on its own BroadcastChannel. Changes go out to other windows with `BroadcastChannel`, with the `storage` event as a fallback. Every change goes through `commit()` in `js/game.js`. One-time effects (sounds, the strike X, confetti) are sent as `state.event` with a unique id, so each window plays them only once.
- **Saved progress resets when the questions change:** the state stores a hash of `GAME_DATA`. Editing `questions.js` resets saved progress automatically.
- **Round navigation:** each round's board (reveals, strikes, award) is kept in `state.saved`, so moving between rounds never wipes one or lets a bank be awarded twice. Next/previous only move between the title and the rounds; round keys only work in the round phase.
- **Scoring:** each revealed answer is marked `"scored"` (counts toward the bank) or `"shown"` (revealed after the bank was awarded, so it adds nothing). The bank = the sum of scored points × the round's multiplier. When the bank is awarded, its value is frozen in `awardedPoints`, and **Undo** reverses it.
- **Sounds** are generated with the Web Audio API, so there are no audio files and no copyrighted audio. Browsers need one click on the board before sound can play.
- **Theme** is turned on with `theme: "christmas"` in `questions.js`, or `?theme=classic` / `?theme=christmas` in the URL. All theme CSS is scoped under `.theme-christmas`, so the classic look is untouched.
- **Board scaling:** the board is laid out on a fixed 1600×900 stage (sizes in px in the BOARD section of `css/style.css`). `fitBoard()` in `js/board.js` scales it with `--fit` to fit the window, keeping its proportions. The background scene, strike X and confetti still fill the whole window. When adding board styles, use px at the 1600×900 size, not vw/vh.
- **Blur levels** (CSS `filter`) in `css/theme-christmas.css`: far layer 11px, near layer (snowmen, trees, gifts) 6px, snow 1.2px, lights 0.9px. Panels use `backdrop-filter: blur(14px)` for the frosted-glass look.
- **Original branding:** the game is called "Survey Showdown" and has its own design. Don't copy the TV show's name, logo or look.

## Figma

**File:** https://www.figma.com/design/rQzBFytwb3v9Fj0dRcHbzh (page "Christmas Board")

- `Board – Round (Christmas)`: 1600×900, node `3:2`
- `Board – Title (Christmas)`: 1600×900, node `5:73`
- `Components` frame: `Answer Tile` variant set (Hidden / Revealed / Empty), `Score Card` and `Light Bulb`

The background is split into separate layers, each with its own blur: far layer 22, near layer 12, snow 2, lights 2. Figma blur values are roughly twice the CSS values, so they look the same.
**The Figma file is not connected to the code.** If design changes are made in Figma, copy them into the CSS or JS by hand.

## Next steps

1. **Put it on GitHub:** create a repo, run `git remote add origin …`, then `git push -u origin main`.
2. **Turn on GitHub Pages:** go to Settings → Pages → Deploy from branch → `main` / root. The README has the full steps.
3. **Replace the placeholder questions** in `data/questions.js` with real answers from a coworker survey. Each round has up to 8 answers, most popular first.
4. **Set team names** in `data/questions.js` (they can also be renamed live in the Host Console).
5. **Do a dry run on the actual projector** to check readability from the back of the room, sound, and full screen (press `F`).
6. Optional ideas, not started: a Lightning Round screen in Figma; a host setting to switch themes; a duplicate-answer flash on the board.

## Gotchas

- Board and host must be in the **same browser on the same computer**. Different devices don't sync, because there's no server.
- On a **public** GitHub Pages site, anyone with the link can read `data/questions.js`, answers included. Don't share the URL with players before the game. A private repo with Pages needs a paid GitHub plan.
- If the board looks stuck on an old game, click **Reset game** in the Host Console.
- Fonts load from Google Fonts, with system fonts as a fallback when offline.

## How it was verified

The game was tested with automated Playwright runs in headless Chromium at 1600×900. The tests covered: syncing between host and board, reveal, strike and three-strike overlay, awarding the bank (bank 47 → team score 47), reveal remaining, keyboard shortcuts on the board, entering Lightning Round answers, the timer, the winner screen, and the Christmas theme in every phase. No console errors appeared. It has **not** yet been tested on Safari/Firefox or on a real projector.
