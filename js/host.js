/* Host Console: sees every answer, controls the game. */
(function () {
  "use strict";
  const { escapeHtml: esc, onEvent, installShortcuts } = GameUtil;
  const D = Game.DATA;
  const $ = (id) => document.getElementById(id);

  const gameLabel = D.gameName ? " · " + D.gameName : "";
  document.title = D.title + gameLabel + " — Host";
  $("hostTitle").textContent = D.title;
  $("hostGame").textContent = D.gameName;
  $("hostGame").hidden = !D.gameName;

  // ----- question pool warning -----
  if (D.pool.reused) {
    const n = D.pool.needed, h = D.pool.have;
    const parts = [`<code>pool</code> has ${h.pool} of ${n.pool}`];
    if (n.lightningPool) parts.push(`<code>lightningPool</code> has ${h.lightningPool} of ${n.lightningPool}`);
    $("poolWarning").innerHTML = `⚠ Not enough questions for every game to be different (${parts.join(", ")} needed), ` +
      `so some questions repeat between games. Add more in <code>data/questions.js</code>.`;
    $("poolWarning").hidden = false;
  }

  // ----- final game: copy in the winners of the other games -----
  if (D.game.final) {
    $("finalPull").hidden = false;
    $("pullWinners").addEventListener("click", () => {
      const names = Game.winnersFromOtherGames();
      if (names.some(Boolean)) {
        Game.setTeamNames(names);
        $("pullHint").textContent = names.map((n, i) => n || `(no winner yet for team ${i + 1})`).join(" vs ");
      } else {
        $("pullHint").textContent = "No finished games found in this browser. Type the winners' names above.";
      }
    });
  }
  installShortcuts();

  // ----- top bar -----
  $("phaseTabs").addEventListener("click", (e) => {
    const p = e.target.dataset.phase;
    if (!p) return;
    if (p === "round" && Game.state.phase === "title") Game.goRound(Game.state.round);
    else Game.setPhase(p);
  });
  $("openBoard").addEventListener("click", () =>
    window.open("board.html?game=" + encodeURIComponent(D.game.id), "survey-board-" + D.game.id, "width=1280,height=800"));
  // full screen toggle for the host's own screen
  const fsBtn = $("hostFullscreen");
  const syncFsLabel = () => { fsBtn.textContent = document.fullscreenElement ? "⛶ Exit full screen" : "⛶ Full screen"; };
  fsBtn.addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  });
  document.addEventListener("fullscreenchange", syncFsLabel);
  if (!document.documentElement.requestFullscreen) fsBtn.hidden = true;

  $("resetGame").addEventListener("click", () => {
    if (confirm("Reset the whole game? Scores and progress will be cleared.")) Game.resetGame();
  });
  $("hostSound").addEventListener("change", (e) => {
    if (e.target.checked) Sound.unlock(); else Sound.enabled = false;
  });
  onEvent((ev) => {
    const map = { reveal: "reveal", revealall: "reveal", strike: "strike", "strike-soft": "strike-soft",
      duplicate: "duplicate", award: "award", win: "win", newround: "newround" };
    if (map[ev.type]) Sound.play(map[ev.type]);
  });

  // ----- teams -----
  function buildTeams() {
    $("hostTeams").innerHTML = [0, 1].map((t) => `
      <div class="h-team" data-team="${t}">
        <input class="h-team-name" data-team="${t}" maxlength="24" />
        <div class="h-team-score"></div>
        <div class="h-team-adj">
          <button data-adj="-10">−10</button><button data-adj="-1">−1</button>
          <button data-adj="1">+1</button><button data-adj="10">+10</button>
        </div>
        <button class="h-control" data-control="${t}">In control</button>
      </div>`).join("");
    $("hostTeams").addEventListener("input", (e) => {
      if (e.target.classList.contains("h-team-name"))
        Game.renameTeam(Number(e.target.dataset.team), e.target.value);
    });
    $("hostTeams").addEventListener("click", (e) => {
      const team = e.target.closest(".h-team");
      if (!team) return;
      const t = Number(team.dataset.team);
      if (e.target.dataset.adj) Game.adjustScore(t, Number(e.target.dataset.adj));
      if (e.target.dataset.control) Game.setControl(t);
    });
  }

  function renderTeams(s) {
    document.querySelectorAll(".h-team").forEach((el) => {
      const t = Number(el.dataset.team);
      const input = el.querySelector(".h-team-name");
      if (document.activeElement !== input) input.value = s.teams[t].name;
      el.querySelector(".h-team-score").textContent = s.teams[t].score;
      el.querySelector(".h-control").classList.toggle("on", s.r.control === t);
    });
  }

  // ----- round -----
  $("roundSelect").innerHTML = D.rounds
    .map((r, i) => `<option value="${i}">${i + 1}. ${esc(r.question)}</option>`).join("");
  $("roundSelect").addEventListener("change", (e) => Game.goRound(Number(e.target.value)));
  $("prevRound").addEventListener("click", Game.prevRound);
  $("nextRound").addEventListener("click", Game.nextRound);
  $("showQ").addEventListener("change", Game.toggleQuestion);
  $("strikeBtn").addEventListener("click", Game.strike);
  $("buzzBtn").addEventListener("click", Game.buzz);
  $("clearStrikes").addEventListener("click", Game.clearStrikes);
  $("revealAll").addEventListener("click", Game.revealAll);
  $("hAnswers").addEventListener("click", (e) => {
    const li = e.target.closest("li[data-i]");
    if (li) Game.toggle(Number(li.dataset.i));
  });
  $("hAward").addEventListener("click", (e) => {
    if (e.target.dataset.award) Game.award(Number(e.target.dataset.award));
    if (e.target.id === "undoAward") Game.undoAward();
  });

  function renderRound(s) {
    const q = Game.currentRound(s);
    $("hRoundNum").textContent = `${s.round + 1} / ${D.rounds.length}`;
    $("roundSelect").value = s.round;
    $("hQuestion").textContent = q.question;
    const m = q.multiplier || 1;
    $("hMultiplier").textContent = m > 1 ? `×${m} points this round` : "Normal points";
    $("hMultiplier").className = m > 1 ? "mult-badge" : "";
    $("showQ").checked = s.showQuestion;
    $("hAnswers").innerHTML = q.answers.map((a, i) => {
      const st = s.r.revealed[i];
      return `<li data-i="${i}" class="${st ? "on" : ""} ${st === "shown" ? "noscore" : ""}">
        <kbd>${i + 1}</kbd><span class="a">${esc(a.text)}</span><span class="p">${a.points}</span>
        <span class="state">${st ? (st === "shown" ? "shown (no pts)" : "revealed") : "hidden"}</span>
      </li>`;
    }).join("");
    $("hBank").textContent = Game.bank(s) + (m > 1 ? ` (×${m})` : "");
    $("hStrikes").innerHTML = [0, 1, 2]
      .map((i) => `<span class="pip ${i < s.r.strikes ? "on" : ""}">✕</span>`).join("");
    $("hAward").innerHTML = s.r.awarded
      ? `<div class="awarded">✔ ${Game.bank(s)} points awarded to <b>${esc(s.teams[s.r.awardedTo].name)}</b>
           <button id="undoAward">Undo</button></div>`
      : s.teams.map((t, i) =>
          `<button class="primary big" data-award="${i}">Award bank → ${esc(t.name)} <kbd>${i ? "]" : "["}</kbd></button>`).join("");
  }

  // ----- lightning -----
  const LQ = D.lightning.questions;
  $("timerP1").textContent = `▶ Timer P1 (${D.lightning.seconds[0]}s)`;
  $("timerP2").textContent = `▶ Timer P2 (${D.lightning.seconds[1]}s)`;
  $("timerP1").addEventListener("click", () => Game.startTimer(D.lightning.seconds[0]));
  $("timerP2").addEventListener("click", () => Game.startTimer(D.lightning.seconds[1]));
  $("timerPause").addEventListener("click", Game.pauseTimer);
  $("timerStop").addEventListener("click", Game.stopTimer);
  $("dupeBtn").addEventListener("click", Game.duplicate);
  $("hideP1").addEventListener("change", Game.toggleHideP1);
  $("celebrate").addEventListener("click", Game.celebrate);
  $("resetLightning").addEventListener("click", () => {
    if (confirm("Clear all Lightning Round answers?")) Game.resetLightning();
  });

  function buildLightning() {
    $("lTable").innerHTML = LQ.map((q, i) => `
      <div class="l-q">
        <div class="l-qtext"><b>${i + 1}.</b> ${esc(q.question)}
          <div class="l-survey">${q.answers.map((a) => `${esc(a.text)} <b>${a.points}</b>`).join(" · ")}</div>
        </div>
        ${[0, 1].map((p) => `
          <div class="l-entry" data-p="${p}" data-i="${i}">
            <span class="l-who">P${p + 1}</span>
            <input class="l-text" placeholder="Answer given" />
            <select class="l-pick">
              <option value="">match…</option>
              ${q.answers.map((a, k) => `<option value="${k}">${esc(a.text)} (${a.points})</option>`).join("")}
              <option value="none">Not on board (0)</option>
            </select>
            <input class="l-pts" type="number" min="0" max="100" />
            <button class="l-show">Reveal</button>
          </div>`).join("")}
      </div>`).join("");

    $("lTable").addEventListener("input", (e) => {
      const row = e.target.closest(".l-entry");
      if (!row) return;
      const p = Number(row.dataset.p), i = Number(row.dataset.i);
      if (e.target.classList.contains("l-text")) Game.setEntry(p, i, { text: e.target.value });
      if (e.target.classList.contains("l-pts")) Game.setEntry(p, i, { points: Number(e.target.value) || 0 });
    });
    $("lTable").addEventListener("change", (e) => {
      if (!e.target.classList.contains("l-pick")) return;
      const row = e.target.closest(".l-entry");
      const p = Number(row.dataset.p), i = Number(row.dataset.i);
      const v = e.target.value;
      if (v === "none") Game.setEntry(p, i, { points: 0 });
      else if (v !== "") {
        const a = LQ[i].answers[Number(v)];
        const cur = Game.state.lightning.entries[p][i].text;
        Game.setEntry(p, i, { text: cur || a.text, points: a.points });
      }
      e.target.value = "";
    });
    $("lTable").addEventListener("click", (e) => {
      if (!e.target.classList.contains("l-show")) return;
      const row = e.target.closest(".l-entry");
      const p = Number(row.dataset.p), i = Number(row.dataset.i);
      Game.state.lightning.entries[p][i].shown ? Game.hideEntry(p, i) : Game.revealEntry(p, i);
    });
  }

  function renderLightning(s) {
    const L = s.lightning;
    document.querySelectorAll(".l-entry").forEach((row) => {
      const p = Number(row.dataset.p), i = Number(row.dataset.i);
      const e = L.entries[p][i];
      const t = row.querySelector(".l-text"), pts = row.querySelector(".l-pts");
      if (document.activeElement !== t) t.value = e.text;
      if (document.activeElement !== pts) pts.value = e.points || "";
      const btn = row.querySelector(".l-show");
      btn.textContent = e.shown ? "Hide" : "Reveal";
      row.classList.toggle("on", e.shown);
    });
    $("hideP1").checked = L.hideP1;
    const total = Game.lightningTotal(s);
    $("hLTotal").textContent = `— board total ${total} / ${D.lightning.target}` + (L.hideP1 ? " (P1 hidden)" : "");
  }

  // ----- master render -----
  function render(s) {
    document.querySelectorAll("#phaseTabs button").forEach((b) =>
      b.classList.toggle("active", b.dataset.phase === s.phase));
    document.body.dataset.phase = s.phase;
    renderTeams(s);
    renderRound(s);
    renderLightning(s);
  }

  buildTeams();
  buildLightning();
  Game.onChange(render);
})();
