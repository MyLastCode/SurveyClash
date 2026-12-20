/*
 * ============================================================
 *  GAME CONTENT — edit this file to make the game your own.
 * ============================================================
 *
 *  - title:       Shown on the board.
 *  - subtitle:    Optional smaller line under the title (leave "" for none).
 *  - theme:       "christmas" (snowy holiday scene) or "classic" (plain).
 *
 *  - games:       The games you can run. Each one has its own Host Console and
 *                 Board, and its own scores and saved progress, so Game 1 and
 *                 Game 2 can run at the same time without affecting each other.
 *                 The last game is the final between the two winners.
 *        id       Used in the page address (host.html?game=1). Keep it short.
 *        name     Shown on the board and in the Host Console.
 *        teams    Starting team names (can be renamed live in the Host Console).
 *        final    true for the final game: its Host Console gets a button that
 *                 copies in the winners of the other games.
 *
 *  - multipliers: One entry per round, so this also sets how many rounds each
 *                 game has. 1 = normal, 2 = double points, 3 = triple points.
 *
 *  - lightning:   The two-player bonus round at the end of every game.
 *        target      Points the two players need to reach together to win.
 *        seconds     Timer lengths for player 1 and player 2.
 *        questions   How many questions each Lightning Round uses.
 *
 *  - seed:        Decides how the pool is shuffled and dealt out. Every game
 *                 gets different questions, and no question is used twice.
 *                 Change the seed (any word) to deal a different set.
 *                 Keep it the same on every computer you use on game day.
 *
 *  - pool:        ALL the survey questions. Each question has:
 *        question    The survey question the host reads.
 *        answers     Up to 8 answers, ordered from most to least popular.
 *                    `points` = how many people (out of ~100) gave that answer.
 *
 *  - lightningPool (optional): questions only for Lightning Rounds. If you
 *                 leave it out, Lightning Round questions come from `pool` too.
 *
 *  How many questions you need, with no repeats (3 games, 3 rounds, 5 lightning):
 *     one shared pool:            3 × (3 + 5) = 24 questions in `pool`
 *     with a lightningPool:       9 in `pool` and 15 in `lightningPool`
 *  If there aren't enough, questions are reused and the Host Console warns you.
 *
 *  After editing, refresh the pages. If you change the questions mid-game,
 *  the saved game progress resets automatically.
 */
window.GAME_DATA = {
  title: "Survey Showdown",
  subtitle: "Holiday Edition",
  theme: "christmas",

  games: [
    { id: "1", name: "Game 1", teams: ["Team Coffee", "Team Donuts"] },
    { id: "2", name: "Game 2", teams: ["Team Cocoa", "Team Cookies"] },
    { id: "final", name: "Final", teams: ["Game 1 Winner", "Game 2 Winner"], final: true },
  ],

  multipliers: [1, 2, 3],

  lightning: {
    target: 200,
    seconds: [20, 25],
    questions: 5,
  },

  seed: "holiday-2026",

  // ↓↓↓ PLACEHOLDER QUESTIONS: replace with your own survey pool ↓↓↓
  pool: [
    {
      question: "Name something people do during a boring meeting.",
      answers: [
        { text: "Check their phone", points: 32 },
        { text: "Doodle", points: 20 },
        { text: "Daydream", points: 15 },
        { text: "Answer emails", points: 12 },
        { text: "Snack", points: 8 },
        { text: "Fall asleep", points: 6 },
        { text: "Nod along", points: 4 },
      ],
    },
    {
      question: "Name something you'd find in an office break room.",
      answers: [
        { text: "Coffee maker", points: 35 },
        { text: "Microwave", points: 25 },
        { text: "Fridge", points: 18 },
        { text: "Snacks / donuts", points: 10 },
        { text: "Water cooler", points: 7 },
        { text: "Dirty dishes", points: 5 },
      ],
    },
    {
      question: "Name a reason someone might be late to work.",
      answers: [
        { text: "Traffic", points: 38 },
        { text: "Overslept", points: 24 },
        { text: "Kids", points: 12 },
        { text: "Car trouble", points: 10 },
        { text: "Weather", points: 8 },
        { text: "Coffee run", points: 5 },
        { text: "Doctor's appointment", points: 3 },
      ],
    },
    {
      question: "Name an excuse for not answering an email.",
      answers: [
        { text: "Never got it", points: 30 },
        { text: "Went to spam", points: 25 },
        { text: "Was on vacation", points: 15 },
        { text: "Too busy", points: 12 },
        { text: "Forgot", points: 10 },
        { text: "Thought I replied", points: 8 },
      ],
    },
    {
      question: "Name something people keep on their desk.",
      answers: [
        { text: "Photos", points: 30 },
        { text: "Plant", points: 22 },
        { text: "Coffee mug", points: 18 },
        { text: "Sticky notes", points: 12 },
        { text: "Snacks", points: 8 },
        { text: "Stress ball", points: 5 },
        { text: "Calendar", points: 3 },
        { text: "Desk toy", points: 2 },
      ],
    },
    {
      question: "Name the day of the week people dread most.",
      answers: [
        { text: "Monday", points: 70 },
        { text: "Tuesday", points: 10 },
        { text: "Friday", points: 8 },
        { text: "Sunday", points: 7 },
        { text: "Wednesday", points: 5 },
      ],
    },
    {
      question: "Name something people bring to an office potluck.",
      answers: [
        { text: "Chips", points: 25 },
        { text: "Cookies", points: 22 },
        { text: "Salad", points: 18 },
        { text: "Casserole", points: 15 },
        { text: "Dip", points: 12 },
        { text: "Soda", points: 8 },
      ],
    },
    {
      question: "Name a popular coffee order.",
      answers: [
        { text: "Latte", points: 35 },
        { text: "Black", points: 25 },
        { text: "Cappuccino", points: 15 },
        { text: "Iced coffee", points: 12 },
        { text: "Mocha", points: 8 },
        { text: "Americano", points: 5 },
      ],
    },
    {
      question: "Name something in the office that always seems to break.",
      answers: [
        { text: "Printer", points: 48 },
        { text: "Coffee machine", points: 20 },
        { text: "Wi-Fi", points: 15 },
        { text: "Copier", points: 8 },
        { text: "Elevator", points: 5 },
        { text: "Chair", points: 4 },
      ],
    },
    {
      question: "Name something people do on their lunch break.",
      answers: [
        { text: "Eat", points: 40 },
        { text: "Go for a walk", points: 18 },
        { text: "Scroll their phone", points: 15 },
        { text: "Run errands", points: 12 },
        { text: "Nap", points: 8 },
        { text: "Hit the gym", points: 7 },
      ],
    },
  ],

  // Optional: questions only for Lightning Rounds (same format as `pool`).
  // lightningPool: [ ... ],
};
