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
 *  - pool:        The main-round survey questions. Each question has:
 *        question    The survey question the host reads.
 *        answers     Up to 8 answers, ordered from most to least popular.
 *                    `points` = how many people (out of ~100) gave that answer.
 *
 *  - lightningPool (optional): Fast Money questions, only for Lightning Rounds.
 *                 Any spots they don't fill use main-pool questions no game is using.
 *
 *  - group (optional, on a pool question) + perGame: e.g. tag the store questions
 *                 group: "walmart" and set perGame: { walmart: 1 } so every game
 *                 gets exactly one of them, in a random round.
 *
 *  - id (optional, on any question): give two questions the same id when they're
 *                 basically the same question. Only one of them will be used.
 *
 *  How many questions you need, with no repeats (3 games, 3 rounds, 5 lightning):
 *     24 in total across `pool` and `lightningPool`, with at least 9 in `pool`.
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

  // How many main-round questions each game gets from a group (questions tagged with `group`).
  // Grouped questions are only used this way, never to fill other spots.
  perGame: { walmart: 1 },

  lightning: {
    target: 200,
    seconds: [20, 25],
    questions: 5,
  },

  seed: "holiday-2026",

  pool: [
    {
      question: "Name a place you stop going to when you're broke.",
      answers: [
        { text: "Restaurants", points: 32 },
        { text: "Store / mall", points: 16 },
        { text: "Bar / nightclub", points: 16 },
        { text: "Casino", points: 15 },
        { text: "The movies", points: 8 },
        { text: "The bank", points: 4 },
        { text: "Racetrack", points: 3 },
        { text: "Ball game", points: 2 },
      ],
    },
    {
      id: "wake-at-2am", // same survey as the 2am Fast Money question: never both used
      question: "Name a reason a person might wake up at 2:00 in the morning.",
      answers: [
        { text: "Nature's call", points: 44 },
        { text: "Thirsty", points: 25 },
        { text: "Hungry", points: 10 },
        { text: "Nightmare", points: 7 },
        { text: "Restless", points: 5 },
      ],
    },
    {
      question: "Name something you'd hate to have happen while you're taking a bath.",
      answers: [
        { text: "Phone rings", points: 35 },
        { text: "No hot water", points: 24 },
        { text: "Doorbell rings", points: 8 },
        { text: "Get electrocuted", points: 6 },
        { text: "Power outage", points: 4 },
        { text: "Slip / fall", points: 4 },
        { text: "Someone comes in", points: 4 },
      ],
    },
    {
      question: "There is a dead body in the house. What do you do with it?",
      answers: [
        { text: "Bury it", points: 28 },
        { text: "Hide it in the fridge", points: 18 },
        { text: "Call cops anyway", points: 11 },
        { text: "Leave it / don't touch", points: 10 },
        { text: "Burn it", points: 7 },
        { text: "Take to neighbor's", points: 7 },
        { text: "Toss in lake", points: 5 },
        { text: "Trash / dumpster", points: 5 },
      ],
    },
    {
      question: "Name something embarrassing that might happen on a first date.",
      answers: [
        { text: "Spill food / drink", points: 35 },
        { text: "Bad breath", points: 25 },
        { text: "Talk too much", points: 18 },
        { text: "Wrong name", points: 12 },
        { text: "Bathroom emergency", points: 7 },
        { text: "Credit card declined", points: 3 },
      ],
    },
    {
      question: "Name something that always happens at the worst time.",
      answers: [
        { text: "Phone rings", points: 32 },
        { text: "Need bathroom", points: 28 },
        { text: "Get sick", points: 18 },
        { text: "Traffic", points: 12 },
        { text: "Run out of gas", points: 7 },
        { text: "Sneeze", points: 3 },
      ],
    },
    {
      question: "Name a phrase that's never good to hear.",
      answers: [
        { text: "We need to talk", points: 40 },
        { text: "You're fired", points: 25 },
        { text: "It's not you, it's me", points: 18 },
        { text: "Oops", points: 10 },
        { text: "Uh oh", points: 5 },
        { text: "My bad", points: 2 },
      ],
    },
    {
      question: "Name something people say they'll do but never do.",
      answers: [
        { text: "Diet", points: 35 },
        { text: "Exercise", points: 28 },
        { text: "Clean room", points: 18 },
        { text: "Call back", points: 10 },
        { text: "Read more", points: 6 },
        { text: "Save money", points: 3 },
      ],
    },
    {
      question: "Name something that always takes longer than expected.",
      answers: [
        { text: "DMV", points: 35 },
        { text: "Doctor's office", points: 28 },
        { text: "Cooking", points: 18 },
        { text: "Traffic", points: 10 },
        { text: "\"Quick\" errand", points: 6 },
        { text: "5 more minutes", points: 3 },
      ],
    },
    {
      question: "Name something that sounds easier than it is.",
      answers: [
        { text: "Dieting", points: 35 },
        { text: "Waking up early", points: 28 },
        { text: "Adulting", points: 18 },
        { text: "Saving money", points: 10 },
        { text: "Being patient", points: 6 },
        { text: "\"Just relax\"", points: 3 },
      ],
    },
    {
      question: "Name something people do that annoys everyone at the gym.",
      answers: [
        { text: "Not wiping the machines", points: 30 },
        { text: "Grunting loudly", points: 24 },
        { text: "Hogging equipment", points: 20 },
        { text: "Taking selfies", points: 14 },
        { text: "Smelling bad", points: 12 },
      ],
    },
    {
      question: "A cop pulls you over for speeding. What's an excuse you can give to get out of a ticket?",
      answers: [
        { text: "Emergency / hospital", points: 40 },
        { text: "Gotta potty", points: 29 },
        { text: "Didn't realize", points: 15 },
        { text: "Late for work", points: 7 },
        { text: "Gas pedal stuck", points: 2 },
        { text: "Date night / anniversary", points: 2 },
      ],
    },
    {
      question: "Name an occupation in which you trust a woman more than a man.",
      answers: [
        { text: "Nurse", points: 20 },
        { text: "Doctor / dentist", points: 19 },
        { text: "Beautician / hair", points: 9 },
        { text: "Nanny / day care", points: 7 },
        { text: "Teacher", points: 6 },
        { text: "Politician", points: 5 },
        { text: "Massage therapist", points: 4 },
      ],
    },

    // ---- Walmart specific ----
    // These came without survey numbers, so they use set points (40/30/20/10 etc.) on purpose.
    { // set points, no survey counts
      group: "walmart",
      question: "Name something you never want to say to Seanna.",
      answers: [
        { text: "This driver said they are missing an order", points: 60 },
        { text: "I've got to leave early today", points: 40 },
      ],
    },
    { // set points, no survey counts
      group: "walmart",
      question: "How many cars would be checked in on the screen before a TL takes out an order?",
      answers: [
        { text: "6", points: 40 },
        { text: "5", points: 30 },
        { text: "7", points: 20 },
        { text: "8", points: 10 },
      ],
    },
    { // set points, no survey counts
      group: "walmart",
      question: "If you can't find Seth in the backroom, where could he be?",
      answers: [
        { text: "The bathroom", points: 40 },
        { text: "Getting something to eat", points: 30 },
        { text: "His car", points: 20 },
        { text: "McDonald's", points: 10 },
      ],
    },
    { // set points, no survey counts
      group: "walmart",
      question: "Biggest pet peeve if you're picking?",
      answers: [
        { text: "Customers", points: 40 },
        { text: "Printer failure", points: 30 },
        { text: "Pallets / carts blocking the way", points: 20 },
        { text: "Spills", points: 10 },
      ],
    },
    { // set points, no survey counts
      group: "walmart",
      question: "Name something you hate to see when taking an order out.",
      answers: [
        { text: "A completely full or messy trunk", points: 50 },
        { text: "An order full of water or heavy items", points: 30 },
        { text: "Jennifer Barton", points: 20 },
      ],
    },
  ],

  // Fast Money: questions only for Lightning Rounds (same format as `pool`). 15 are needed
  // for 3 games; any missing spots are filled with main-pool questions no game is using.
  lightningPool: [
    {
      question: "Name something you might forget to pack on a vacation.",
      answers: [
        { text: "Toothbrush / toothpaste", points: 38 },
        { text: "Phone charger", points: 25 },
        { text: "Underwear / socks", points: 16 },
        { text: "Medications", points: 12 },
        { text: "Hairbrush / comb", points: 9 },
      ],
    },
    {
      question: "Name something you find in almost every junk drawer.",
      answers: [
        { text: "Batteries", points: 33 },
        { text: "Pens / pencils", points: 27 },
        { text: "Rubber bands", points: 18 },
        { text: "Scissors", points: 12 },
        { text: "Tape", points: 10 },
      ],
    },
    {
      question: "Name a fruit you have to peel before eating.",
      answers: [
        { text: "Banana", points: 48 },
        { text: "Orange", points: 32 },
        { text: "Pineapple", points: 9 },
        { text: "Kiwi", points: 6 },
        { text: "Mango", points: 5 },
      ],
    },
    {
      id: "wake-at-2am", // same survey as the 2:00 AM question in `pool`: never both used
      question: "Name a reason someone might wake up at 2am.",
      answers: [
        { text: "Bathroom", points: 24 },
        { text: "Baby crying", points: 19 },
        { text: "Bad dream", points: 16 },
        { text: "Heard a noise", points: 13 },
        { text: "Hot / cold", points: 12 },
        { text: "Hungry or thirsty", points: 6 },
        { text: "Work", points: 4 },
      ],
    },
    {
      question: "Name something you haven't done since high school gym class.",
      answers: [
        { text: "Run a mile", points: 25 },
        { text: "Dodgeball", points: 23 },
        { text: "Push-ups", points: 21 },
        { text: "Sit-ups / crunches", points: 9 },
        { text: "Lifting weights", points: 6 },
        { text: "Swim laps", points: 5 },
      ],
    },
    {
      question: "Name a vegetable kids refuse to eat.",
      answers: [
        { text: "Broccoli", points: 36 },
        { text: "Brussels sprouts", points: 24 },
        { text: "Spinach", points: 14 },
        { text: "Peas", points: 12 },
        { text: "Cauliflower", points: 8 },
      ],
    },
    {
      question: "Name something people pretend they know how to do.",
      answers: [
        { text: "Dance", points: 28 },
        { text: "Cook", points: 24 },
        { text: "Fix things", points: 20 },
        { text: "Speak another language", points: 16 },
        { text: "Play golf", points: 8 },
      ],
    },
    {
      question: "Name something people talk to even though it can't answer.",
      answers: [
        { text: "Their pet", points: 36 },
        { text: "Plants", points: 22 },
        { text: "The TV", points: 18 },
        { text: "Their car", points: 14 },
        { text: "Themselves", points: 8 },
      ],
    },
    {
      question: "Name a drink people have with breakfast.",
      answers: [
        { text: "Coffee", points: 44 },
        { text: "Orange juice", points: 28 },
        { text: "Milk", points: 14 },
        { text: "Tea", points: 10 },
        { text: "Water", points: 4 },
      ],
    },
    {
      question: "Name a kitchen utensil.",
      answers: [
        { text: "Spoon", points: 30 },
        { text: "Spatula", points: 26 },
        { text: "Fork", points: 20 },
        { text: "Whisk", points: 14 },
        { text: "Ladle", points: 8 },
      ],
    },
    {
      question: "Name something you find at a playground.",
      answers: [
        { text: "Slide", points: 36 },
        { text: "Swings", points: 30 },
        { text: "Monkey bars", points: 14 },
        { text: "Sandbox", points: 8 },
        { text: "Seesaw", points: 6 },
      ],
    },
    {
      question: "Name something people do when they get a haircut they hate.",
      answers: [
        { text: "Wear a hat", points: 34 },
        { text: "Cry", points: 20 },
        { text: "Complain to the stylist", points: 16 },
        { text: "Wait for it to grow out", points: 12 },
        { text: "Shave it all off", points: 8 },
        { text: "Hide from friends", points: 5 },
      ],
    },
    {
      question: "Name a food that's crunchy.",
      answers: [
        { text: "Chips", points: 32 },
        { text: "Carrots", points: 20 },
        { text: "Apples", points: 16 },
        { text: "Celery", points: 12 },
        { text: "Crackers", points: 10 },
        { text: "Popcorn", points: 6 },
      ],
    },
    {
      question: "Name a chore most people hate.",
      answers: [
        { text: "Dishes", points: 32 },
        { text: "Laundry", points: 24 },
        { text: "Cleaning the bathroom", points: 18 },
        { text: "Vacuuming", points: 12 },
        { text: "Taking out the trash", points: 8 },
      ],
    },
  ],
};
