# Survey Showdown: notes for Claude

This is a static, no-build party game (HTML/CSS/vanilla JS) for an office event, hosted on GitHub Pages. Read `HANDOVER.md` for the status, design decisions, Figma link and next steps.

## Conventions
- No frameworks, bundlers or npm dependencies. Keep it working when `index.html` is opened directly from disk (`file://`).
- Game content and settings live only in `data/questions.js` (`window.GAME_DATA`). Don't hard-code content elsewhere.
- Every state change goes through `commit()` in `js/game.js`. One-shot effects use `state.event`.
- Theme-specific styles stay scoped under `.theme-christmas` in `css/theme-christmas.css`.
- Keep the original name and look. Don't reproduce the TV show's name, logo or visual identity.

## Check changes
Serve with `python3 -m http.server 8765`, then open `host.html` and `board.html` in the same browser (or drive both with Playwright in one browser context) and play through a round. Check for console errors.
