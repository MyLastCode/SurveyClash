/*
 * Christmas theme: a blurred winter scene behind the board, with string lights,
 * snowmen, trees and falling snow.
 *
 * Turn it on/off with `theme: "christmas"` (or "classic") in data/questions.js,
 * or temporarily with ?theme=classic / ?theme=christmas in the page URL.
 */
(function () {
  "use strict";
  const param = new URLSearchParams(location.search).get("theme");
  const theme = param || (window.GAME_DATA && window.GAME_DATA.theme) || "classic";
  if (theme !== "christmas") return;

  document.body.classList.add("theme-christmas");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- artwork (inline SVG, so there are no image files to manage) ----------
  const SNOWMAN = `
  <svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="snowBall" cx="38%" cy="32%" r="75%">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#e8eef8"/><stop offset="1" stop-color="#b9c6dc"/>
      </radialGradient>
    </defs>
    <ellipse cx="100" cy="290" rx="78" ry="10" fill="#0b1030" opacity=".35"/>
    <path d="M60 135 L18 100 M28 109 L14 112 M28 109 L24 95" stroke="#5b3a1e" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M140 135 L184 96 M172 106 L188 108 M172 106 L174 92" stroke="#5b3a1e" stroke-width="5" stroke-linecap="round" fill="none"/>
    <circle cx="100" cy="230" r="62" fill="url(#snowBall)"/>
    <circle cx="100" cy="142" r="46" fill="url(#snowBall)"/>
    <circle cx="100" cy="72" r="34" fill="url(#snowBall)"/>
    <circle cx="100" cy="130" r="5" fill="#1d1d26"/><circle cx="100" cy="150" r="5" fill="#1d1d26"/>
    <circle cx="100" cy="210" r="6" fill="#1d1d26"/><circle cx="100" cy="234" r="6" fill="#1d1d26"/>
    <path d="M66 100 Q100 116 134 100 L136 112 Q100 128 64 112 Z" fill="#d42a3a"/>
    <path d="M118 108 L132 156 L116 158 L106 112 Z" fill="#b81f2f"/>
    <path d="M121 124 L127 122 M124 136 L130 134 M127 148 L133 146" stroke="#fff" stroke-width="3"/>
    <circle cx="88" cy="64" r="4.5" fill="#1d1d26"/><circle cx="112" cy="64" r="4.5" fill="#1d1d26"/>
    <path d="M100 74 L132 80 L100 82 Z" fill="#f28c28"/>
    <g fill="#1d1d26"><circle cx="86" cy="88" r="2.4"/><circle cx="93" cy="92" r="2.4"/><circle cx="100" cy="93" r="2.4"/><circle cx="107" cy="92" r="2.4"/><circle cx="114" cy="88" r="2.4"/></g>
    <rect x="60" y="38" width="80" height="9" rx="3" fill="#15151d"/>
    <rect x="74" y="0" width="52" height="42" rx="4" fill="#1d1d26"/>
    <rect x="74" y="28" width="52" height="8" fill="#d42a3a"/>
    <circle cx="116" cy="32" r="6" fill="#1f7a3e"/><circle cx="121" cy="28" r="3" fill="#e23b3b"/>
  </svg>`;

  function tree(ornaments = true) {
    const o = ornaments ? `
      <g><circle cx="86" cy="96" r="6" fill="#e23b3b"/><circle cx="118" cy="118" r="6" fill="#ffd24a"/>
      <circle cx="74" cy="160" r="7" fill="#4aa8ff"/><circle cx="128" cy="176" r="7" fill="#e23b3b"/>
      <circle cx="98" cy="196" r="7" fill="#ffd24a"/><circle cx="60" cy="226" r="8" fill="#e23b3b"/>
      <circle cx="140" cy="232" r="8" fill="#4aa8ff"/><circle cx="104" cy="148" r="6" fill="#ffffff"/></g>
      <path d="M100 6 L106 22 L123 22 L109 32 L114 48 L100 38 L86 48 L91 32 L77 22 L94 22 Z" fill="#ffd24a"/>` : "";
    return `
    <svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg">
      <rect x="88" y="252" width="24" height="40" fill="#5b3a1e"/>
      <path d="M100 30 L150 120 L50 120 Z" fill="#1f7a3e"/>
      <path d="M100 70 L170 190 L30 190 Z" fill="#196b35"/>
      <path d="M100 120 L190 262 L10 262 Z" fill="#145c2d"/>
      <path d="M50 120 Q75 110 100 120 Q125 110 150 120 L145 112 Q100 100 55 112 Z" fill="#fff" opacity=".9"/>
      <path d="M30 190 Q65 176 100 190 Q135 176 170 190 L163 181 Q100 166 37 181 Z" fill="#fff" opacity=".9"/>
      <path d="M10 262 Q55 246 100 262 Q145 246 190 262 L182 252 Q100 234 18 252 Z" fill="#fff" opacity=".9"/>
      ${o}
    </svg>`;
  }

  const GIFT = (box, ribbon) => `
    <svg viewBox="0 0 100 90" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="30" width="84" height="58" rx="4" fill="${box}"/>
      <rect x="4" y="22" width="92" height="16" rx="3" fill="${box}" style="filter:brightness(1.15)"/>
      <rect x="44" y="22" width="12" height="66" fill="${ribbon}"/>
      <path d="M50 22 C30 2 18 18 48 22 C82 18 70 2 50 22 Z" fill="${ribbon}"/>
    </svg>`;

  // ---------- build scene ----------
  const scene = document.createElement("div");
  scene.className = "xmas-scene";
  scene.setAttribute("aria-hidden", "true");

  // Far layer: sky glow, bokeh, hills, distant trees (heavily blurred)
  const bokeh = Array.from({ length: 26 }, (_, i) => {
    const colors = ["#ff4b5c", "#3fd17a", "#ffd24a", "#5fb4ff", "#ffffff"];
    const size = 30 + Math.random() * 90;
    return `<i class="bokeh" style="left:${Math.random() * 100}%;top:${Math.random() * 85}%;width:${size}px;height:${size}px;
      background:${colors[i % colors.length]};animation-delay:${-Math.random() * 6}s"></i>`;
  }).join("");
  const farTrees = [4, 13, 22, 70, 80, 90].map((x, i) =>
    `<div class="xmas-art far-tree" style="left:${x}%;height:${28 + (i % 3) * 8}vh">${tree(false)}</div>`).join("");

  scene.innerHTML = `
    <div class="xmas-far">
      <div class="moon"></div>
      ${bokeh}
      ${farTrees}
      <svg class="hills" viewBox="0 0 1600 300" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0 160 Q200 80 420 140 T860 120 T1300 150 T1600 110 V300 H0 Z" fill="#c9d6ec"/>
        <path d="M0 220 Q300 150 620 210 T1200 190 T1600 200 V300 H0 Z" fill="#eef3fb"/>
      </svg>
    </div>
    <canvas class="xmas-snow"></canvas>
    <div class="xmas-near">
      <div class="xmas-art near snowman left">${SNOWMAN}</div>
      <div class="xmas-art near snowman right">${SNOWMAN}</div>
      <div class="xmas-art near tree left">${tree()}</div>
      <div class="xmas-art near tree right">${tree()}</div>
      <div class="xmas-art near gift g1">${GIFT("#d42a3a", "#ffd24a")}</div>
      <div class="xmas-art near gift g2">${GIFT("#1f7a3e", "#ffffff")}</div>
      <div class="xmas-art near gift g3">${GIFT("#2f6fdc", "#e23b3b")}</div>
    </div>
    <div class="xmas-lights"></div>`;
  document.body.prepend(scene);

  // ---------- string lights across the top ----------
  const lightsEl = scene.querySelector(".xmas-lights");
  const BULB_COLORS = ["#ff3b4e", "#2fd26f", "#ffd23f", "#3fa2ff", "#ff8a3d", "#c86bff"];
  function buildLights() {
    const w = window.innerWidth;
    const swags = Math.max(2, Math.round(w / 420));
    const swagW = w / swags;
    const sag = Math.min(70, window.innerHeight * 0.07);
    const top = 6;
    let path = "";
    let bulbs = "";
    let n = 0;
    for (let s = 0; s < swags; s++) {
      const x0 = s * swagW, x1 = x0 + swagW, cx = x0 + swagW / 2;
      path += `M${x0} ${top} Q${cx} ${top + sag * 2} ${x1} ${top} `;
      const per = Math.max(5, Math.round(swagW / 60));
      for (let k = 1; k < per; k++) {
        const t = k / per;
        // point + tangent on quadratic bezier
        const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const y = (1 - t) ** 2 * top + 2 * (1 - t) * t * (top + sag * 2) + t * t * top;
        const dy = 2 * (1 - t) * (sag * 2) + 2 * t * (-sag * 2);
        const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx);
        const angle = Math.atan2(dy, dx) * 180 / Math.PI;
        const c = BULB_COLORS[n++ % BULB_COLORS.length];
        const tilt = (k % 2 ? 1 : -1) * 12;
        bulbs += `<span class="bulb" style="left:${x}px;top:${y}px;--c:${c};transform:rotate(${angle + tilt}deg);
          animation-delay:${-(Math.random() * 3).toFixed(2)}s;animation-duration:${(1.8 + Math.random() * 1.6).toFixed(2)}s"></span>`;
      }
    }
    lightsEl.innerHTML = `<svg class="wire" width="${w}" height="${sag * 2 + 20}"><path d="${path}" /></svg>${bulbs}`;
  }
  buildLights();
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(buildLights, 150); });

  // ---------- falling snow ----------
  const canvas = scene.querySelector(".xmas-snow");
  const ctx = canvas.getContext("2d");
  let flakes = [];
  function sizeCanvas() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((innerWidth * innerHeight) / 9000);
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: 0.8 + Math.random() * 3.2,
      s: 0.3 + Math.random() * 1.1,
      d: Math.random() * Math.PI * 2,
    }));
  }
  sizeCanvas();
  window.addEventListener("resize", sizeCanvas);
  function drawSnow() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const f of flakes) {
      if (!reduceMotion) {
        f.y += f.s * (0.6 + f.r / 4);
        f.d += 0.01;
        f.x += Math.sin(f.d) * 0.4;
        if (f.y > innerHeight + 5) { f.y = -5; f.x = Math.random() * innerWidth; }
      }
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${0.35 + f.r / 6})`;
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduceMotion) requestAnimationFrame(drawSnow);
  }
  drawSnow();
})();
