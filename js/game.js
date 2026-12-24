/*
 * Game engine shared by the Board (board.html) and Host Console (host.html).
 *
 * State lives in localStorage and is synced between open windows/tabs of the
 * same browser with BroadcastChannel (+ the `storage` event as a fallback).
 * That means: open the Board on the projector screen and the Host Console on
 * your laptop screen — in the same browser — and they stay in sync.
 */
(function () {
  "use strict";

  const RAW = window.GAME_DATA;
  const MAX_ANSWERS = 8;

  // ---------- helpers ----------
  function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return String(h);
  }

  // ---------- which game is this page running? (?game=<id>, see `games` in questions.js) ----------
  const GAMES = (RAW.games && RAW.games.length ? RAW.games : [{ id: "1", name: "", teams: RAW.teams }])
    .map((g) => ({ ...g, id: String(g.id) }));
  const wanted = new URLSearchParams(location.search).get("game");
  const GAME_INDEX = Math.max(0, GAMES.findIndex((g) => g.id === wanted));
  const GAME = GAMES[GAME_INDEX];
  const keyFor = (id) => "survey-showdown-state-v2-" + id;
  const KEY = keyFor(GAME.id);

  /*
   * Deal the question pool out to the games: a seeded shuffle, then each game takes the
   * next unused questions, so no two games share a question. The deal depends only on
   * questions.js, so every computer running a game gets the same split.
   */
  function seededShuffle(list, seed) {
    let a = Number(hash(String(seed))) >>> 0;
    const rand = () => { // mulberry32
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  function deal() {
    const mults = RAW.multipliers && RAW.multipliers.length ? RAW.multipliers : [1, 2, 3];
    const L = RAW.lightning || {};
    const nLightning = typeof L.questions === "number" ? L.questions : 5;
    const seed = RAW.seed || "survey";
    // Questions that share an `id` count as the same question (e.g. two versions of one survey).
    const keyOf = (q) => q.id || q.question;
    const main = seededShuffle(RAW.pool || [], seed);
    const lightOnly = seededShuffle(RAW.lightningPool || [], seed + ":lightning");
    const usedAll = new Set();          // keys used by any game
    const used = GAMES.map(() => new Set()); // keys used by each game
    let reused = false;

    // First unused question in `list`; if every one is used somewhere, the first one this
    // game doesn't have yet (a repeat between games); last resort, anything.
    const take = (list, g) => {
      if (!list.length) return { question: "(add questions to the pool in data/questions.js)", answers: [] };
      let q = list.find((x) => !usedAll.has(keyOf(x)));
      if (!q) { reused = true; q = list.find((x) => !used[g].has(keyOf(x))) || list[0]; }
      usedAll.add(keyOf(q));
      used[g].add(keyOf(q));
      return q;
    };

    // Main rounds for every game first, so they never repeat. Each game first takes its
    // quota from each group (perGame), then fills the rest with ungrouped questions, and
    // the order is shuffled so a group question can land in any round.
    const perGame = RAW.perGame || {};
    const ungrouped = main.filter((q) => !q.group);
    const rounds = GAMES.map((_, g) => {
      const picks = [];
      Object.keys(perGame).forEach((grp) => {
        const list = main.filter((q) => q.group === grp);
        for (let k = 0; k < perGame[grp] && picks.length < mults.length; k++) picks.push(take(list, g));
      });
      while (picks.length < mults.length) picks.push(take(ungrouped, g));
      return seededShuffle(picks, seed + ":order:" + GAMES[g].id)
        .map((q, i) => ({ ...q, multiplier: mults[i] }));
    });
    // Lightning Rounds: the lightning-only questions first, then any ungrouped main-pool
    // questions left over.
    const leftovers = ungrouped.filter((q) => !usedAll.has(keyOf(q)));
    const lightList = lightOnly.concat(leftovers);
    const lightning = GAMES.map((_, g) => Array.from({ length: nLightning }, () => take(lightList, g)));

    const needed = { pool: GAMES.length * mults.length, total: GAMES.length * (mults.length + nLightning) };
    return { rounds, lightning, reused, needed };
  }
  const DEAL = deal();

  const DATA = {
    title: RAW.title,
    subtitle: RAW.subtitle,
    tagline: RAW.tagline,
    theme: RAW.theme,
    game: GAME,
    games: GAMES,
    gameName: GAME.name || "",
    teams: GAME.teams || ["Team 1", "Team 2"],
    rounds: DEAL.rounds[GAME_INDEX],
    lightning: {
      target: (RAW.lightning && RAW.lightning.target) || 200,
      seconds: (RAW.lightning && RAW.lightning.seconds) || [20, 25],
      questions: DEAL.lightning[GAME_INDEX],
    },
    pool: {
      reused: DEAL.reused,
      needed: DEAL.needed,
      have: { pool: (RAW.pool || []).length, lightningPool: (RAW.lightningPool || []).length },
    },
  };
  // Only this game's own content: editing another game's teams doesn't reset this one.
  const DATA_SIG = hash(JSON.stringify([GAME.id, DATA.teams, DATA.rounds, DATA.lightning]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

  // ---------- state shape ----------
  function freshRound() {
    return {
      revealed: [], // per answer: null | "scored" (counts toward bank) | "shown" (revealed after award)
      strikes: 0,
      awarded: false,
      awardedTo: null,
      awardedPoints: 0,
      control: null, // which team is playing the board (0 / 1 / null)
    };
  }

  function freshLightning() {
    const n = DATA.lightning.questions.length;
    const blank = () =>
      Array.from({ length: n }, () => ({ text: "", points: 0, shown: false }));
    return { entries: [blank(), blank()], hideP1: false, timerEnd: null, timerPaused: null };
  }

  function defaultState() {
    return {
      sig: DATA_SIG,
      phase: "title", // title | round | lightning | final
      teams: DATA.teams.map((name) => ({ name, score: 0 })),
      round: 0,
      showQuestion: true,
      r: freshRound(),
      lightning: freshLightning(),
      event: null,
      updated: Date.now(),
    };
  }

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.sig === DATA_SIG) return s;
    } catch (e) {}
    return defaultState();
  }

  let state = load();
  const listeners = [];
  const chan = "BroadcastChannel" in window ? new BroadcastChannel("survey-showdown-" + GAME.id) : null;

  function emit() {
    listeners.forEach((fn) => fn(state));
  }

  function receive(s) {
    if (!s || s.sig !== DATA_SIG || s.updated < state.updated) return;
    if (s.updated === state.updated && s.event?.id === state.event?.id) return;
    state = s;
    emit();
  }
  if (chan) chan.onmessage = (e) => receive(e.data);
  window.addEventListener("storage", (e) => {
    if (e.key === KEY && e.newValue) {
      try { receive(JSON.parse(e.newValue)); } catch (err) {}
    }
  });

  /** Apply a change, optionally attach a one-shot event (sound/animation), save + broadcast. */
  function commit(mutate, event) {
    const next = clone(state);
    mutate(next);
    next.updated = Math.max(Date.now(), state.updated + 1);
    next.event = event ? { ...event, id: uid(), ts: Date.now() } : next.event;
    state = next;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    if (chan) chan.postMessage(state);
    emit();
  }

  // ---------- derived values ----------
  const currentRound = (s = state) => DATA.rounds[s.round] || null;
  function bank(s = state) {
    const q = currentRound(s);
    if (!q) return 0;
    if (s.r.awarded) return s.r.awardedPoints;
    const raw = q.answers.reduce(
      (sum, a, i) => sum + (s.r.revealed[i] === "scored" ? a.points : 0), 0);
    return raw * (q.multiplier || 1);
  }
  function lightningTotal(s = state) {
    const hidden = s.lightning.hideP1;
    return s.lightning.entries.reduce(
      (sum, list, p) => sum + list.reduce(
        (t, e) => t + (e.shown && !(p === 0 && hidden) ? Number(e.points) || 0 : 0), 0), 0);
  }

  // ---------- actions ----------
  const Game = {
    DATA,
    MAX_ANSWERS,
    get state() { return state; },
    onChange(fn) { listeners.push(fn); fn(state); },
    currentRound,
    bank,
    lightningTotal,

    // phases
    setPhase(phase) { commit((s) => { s.phase = phase; }, { type: "phase", phase }); },
    toggleQuestion() { commit((s) => { s.showQuestion = !s.showQuestion; }); },

    // rounds
    /**
     * Go to round n. Each round keeps its own board (reveals, strikes, award), so going back
     * to a round and forward again loses nothing and a bank can't be awarded twice.
     */
    goRound(n) {
      n = Math.max(0, Math.min(DATA.rounds.length - 1, n));
      if (state.phase === "round" && n === state.round) return;
      commit((s) => {
        s.saved = s.saved || {};
        s.saved[s.round] = s.r;
        s.round = n;
        s.r = s.saved[n] || freshRound();
        s.phase = "round";
      }, { type: "newround" });
    },
    // Next / previous only move between the title and the rounds. In the Lightning Round and on
    // the winner screen they do nothing, so a stray key press can't pull the board back to a
    // round; use the tabs in the Host Console to change sections.
    nextRound() {
      if (state.phase === "title") return Game.goRound(0);
      if (state.phase !== "round") return;
      if (state.round >= DATA.rounds.length - 1) return Game.setPhase("lightning");
      Game.goRound(state.round + 1);
    },
    prevRound() {
      if (state.phase === "round" && state.round > 0) Game.goRound(state.round - 1);
    },
    resetRound() { commit((s) => { s.r = freshRound(); }); },

    reveal(i) {
      const q = currentRound();
      if (!q || i >= q.answers.length || state.r.revealed[i]) return;
      commit((s) => { s.r.revealed[i] = s.r.awarded ? "shown" : "scored"; },
        { type: "reveal", i });
    },
    hide(i) { commit((s) => { s.r.revealed[i] = null; }); },
    toggle(i) { state.r.revealed[i] ? Game.hide(i) : Game.reveal(i); },
    revealAll() {
      const q = currentRound();
      if (!q) return;
      commit((s) => {
        q.answers.forEach((_, i) => {
          if (!s.r.revealed[i]) s.r.revealed[i] = s.r.awarded ? "shown" : "scored";
        });
      }, { type: "revealall" });
    },

    strike() {
      const count = Math.min(3, state.r.strikes + 1);
      commit((s) => { s.r.strikes = count; }, { type: "strike", count });
    },
    /** A single big X that doesn't count toward the 3 strikes (face-off miss / failed steal). */
    buzz() { commit(() => {}, { type: "strike", count: 1 }); },
    clearStrikes() { commit((s) => { s.r.strikes = 0; }); },
    setControl(t) { commit((s) => { s.r.control = s.r.control === t ? null : t; }); },

    award(t) {
      if (state.r.awarded) return;
      const pts = bank();
      commit((s) => {
        s.teams[t].score += pts;
        s.r.awarded = true;
        s.r.awardedTo = t;
        s.r.awardedPoints = pts;
      }, { type: "award", team: t, points: pts });
    },
    undoAward() {
      if (!state.r.awarded) return;
      commit((s) => {
        s.teams[s.r.awardedTo].score -= s.r.awardedPoints;
        s.r.awarded = false;
        s.r.awardedTo = null;
        s.r.awardedPoints = 0;
        s.r.revealed = s.r.revealed.map((v) => (v === "shown" ? null : v));
      });
    },

    // teams
    renameTeam(t, name) { commit((s) => { s.teams[t].name = name; }); },
    adjustScore(t, delta) { commit((s) => { s.teams[t].score = Math.max(0, s.teams[t].score + delta); }); },

    // lightning round
    setEntry(p, i, patch) { commit((s) => { Object.assign(s.lightning.entries[p][i], patch); }); },
    revealEntry(p, i) {
      const e = state.lightning.entries[p][i];
      commit((s) => { s.lightning.entries[p][i].shown = true; },
        { type: Number(e.points) > 0 ? "reveal" : "strike-soft" });
    },
    hideEntry(p, i) { commit((s) => { s.lightning.entries[p][i].shown = false; }); },
    toggleHideP1() { commit((s) => { s.lightning.hideP1 = !s.lightning.hideP1; }); },
    duplicate() { commit(() => {}, { type: "duplicate" }); },
    startTimer(seconds) {
      commit((s) => { s.lightning.timerEnd = Date.now() + seconds * 1000; s.lightning.timerPaused = null; },
        { type: "timerstart" });
    },
    stopTimer() { commit((s) => { s.lightning.timerEnd = null; s.lightning.timerPaused = null; }); },
    pauseTimer() {
      const L = state.lightning;
      if (L.timerEnd) {
        const left = Math.max(0, L.timerEnd - Date.now());
        commit((s) => { s.lightning.timerEnd = null; s.lightning.timerPaused = left; });
      } else if (L.timerPaused != null) {
        commit((s) => { s.lightning.timerEnd = Date.now() + L.timerPaused; s.lightning.timerPaused = null; });
      }
    },
    resetLightning() { commit((s) => { s.lightning = freshLightning(); }); },
    celebrate() { commit(() => {}, { type: "win" }); },

    /** Final game: the leading team from each other game, read from this browser's saved games. */
    winnersFromOtherGames() {
      return GAMES.filter((g) => g.id !== GAME.id).map((g) => {
        try {
          const s = JSON.parse(localStorage.getItem(keyFor(g.id)));
          if (!s || !s.teams) return null;
          const [a, b] = s.teams;
          if (a.score === b.score) return null;
          return (a.score > b.score ? a : b).name;
        } catch (e) { return null; }
      });
    },
    setTeamNames(names) {
      commit((s) => { names.forEach((n, t) => { if (n && s.teams[t]) s.teams[t].name = n; }); });
    },

    resetGame() { state = { ...defaultState(), updated: state.updated }; commit(() => {}); },
  };

  // ---------- sound (synthesized with Web Audio — no audio files needed) ----------
  let ctx = null;

  /*
   * The "wrong answer" buzzer for a strike: a flat, nasal "EHHHH". Two bright buzzy tones a
   * few Hz apart (so they rattle against each other) plus a quieter one an octave down for
   * body. Filters boost the nasal "eh" frequencies. It holds one pitch at full volume for
   * about a second and then cuts off hard.
   */
  function buzzer(ac, dest, t0, dur = 1.0, vol = 0.18) {
    const out = ac.createGain();
    out.gain.setValueAtTime(0, t0);
    out.gain.linearRampToValueAtTime(vol, t0 + 0.008);
    out.gain.setValueAtTime(vol, t0 + dur - 0.03);
    out.gain.linearRampToValueAtTime(0.0001, t0 + dur);

    const drive = ac.createWaveShaper(); // hard-ish clipping: the harsh buzz
    const curve = new Float32Array(1024);
    for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh(5 * (i / (curve.length - 1) * 2 - 1));
    drive.curve = curve;
    // nasal "eh" resonances
    const nasal1 = ac.createBiquadFilter();
    nasal1.type = "peaking"; nasal1.frequency.value = 950; nasal1.Q.value = 2.5; nasal1.gain.value = 10;
    const nasal2 = ac.createBiquadFilter();
    nasal2.type = "peaking"; nasal2.frequency.value = 2300; nasal2.Q.value = 3; nasal2.gain.value = 7;
    const scoop = ac.createBiquadFilter(); // thin out the low end so it sounds nasal, not growly
    scoop.type = "highpass"; scoop.frequency.value = 180;
    const top = ac.createBiquadFilter(); // keep it from being shrill
    top.type = "lowpass"; top.frequency.value = 5000;
    drive.connect(scoop).connect(nasal1).connect(nasal2).connect(top).connect(out).connect(dest);

    [[233, "sawtooth", 0.3], [236.5, "square", 0.22], [116.5, "square", 0.16]].forEach(([f, type, g]) => {
      const o = ac.createOscillator();
      const og = ac.createGain();
      o.type = type;
      o.frequency.value = f; // steady pitch: no slide
      og.gain.value = g;
      o.connect(og).connect(drive);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    });
  }

  const Sound = {
    enabled: false,
    unlock() {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      Sound.enabled = true;
    },
    tone(freq, start, dur, type = "sine", vol = 0.25) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      const t = ctx.currentTime + start;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.05);
    },
    play(type) {
      if (!Sound.enabled || !ctx) return;
      const T = Sound.tone;
      switch (type) {
        case "reveal": T(880, 0, 0.5); T(1320, 0.08, 0.7, "sine", 0.18); break;
        case "strike": buzzer(ctx, ctx.destination, ctx.currentTime); break;
        case "strike-soft": T(140, 0, 0.5, "sawtooth", 0.18); break;
        case "duplicate": T(400, 0, 0.12, "square", 0.15); T(400, 0.18, 0.12, "square", 0.15); break;
        case "award": [523, 659, 784, 1047].forEach((f, i) => T(f, i * 0.12, 0.5, "triangle", 0.22)); break;
        case "win": [523, 659, 784, 1047, 784, 1047].forEach((f, i) => T(f, i * 0.15, 0.6, "triangle", 0.22)); break;
        case "newround": T(392, 0, 0.25, "triangle", 0.2); T(587, 0.15, 0.4, "triangle", 0.2); break;
        case "timerstart": T(660, 0, 0.2, "square", 0.12); break;
        case "timeup": T(220, 0, 1.2, "sawtooth", 0.25); break;
        case "tick": T(1000, 0, 0.05, "square", 0.06); break;
      }
    },
  };

  /** Calls fn(event) once for each new event (skips whatever event existed at page load). */
  function onEvent(fn) {
    let lastId = state.event?.id;
    listeners.push((s) => {
      if (s.event && s.event.id !== lastId) {
        lastId = s.event.id;
        fn(s.event);
      }
    });
  }

  // ---------- keyboard shortcuts (work on both Board and Host pages) ----------
  function installShortcuts() {
    document.addEventListener("keydown", (e) => {
      const tag = (e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      // Answer, strike and award keys only work during a round (not on the title, Lightning or winner screens).
      const inRound = state.phase === "round";
      if (!inRound && /^([1-8]|[xXbBcCrR\[\]qQ])$/.test(k)) { e.preventDefault(); return; }
      if (/^[1-8]$/.test(k)) { Game.toggle(Number(k) - 1); }
      else if (k === "x" || k === "X") { Game.strike(); }
      else if (k === "b" || k === "B") { Game.buzz(); }
      else if (k === "c" || k === "C") { Game.clearStrikes(); }
      else if (k === "r" || k === "R") { Game.revealAll(); }
      else if (k === "[") { Game.award(0); }
      else if (k === "]") { Game.award(1); }
      else if (k === "ArrowRight" || k === "n" || k === "N") { Game.nextRound(); }
      else if (k === "ArrowLeft") { Game.prevRound(); }
      else if (k === "q" || k === "Q") { Game.toggleQuestion(); }
      else return;
      e.preventDefault();
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  window.Game = Game;
  Sound.buzzer = buzzer; // exposed so the sound can be rendered to a file for testing
  window.Sound = Sound;
  window.GameUtil = { onEvent, installShortcuts, escapeHtml };
})();
