/* Board (projector) view: renders game state, plays sounds and animations. */
(function () {
  "use strict";
  const { escapeHtml: esc, onEvent, installShortcuts } = GameUtil;
  const D = Game.DATA;
  const $ = (id) => document.getElementById(id);

  document.title = D.title + (D.gameName ? " · " + D.gameName : "") + " — Board";
  $("startTitle").textContent = D.title + (D.gameName ? " · " + D.gameName : "");
  $("gameTitle").textContent = D.title;
  $("lightningLabel").textContent = "⚡ Lightning Round" + (D.gameName ? " · " + D.gameName : "");
  if (D.tagline) $("tagline").textContent = D.tagline;
  $("gameSubtitle").textContent = [D.subtitle, D.gameName].filter(Boolean).join(" · ");

  // ----- scale the fixed 1600x900 board to fit the window (see .board in style.css) -----
  const STAGE_W = 1600, STAGE_H = 900;
  function fitBoard() {
    const fit = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    document.documentElement.style.setProperty("--fit", String(fit));
  }
  window.addEventListener("resize", fitBoard);
  document.addEventListener("fullscreenchange", fitBoard);
  fitBoard();

  // ----- full screen -----
  function enterFullscreen() {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().catch(() => {});
  }
  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else enterFullscreen();
  }

  // ----- start overlay / sound unlock (the click also enters full screen) -----
  $("startBtn").addEventListener("click", () => {
    Sound.unlock();
    enterFullscreen();
    $("startOverlay").classList.add("gone");
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "f" || e.key === "F") && !e.ctrlKey && !e.metaKey && !e.altKey) toggleFullscreen();
  });
  // double-click anywhere on the board also toggles full screen
  document.addEventListener("dblclick", toggleFullscreen);
  installShortcuts();

  // ----- answer grid (built once per round, then classes toggled so flips animate) -----
  let builtFor = null;
  function buildGrid(s) {
    const q = Game.currentRound(s);
    const key = s.round + ":" + (q ? q.answers.length : 0);
    if (builtFor === key) return;
    builtFor = key;
    const grid = $("grid");
    grid.innerHTML = "";
    for (let i = 0; i < Game.MAX_ANSWERS; i++) {
      const a = q && q.answers[i];
      const tile = document.createElement("div");
      tile.className = "tile" + (a ? "" : " empty");
      tile.dataset.i = i;
      tile.innerHTML = a
        ? `<div class="tile-inner">
             <div class="tile-front"><span class="num">${i + 1}</span></div>
             <div class="tile-back"><span class="ans">${esc(a.text)}</span><span class="pts">${a.points}</span></div>
           </div>`
        : `<div class="tile-inner"><div class="tile-front"></div></div>`;
      grid.appendChild(tile);
    }
  }

  function renderTeams(s) {
    document.querySelectorAll(".team").forEach((el) => {
      const t = Number(el.dataset.team);
      el.querySelector(".team-name").textContent = s.teams[t].name;
      el.querySelector(".team-score").textContent = s.teams[t].score;
      el.classList.toggle("in-control", s.phase === "round" && s.r.control === t);
      el.classList.toggle("winner", s.phase === "round" && s.r.awarded && s.r.awardedTo === t);
    });
    const q = Game.currentRound(s);
    $("bank").textContent = s.phase === "round" ? Game.bank(s) : "–";
    const m = q && s.phase === "round" ? q.multiplier || 1 : 1;
    $("multiplier").textContent = m > 1 ? (m === 2 ? "Double points" : m === 3 ? "Triple points" : `×${m} points`) : "";
  }

  function renderRound(s) {
    const q = Game.currentRound(s);
    buildGrid(s);
    $("roundLabel").textContent = (D.gameName ? D.gameName + " · " : "") + `Round ${s.round + 1} of ${D.rounds.length}`;
    $("question").textContent = q ? q.question : "";
    $("question").classList.toggle("hidden-q", !s.showQuestion);
    document.querySelectorAll("#grid .tile").forEach((tile) => {
      const i = Number(tile.dataset.i);
      tile.classList.toggle("revealed", !!s.r.revealed[i]);
    });
    $("strikePips").innerHTML = [0, 1, 2]
      .map((i) => `<span class="pip ${i < s.r.strikes ? "on" : ""}">✕</span>`).join("");
  }

  function renderLightning(s) {
    const L = s.lightning;
    [0, 1].forEach((p) => {
      const col = $("lcol" + p);
      const masked = p === 0 && L.hideP1;
      col.innerHTML =
        `<div class="lcol-title">Player ${p + 1}</div>` +
        L.entries[p].map((e) => {
          const show = e.shown && !masked;
          return `<div class="lrow ${show ? "shown" : ""}">
            <span class="ltext">${show ? esc(e.text || "—") : ""}</span>
            <span class="lpts">${show ? Number(e.points) || 0 : ""}</span>
          </div>`;
        }).join("");
    });
    const total = Game.lightningTotal(s);
    $("ltotal").textContent = total;
    $("ltarget").textContent = `Goal: ${D.lightning.target}`;
    $("ltotal").classList.toggle("goal", total >= D.lightning.target);
  }

  function renderFinal(s) {
    const [a, b] = s.teams;
    const winner = a.score === b.score ? "It's a tie!" : (a.score > b.score ? a.name : b.name);
    $("finalWinner").textContent = winner;
    // Qualifying games send their winner on to the final
    const finalGame = D.games.find((g) => g.final);
    $("finalKicker").textContent = D.game.final || !finalGame || a.score === b.score
      ? "And the winner is…" : `Heading to the ${finalGame.name || "final"}…`;
    $("finalScores").innerHTML = s.teams
      .map((t) => `<div><span>${esc(t.name)}</span><strong>${t.score}</strong></div>`).join("");
  }

  function render(s) {
    document.body.dataset.phase = s.phase;
    ["Title", "Round", "Lightning", "Final"].forEach((v) =>
      $("view" + v).classList.toggle("active", s.phase === v.toLowerCase()));
    renderTeams(s);
    if (s.phase === "round") renderRound(s);
    if (s.phase === "lightning") renderLightning(s);
    if (s.phase === "final") renderFinal(s);
  }
  Game.onChange(render);

  // ----- lightning timer -----
  let lastSecond = null;
  setInterval(() => {
    const L = Game.state.lightning;
    const el = $("timer");
    let left = null;
    if (L.timerEnd) left = Math.max(0, Math.ceil((L.timerEnd - Date.now()) / 1000));
    else if (L.timerPaused != null) left = Math.ceil(L.timerPaused / 1000);
    el.textContent = left == null ? "" : left;
    el.classList.toggle("low", left != null && left <= 5);
    if (L.timerEnd && left !== lastSecond) {
      if (left === 0 && lastSecond > 0) Sound.play("timeup");
      else if (left > 0 && left <= 5) Sound.play("tick");
    }
    lastSecond = L.timerEnd ? left : null;
  }, 100);

  // ----- one-shot effects -----
  function showStrikes(count) {
    const o = $("strikeOverlay");
    o.innerHTML = Array.from({ length: count }, () => `<span>✕</span>`).join("");
    o.classList.remove("show");
    void o.offsetWidth; // restart animation
    o.classList.add("show");
  }
  function confetti() {
    const box = $("confetti");
    box.innerHTML = "";
    const colors = ["#ffcf3f", "#ff5d73", "#3fe0c5", "#7aa2ff", "#ffffff"];
    for (let i = 0; i < 120; i++) {
      const p = document.createElement("i");
      p.style.left = Math.random() * 100 + "vw";
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = Math.random() * 0.8 + "s";
      p.style.animationDuration = 2.2 + Math.random() * 1.8 + "s";
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      box.appendChild(p);
    }
    setTimeout(() => (box.innerHTML = ""), 5000);
  }

  onEvent((ev) => {
    switch (ev.type) {
      case "reveal": Sound.play("reveal"); break;
      case "revealall": Sound.play("reveal"); break;
      case "strike": Sound.play("strike"); showStrikes(ev.count); break;
      case "strike-soft": Sound.play("strike-soft"); break;
      case "duplicate": Sound.play("duplicate"); break;
      case "award": Sound.play("award"); break;
      case "newround": Sound.play("newround"); break;
      case "timerstart": Sound.play("timerstart"); break;
      case "win": Sound.play("win"); confetti(); break;
      case "phase": if (ev.phase === "final") { Sound.play("win"); confetti(); } break;
    }
  });
})();
