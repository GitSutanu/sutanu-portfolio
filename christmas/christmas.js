/* Christmas / New Year seasonal layer. Self-contained: it only ADDS elements, nothing in the page is changed.
   - canvas snowfall + Santa's sleigh flying across every so often
   - string lights along the top, Santa hats on the logo and the hero name
   - "Merry Christmas & Happy New Year" greeting card (uses a LottieFiles Christmas tree animation)
   TO REMOVE EVERYTHING: delete the whole "christmas" folder and the block between <!-- XMAS START --> and <!-- XMAS END --> (two places) in index.html. */
(function () {
  "use strict";

  /* ---------- Settings ---------- */
  var MUSIC = true;                             /* <<< background music: true = yes, false = no */
  var MUSIC_VOLUME = 0.16;                      /* 0 to 1. Keep it low (0.05 very soft, 0.2 clearly audible) */
  var MUSIC_FILE = "";                          /* optional: path to your own instrumental mp3, e.g. "./assets/xmas.mp3". Empty = built-in music-box tune */
  var ACTIVE_FROM = new Date(2026, 11, 1);      /* 1 Dec 2026 (months count from 0: 11 = December) */
  var ACTIVE_UNTIL = new Date(2027, 0, 2);      /* switches itself off at 12:00 midnight after 1 Jan 2027 (i.e. 2 Jan 2027, 00:00) and never comes back */
  var SANTA_FIRST_MS = 2600;                    /* first flight after the page has loaded */
  var SANTA_GAP_MS = [16000, 26000];            /* pause between flights (min, max) */
  var SANTA_FLIGHT_MS = 13000;                  /* time to cross the screen */
  var CARD_AUTOCLOSE_MS = 14000;                /* greeting card folds away into the small button */
  var LOTTIE_PLAYER = "https://unpkg.com/@lottiefiles/dotlottie-wc@0.12.3/dist/dotlottie-wc.js";
  var LOTTIE_LOCAL = "./christmas/christmas-tree.lottie"; /* "Christmas Tree" by JAStudio, lottiefiles.com/free-animation/christmas-tree-KqKDiHYvKJ */
  var LOTTIE_REMOTE = "https://assets-v2.lottiefiles.com/a/5f4c4f92-1167-11ee-bb74-6ba7b30a5a69/v6m0RqwoS1.lottie";

  var html = document.documentElement, now = new Date();
  function inSeason() {
    var q = /[?&]xmas=([01])/.exec(location.search); if (q) return q[1] === "1";   /* ?xmas=1 forces it on, ?xmas=0 off */
    return now >= ACTIVE_FROM && now < ACTIVE_UNTIL;
  }
  if (!inSeason()) return;
  var msLeft = ACTIVE_UNTIL - now; if (msLeft > 0 && msLeft < 2147483647 && !/[?&]xmas=1/.test(location.search)) setTimeout(function () { location.reload(); }, msLeft + 1000);   /* a tab left open past the end date cleans itself up */

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var newYear = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
  var advance = now.getMonth() === 11 && now.getDate() < 25;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function el(tag, cls, inner) { var n = document.createElement(tag); if (cls) n.className = cls; if (inner) n.innerHTML = inner; return n; }
  function rand(a, b) { return a + Math.random() * (b - a); }

  html.classList.add("xmas");
  var effectsOn = store("sutanu-xmas-snow") !== "off";
  if (!effectsOn) html.classList.add("xmas-off");

  var font = el("link"); font.rel = "stylesheet"; font.href = "https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap"; document.head.appendChild(font);

  /* ---------- Santa hats ---------- */
  var HAT = '<svg viewBox="0 0 66 56" aria-hidden="true"><path d="M8 41C9 20 26 3 44 7c10 2 16 11 15 23-5-7-11-8-16-4 4 5 8 10 9 15z" fill="#D62839"/><path d="M14 38C17 22 28 10 42 9" fill="none" stroke="#F0596A" stroke-width="3" stroke-linecap="round" opacity=".55"/><rect x="3" y="37" width="54" height="15" rx="7.5" fill="#fff" stroke="#D8E0E8" stroke-width="1"/><circle cx="59" cy="31" r="6.5" fill="#fff" stroke="#D8E0E8" stroke-width="1"/></svg>';
  var logo = document.querySelector(".nav__logo"); if (logo) logo.appendChild(el("span", "xmas-hat xmas-hat--logo", HAT));
  var heroName = document.querySelector(".hero__name"); if (heroName) { var hh = el("span", "xmas-hat xmas-hat--hero", HAT); hh.setAttribute("aria-hidden", "true"); heroName.appendChild(hh); }

  /* ---------- String lights ---------- */
  var NS = "http://www.w3.org/2000/svg";
  var lights = document.createElementNS(NS, "svg"); lights.setAttribute("class", "xmas-lights"); lights.setAttribute("aria-hidden", "true");
  document.body.appendChild(lights);
  function buildLights() {
    var w = document.documentElement.clientWidth, small = w <= 980;
    var span = small ? 120 : 170, n = Math.max(2, Math.round(w / span)), seg = w / n, droop = small ? 13 : 22, y0 = small ? 2 : 3, per = small ? 4 : 5;
    var d = "M0 " + y0, out = "", idx = 0;
    for (var s = 0; s < n; s++) {
      var x0 = s * seg; d += " Q" + (x0 + seg / 2).toFixed(1) + " " + (y0 + droop * 2) + " " + (x0 + seg).toFixed(1) + " " + y0;
      for (var k = 0; k < per; k++) {
        var t = (k + 0.5) / per, x = (x0 + seg * t).toFixed(1), y = (y0 + 4 * droop * t * (1 - t)).toFixed(1);
        out += '<g class="bulb c' + (idx % 5) + '" style="--i:' + ((idx * 7) % 11) + '" transform="translate(' + x + " " + y + ')"><circle class="glow" cy="9" r="11" fill="currentColor"/><rect class="cap" x="-2.2" y="-.5" width="4.4" height="4.5" rx="1"/><ellipse cx="0" cy="9.5" rx="4.1" ry="5.8" fill="currentColor"/><ellipse class="shine" cx="-1.3" cy="7.6" rx="1" ry="1.8"/></g>';
        idx++;
      }
    }
    lights.setAttribute("viewBox", "0 0 " + w + " " + (small ? 40 : 54)); lights.setAttribute("preserveAspectRatio", "none");
    lights.innerHTML = '<path class="wire" d="' + d + '"/>' + out;
  }
  buildLights();

  /* ---------- Canvas: snow + Santa ---------- */
  var cv = el("canvas", "xmas-sky"); cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);
  var ctx = cv.getContext("2d"), W = 0, H = 0, DPR = 1, flakes = [], sparks = [], gifts = [], rockets = [], santa = null, nextSanta = Infinity, dir = 1, raf = 0, last = 0, ready = false;

  function makeFlake(top) {
    var z = Math.random(), big = Math.random() < 0.07;       /* depth: 0 far, 1 near; a few large out-of-focus flakes close to the "camera" */
    var r = big ? 7 + Math.random() * 4.5 : 1.5 + Math.pow(z, 1.5) * 4.3;
    return { x: Math.random() * W, y: top ? -14 - Math.random() * 30 : Math.random() * H, z: z, r: r, vy: big ? 70 + Math.random() * 30 : 24 + z * 56, ph: Math.random() * 6.28, sw: 0.5 + Math.random() * 1.1, a: big ? 0.34 : 0.62 + z * 0.38 };
  }
  var flakeImg = null, flakeTheme = "";
  function flakeSprite(dark) {                               /* soft round flake: bright core, feathered edge (a cool halo on the light theme so white snow still shows) */
    var c = document.createElement("canvas"), g = c.getContext("2d"), gr; c.width = c.height = 64;
    gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    if (dark) { gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.38, "rgba(255,255,255,.92)"); gr.addColorStop(0.7, "rgba(226,238,255,.32)"); gr.addColorStop(1, "rgba(226,238,255,0)"); }
    else { gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(246,250,255,1)"); gr.addColorStop(0.52, "rgba(132,164,205,.9)"); gr.addColorStop(0.78, "rgba(120,152,196,.3)"); gr.addColorStop(1, "rgba(120,152,196,0)"); }
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
  }
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var want = Math.round(Math.min(114, Math.max(27, W * H / 14200)));   /* 40% fewer than before */
    while (flakes.length < want) flakes.push(makeFlake(false));
    flakes.length = want;
  }

  function drawSnow(dt, t) {
    var dark = html.dataset.theme === "dark", wind = Math.sin(t * 0.00023) * 16 + Math.sin(t * 0.00071) * 7;
    var th = dark ? "d" : "l"; if (th !== flakeTheme) { flakeTheme = th; flakeImg = flakeSprite(dark); }
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy * dt; f.ph += f.sw * dt; f.x += (Math.sin(f.ph) * (10 + f.z * 16) + wind * (0.4 + f.z)) * dt;
      if (f.y > H + 16) { flakes[i] = f = makeFlake(true); }
      if (f.x < -16) f.x = W + 16; else if (f.x > W + 16) f.x = -16;
      var d = f.r * 3.1; ctx.globalAlpha = f.a;
      ctx.drawImage(flakeImg, f.x - d / 2, f.y - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
  }

  /* --- Santa artwork (drawn facing right, origin = middle of the sleigh) --- */
  function leg(x, y, ang, len) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.strokeStyle = "#7A4A24"; ctx.lineWidth = 5.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len); ctx.stroke();
    ctx.strokeStyle = "#3A2413"; ctx.beginPath(); ctx.moveTo(0, len - 1); ctx.lineTo(0, len + 3); ctx.stroke();
    ctx.restore();
  }
  function reindeer(x, y, ph, rudolph) {
    var g = Math.sin(ph), bob = Math.cos(ph) * 2.2;
    ctx.save(); ctx.translate(x, y + bob); ctx.rotate(-0.06 + g * 0.035);
    leg(-20, 6, 0.35 + g * 0.75, 23); leg(17, 6, -0.35 - g * 0.75, 23);                       /* far legs */
    ctx.fillStyle = "#8A5529"; ctx.beginPath(); ctx.ellipse(-30, -6, 6, 4, -0.7, 0, 6.2832); ctx.fill();  /* tail */
    ctx.fillStyle = "#A8693A"; ctx.beginPath(); ctx.ellipse(0, 0, 29, 14.5, 0, 0, 6.2832); ctx.fill();      /* body */
    ctx.beginPath(); ctx.moveTo(12, -8); ctx.quadraticCurveTo(22, -26, 30, -30); ctx.lineTo(40, -22); ctx.quadraticCurveTo(30, -8, 26, 6); ctx.closePath(); ctx.fill(); /* neck */
    ctx.fillStyle = "#C98A55"; ctx.beginPath(); ctx.ellipse(-2, 6, 20, 6.5, 0, 0, 6.2832); ctx.fill();      /* belly */
    ctx.strokeStyle = "#E2C293"; ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.lineJoin = "round";       /* antlers */
    ctx.beginPath(); ctx.moveTo(31, -34); ctx.lineTo(27, -50); ctx.moveTo(29, -42); ctx.lineTo(21, -47); ctx.moveTo(28, -46); ctx.lineTo(33, -53);
    ctx.moveTo(36, -34); ctx.lineTo(39, -49); ctx.moveTo(38, -42); ctx.lineTo(45, -47); ctx.stroke();
    ctx.fillStyle = "#8A5529"; ctx.beginPath(); ctx.ellipse(27, -33, 6, 3.2, -0.9, 0, 6.2832); ctx.fill();  /* ear */
    ctx.fillStyle = "#A8693A"; ctx.beginPath(); ctx.ellipse(36, -27, 10.5, 8, 0.25, 0, 6.2832); ctx.fill(); /* head */
    ctx.fillStyle = "#C98A55"; ctx.beginPath(); ctx.ellipse(44, -23.5, 7, 5.4, 0.3, 0, 6.2832); ctx.fill(); /* muzzle */
    ctx.fillStyle = "#1B1410"; ctx.beginPath(); ctx.arc(38, -30, 1.6, 0, 6.2832); ctx.fill();               /* eye */
    if (rudolph) { ctx.save(); ctx.shadowColor = "#FF3B30"; ctx.shadowBlur = 16; ctx.fillStyle = "#FF3B30"; ctx.beginPath(); ctx.arc(50.5, -24.5, 4.2, 0, 6.2832); ctx.fill(); ctx.fill(); ctx.restore(); }
    else { ctx.fillStyle = "#3A2413"; ctx.beginPath(); ctx.arc(50.5, -24.5, 2.8, 0, 6.2832); ctx.fill(); }
    ctx.strokeStyle = "#D62839"; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(15, -14); ctx.quadraticCurveTo(22, 0, 16, 12); ctx.stroke(); /* harness */
    ctx.beginPath(); ctx.moveTo(22, -22); ctx.lineTo(33, -13); ctx.stroke();                                                               /* collar */
    ctx.fillStyle = "#FFC93C"; ctx.beginPath(); ctx.arc(29, -14, 3, 0, 6.2832); ctx.fill();                                                 /* bell */
    leg(-16, 8, -0.35 - g * 0.75, 23); leg(21, 8, 0.35 + g * 0.75, 23);                         /* near legs */
    ctx.restore();
  }
  function sleigh() {
    /* gift sack */
    ctx.fillStyle = "#7B5A2E"; ctx.beginPath(); ctx.ellipse(-38, -30, 21, 23, -0.2, 0, 6.2832); ctx.fill();
    ctx.fillStyle = "#93703C"; ctx.beginPath(); ctx.ellipse(-42, -36, 10, 12, -0.3, 0, 6.2832); ctx.fill();
    ctx.fillStyle = "#2FA35B"; ctx.fillRect(-30, -62, 17, 16); ctx.fillStyle = "#FFC93C"; ctx.fillRect(-23.5, -62, 4, 16); ctx.fillRect(-30, -56, 17, 4);
    ctx.fillStyle = "#4DA8FF"; ctx.save(); ctx.translate(-50, -56); ctx.rotate(-0.3); ctx.fillRect(-7, -7, 14, 13); ctx.fillStyle = "#fff"; ctx.fillRect(-1.5, -7, 3, 13); ctx.restore();
    /* Santa */
    ctx.fillStyle = "#D62839"; ctx.beginPath(); ctx.ellipse(0, -24, 18, 20, 0, 0, 6.2832); ctx.fill();                    /* coat */
    ctx.fillStyle = "#fff"; ctx.fillRect(-3, -42, 6, 34);                                                                 /* fur line */
    ctx.fillStyle = "#1B1410"; ctx.fillRect(-18, -22, 36, 5); ctx.fillStyle = "#FFC93C"; ctx.fillRect(-4, -23.5, 8, 8);     /* belt */
    ctx.fillStyle = "#F3C9A5"; ctx.beginPath(); ctx.arc(5, -50, 10.5, 0, 6.2832); ctx.fill();                             /* face */
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(-6, -50); ctx.quadraticCurveTo(-4, -30, 8, -32); ctx.quadraticCurveTo(19, -34, 16, -50); ctx.quadraticCurveTo(10, -44, 5, -46); ctx.quadraticCurveTo(0, -44, -6, -50); ctx.fill(); /* beard */
    ctx.fillStyle = "#E79C86"; ctx.beginPath(); ctx.arc(14, -49, 2.4, 0, 6.2832); ctx.fill();                              /* nose */
    ctx.fillStyle = "#1B1410"; ctx.beginPath(); ctx.arc(9.5, -53, 1.3, 0, 6.2832); ctx.fill();                             /* eye */
    ctx.fillStyle = "#D62839"; ctx.beginPath(); ctx.moveTo(-6, -56); ctx.quadraticCurveTo(0, -76, 14, -64); ctx.quadraticCurveTo(-4, -74, -22, -58); ctx.quadraticCurveTo(-12, -60, -6, -56); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-6, -57); ctx.quadraticCurveTo(2, -74, 15, -58); ctx.closePath(); ctx.fill();               /* hat */
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 5.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-5, -57); ctx.quadraticCurveTo(5, -62, 15, -58); ctx.stroke(); /* hat brim */
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-23, -57, 4.6, 0, 6.2832); ctx.fill();                                /* pom-pom */
    ctx.strokeStyle = "#D62839"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(6, -30); ctx.quadraticCurveTo(18, -22, 27, -26); ctx.stroke(); /* arm */
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(29, -26, 5, 0, 6.2832); ctx.fill();                                   /* glove */
    /* sleigh body */
    ctx.fillStyle = "#C81F33"; ctx.beginPath(); ctx.moveTo(-58, -40); ctx.quadraticCurveTo(-64, 12, -26, 12); ctx.lineTo(30, 12); ctx.quadraticCurveTo(62, 12, 60, -30);
    ctx.quadraticCurveTo(50, -10, 30, -10); ctx.lineTo(-26, -10); ctx.quadraticCurveTo(-40, -10, -42, -40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#FFC93C"; ctx.lineWidth = 2.6; ctx.lineJoin = "round"; ctx.stroke();
    ctx.strokeStyle = "#E8B84A"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-40, 1); ctx.quadraticCurveTo(-10, 6, 38, 0); ctx.stroke();   /* trim */
    ctx.lineWidth = 3.4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-30, 12); ctx.lineTo(-30, 26); ctx.moveTo(26, 12); ctx.lineTo(26, 26);
    ctx.moveTo(-52, 26); ctx.lineTo(40, 26); ctx.quadraticCurveTo(64, 26, 64, 6); ctx.quadraticCurveTo(64, -2, 57, 0); ctx.stroke();         /* runner */
  }
  function drawSanta(s, t) {
    var k = s.scale;
    ctx.save(); ctx.translate(s.x, s.y); ctx.scale(k * s.dir, k); ctx.rotate(s.tilt);
    var ph = t * 0.011;
    ctx.strokeStyle = "rgba(232,195,106,.95)"; ctx.lineWidth = 1.6; ctx.lineCap = "round";                                  /* reins */
    ctx.beginPath(); ctx.moveTo(29, -26); ctx.quadraticCurveTo(80, -6, 143, -14); ctx.moveTo(143, -14); ctx.quadraticCurveTo(190, -4, 239, -14);
    ctx.moveTo(60, 4); ctx.quadraticCurveTo(84, 10, 104, 2); ctx.stroke();
    reindeer(124, 0, ph + 1.3, false);
    reindeer(220, -2, ph, true);
    sleigh();
    ctx.restore();
  }
  function launchSanta() {
    var k = Math.max(0.5, Math.min(1, W / 1250)), span = 330 * k;
    santa = { dir: dir, scale: k, t0: performance.now(), baseY: H * rand(0.2, 0.42), amp: rand(18, 42), span: span, drops: [rand(0.3, 0.4), rand(0.52, 0.62), rand(0.72, 0.82)], x: 0, y: 0, tilt: 0, emit: 0 };
    dir = -dir;
  }
  function stepSanta(dt, t) {
    if (!santa) { if (t >= nextSanta && !document.hidden) launchSanta(); return; }
    var s = santa, p = (t - s.t0) / SANTA_FLIGHT_MS;
    if (p >= 1) { santa = null; nextSanta = t + rand(SANTA_GAP_MS[0], SANTA_GAP_MS[1]); return; }
    var total = W + s.span * 2, px = -s.span + total * p, wave = Math.sin(p * 9.4);
    s.x = s.dir > 0 ? px - 60 * s.scale : W - px + 60 * s.scale;
    s.y = s.baseY + wave * s.amp - p * H * 0.06;
    s.tilt = Math.cos(p * 9.4) * 0.07 - 0.04;
    s.emit += dt;                                                              /* golden sparkle trail behind the runner */
    while (s.emit > 0.028) { s.emit -= 0.028; sparks.push({ x: s.x - s.dir * 58 * s.scale + rand(-6, 6), y: s.y + rand(4, 26) * s.scale, vx: -s.dir * rand(8, 40), vy: rand(-10, 26), life: 0, max: rand(0.7, 1.5), r: rand(1, 2.6) * s.scale, gold: Math.random() < 0.72 }); }
    drawSanta(s, t);
    if (s.drops.length && p >= s.drops[0]) {                                   /* Santa drops a present now and then */
      s.drops.shift();
      gifts.push({ x: s.x - s.dir * 36 * s.scale, y: s.y - 10 * s.scale, vx: s.dir * rand(30, 70), vy: -30, rot: rand(-0.5, 0.5), vr: rand(-1.6, 1.6), size: rand(13, 18) * (0.7 + s.scale * 0.3), c: GIFT_COLORS[Math.floor(Math.random() * GIFT_COLORS.length)], ph: Math.random() * 6.28 });
    }
  }
  var GIFT_COLORS = [["#2FA35B", "#FFC93C"], ["#D62839", "#FFFFFF"], ["#4DA8FF", "#FFFFFF"], ["#C77DFF", "#FFC93C"]];
  function drawGifts(dt) {
    for (var i = gifts.length - 1; i >= 0; i--) {
      var g = gifts[i]; g.ph += dt * 2.2; g.vy = Math.min(g.vy + 190 * dt, 150); g.vx *= 1 - 0.9 * dt;
      g.x += (g.vx + Math.sin(g.ph) * 22) * dt; g.y += g.vy * dt; g.rot += g.vr * dt;
      if (g.y > H + 30) { gifts.splice(i, 1); continue; }
      var z = g.size;
      ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.rot); ctx.globalAlpha = Math.min(1, (H + 20 - g.y) / 120);
      ctx.fillStyle = g.c[0]; ctx.fillRect(-z / 2, -z / 2, z, z);
      ctx.fillStyle = g.c[1]; ctx.fillRect(-z * 0.11, -z / 2, z * 0.22, z); ctx.fillRect(-z / 2, -z * 0.11, z, z * 0.22);
      ctx.beginPath(); ctx.ellipse(-z * 0.2, -z * 0.62, z * 0.2, z * 0.13, -0.5, 0, 6.2832); ctx.ellipse(z * 0.2, -z * 0.62, z * 0.2, z * 0.13, 0.5, 0, 6.2832); ctx.fill();
      ctx.restore();
    }
  }
  /* --- sparkle bursts (click) and fireworks (end of page) --- */
  function burst(x, y, n, speed, colors, big) {
    for (var i = 0; i < n; i++) {
      var a = (i / n) * 6.2832 + rand(-0.15, 0.15), v = speed * rand(0.45, 1);
      sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rand(big ? 1 : 0.6, big ? 2.1 : 1), r: big ? rand(2, 4.2) : rand(1, 2.2), col: colors[i % colors.length], drag: big ? 1.6 : 2.4 });
    }
  }
  var FIRE = [["#FFC93C", "#FFF3C9"], ["#FF4D5E", "#FFD0D5"], ["#2FCB78", "#D5FFE7"], ["#4DA8FF", "#DCEEFF"], ["#C77DFF", "#F1DDFF"]];
  function drawRockets(dt) {
    for (var i = rockets.length - 1; i >= 0; i--) {
      var r = rockets[i]; if (r.wait > 0) { r.wait -= dt; continue; }
      r.y -= r.v * dt; r.v -= 240 * dt;
      ctx.globalAlpha = 0.9; ctx.fillStyle = "#FFE39A"; ctx.beginPath(); ctx.arc(r.x, r.y, 2, 0, 6.2832); ctx.fill();
      ctx.globalAlpha = 0.35; ctx.fillRect(r.x - 0.8, r.y, 1.6, 16);
      if (r.y <= r.ty || r.v <= 40) { burst(r.x, r.y, 70, rand(210, 300), FIRE[r.c], true); rockets.splice(i, 1); }
    }
    ctx.globalAlpha = 1;
  }
  function fireworks() {
    if (!raf) return;
    for (var i = 0; i < 7; i++) rockets.push({ x: W * rand(0.12, 0.88), y: H + 10, ty: H * rand(0.16, 0.5), v: rand(560, 700), wait: i * 0.38 + rand(0, 0.2), c: i % FIRE.length });
  }
  function drawSparks(dt) {
    for (var i = sparks.length - 1; i >= 0; i--) {
      var p = sparks[i]; p.life += dt; if (p.life >= p.max) { sparks.splice(i, 1); continue; }
      if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; p.vy += 60 * dt; } else p.vy += 16 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      var a = 1 - p.life / p.max, r = p.r * (0.6 + a);
      ctx.globalAlpha = a; ctx.fillStyle = p.col || (p.gold ? "#FFC93C" : "#FFF3C9");
      ctx.beginPath(); ctx.moveTo(p.x, p.y - r * 1.9); ctx.quadraticCurveTo(p.x, p.y, p.x + r * 1.9, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + r * 1.9); ctx.quadraticCurveTo(p.x, p.y, p.x - r * 1.9, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - r * 1.9); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    ctx.clearRect(0, 0, W, H);
    drawSnow(dt, t); drawRockets(dt); drawSparks(dt); drawGifts(dt); stepSanta(dt, t);
  }
  function start() { if (raf || reduced || !effectsOn || !ready) return; last = performance.now(); if (nextSanta === Infinity) nextSanta = last + SANTA_FIRST_MS; raf = requestAnimationFrame(frame); }
  function stop() { cancelAnimationFrame(raf); raf = 0; santa = null; sparks.length = 0; gifts.length = 0; rockets.length = 0; ctx.clearRect(0, 0, W, H); }

  resize();
  var rz = 0; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { resize(); buildLights(); }, 150); });

  /* ---------- Extras: snow caps, click sparkles, footer scene + fireworks ---------- */
  var CAP = '<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 12C4 4 20 2 34 5 50 0 70 1 84 4c16-4 38-3 52 0 16-3 40-4 54 2 8 2 8 7 4 7s-4 4-8 4-3-5-8-5h-58c-4 0-3 6-8 6s-4-6-8-6H40c-4 0-3 4-8 4s-4-4-8-4z" fill="#fff" stroke="#CFDCEA" stroke-width=".8" vector-effect="non-scaling-stroke"/></svg>';
  Array.prototype.forEach.call(document.querySelectorAll(".nav__bar, .hero__visual .stat-card"), function (host) { var c = el("span", "xmas-cap", CAP); c.setAttribute("aria-hidden", "true"); host.appendChild(c); });

  window.addEventListener("pointerdown", function (e) {                       /* a little puff of sparkles wherever you click */
    if (!raf || e.target.closest(".xmas-card, .xmas-fab")) return;
    burst(e.clientX, e.clientY, 12, 120, ["#FFC93C", "#FFFFFF", "#9FD8BF"], false);
  }, { passive: true });

  function countdown() {
    var d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()), xmasDay = new Date(now.getFullYear(), 11, 25), m = now.getMonth(), txt;
    var toX = Math.round((xmasDay - d0) / 864e5), toNY = Math.round((new Date(newYear, 0, 1) - d0) / 864e5);
    if (m === 11 && toX > 0) txt = "<b>" + toX + "</b> " + (toX === 1 ? "day" : "days") + " to Christmas";
    else if (m === 11 && toX === 0) txt = "It&rsquo;s Christmas Day!";
    else if (m === 11) txt = "<b>" + toNY + "</b> " + (toNY === 1 ? "day" : "days") + " to " + newYear;
    else if (m === 0) txt = "Welcome, " + newYear + "!";
    else return "";
    return '<p class="xmas-card__count"><span aria-hidden="true">\uD83C\uDF81</span><span>' + txt + "</span></p>";
  }

  var footer = document.querySelector(".footer");
  if (footer) {
    var st = "", tr = "", i, sx = [40, 130, 215, 330, 420, 505, 590, 905, 990, 1080, 1170, 1260, 1345, 1410, 270, 1130], sy = [18, 40, 12, 30, 52, 16, 38, 34, 14, 46, 22, 40, 16, 50, 60, 64];
    for (i = 0; i < sx.length; i++) st += '<circle class="star" style="--i:' + (i * 3 % 8) + '" cx="' + sx[i] + '" cy="' + sy[i] + '" r="' + (i % 3 ? 1.1 : 1.7) + '"/>';
    function tree(x, y, k, lit) {
      var o = '<g transform="translate(' + x + " " + y + ") scale(" + k + ')"><rect x="-3" y="-6" width="6" height="10" fill="#5A3B22"/>' +
        '<path d="M0-62-22-30h9L-28-8h56L13-30h9z" fill="#17523D"/><path d="M0-62-11-46c4 2 7-1 11 1s7-2 11-1zM-17-30c5 3 9-1 14 1s9-2 16-1l-4-6h-22z" fill="#F4F8FC"/>';
      if (lit) o += '<circle class="lit" style="--i:1" cx="-8" cy="-20" r="2.2" fill="#FF4D5E"/><circle class="lit" style="--i:3" cx="7" cy="-16" r="2.2" fill="#FFC93C"/><circle class="lit" style="--i:2" cx="-2" cy="-38" r="2" fill="#4DA8FF"/><circle class="lit" style="--i:4" cx="14" cy="-12" r="2" fill="#2FCB78"/><path d="M0-70l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5z" fill="#FFC93C"/>';
      return o + "</g>";
    }
    [[70, 112, .8], [150, 118, 1.1, 1], [250, 110, .7], [420, 116, .9], [560, 112, .75, 1], [880, 114, .8], [1010, 118, 1.15, 1], [1120, 110, .7], [1270, 116, .95], [1380, 112, .8, 1]].forEach(function (a) { tr += tree(a[0], a[1], a[2], a[3]); });
    var scene = el("div", "xmas-scene",
      '<svg viewBox="0 0 1440 140" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + st +
      '<circle cx="1210" cy="34" r="17" fill="#FBE7A6" opacity=".95"/><circle cx="1203" cy="30" r="15" fill="#10263A" opacity=".55"/>' +
      '<path d="M0 104c180-30 330-26 520-6s330 16 500-4 290-18 420 2v44H0z" fill="#C4D6E6"/>' + tr +
      '<path d="M0 122c200-22 380-16 600-6s420 6 840-8v32H0z" fill="#F4F8FC"/>' +
      '<g transform="translate(722 118)"><circle cy="-12" r="15" fill="#fff" stroke="#C4D6E6"/><circle cy="-34" r="10.5" fill="#fff" stroke="#C4D6E6"/><path d="M-9-41h18v-13H-9z" fill="#1B1410"/><rect x="-13" y="-43" width="26" height="3.4" rx="1.5" fill="#1B1410"/><rect x="-9" y="-46" width="18" height="3" fill="#D62839"/>' +
      '<circle cx="-3.5" cy="-36" r="1.3" fill="#1B1410"/><circle cx="3.5" cy="-36" r="1.3" fill="#1B1410"/><path d="M0-33l10 2-10 2z" fill="#FF8A3C"/><path d="M-10-26q10 6 20 0" fill="none" stroke="#D62839" stroke-width="4" stroke-linecap="round"/><path d="M7-24l5 12" stroke="#D62839" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M-14-18l-16-10m6 4-1-6M14-18l16-10m-6 4 1-6" stroke="#5A3B22" stroke-width="2" stroke-linecap="round" fill="none"/><circle cy="-16" r="1.4" fill="#1B1410"/><circle cy="-9" r="1.4" fill="#1B1410"/></g>' +
      '<g transform="translate(790 120)"><rect x="-9" y="-16" width="18" height="16" fill="#D62839"/><rect x="-2" y="-16" width="4" height="16" fill="#FFC93C"/><rect x="12" y="-11" width="13" height="11" fill="#2FA35B"/><rect x="17" y="-11" width="3" height="11" fill="#fff"/></g></svg>' +
      '<p class="xmas-scene__text">Merry Christmas &amp; Happy New Year ' + newYear + "</p>");
    scene.setAttribute("aria-hidden", "true");
    footer.parentNode.insertBefore(scene, footer);
    if ("IntersectionObserver" in window) {
      var lastShow = -1e9;
      new IntersectionObserver(function (en) { if (en[0].isIntersecting && performance.now() - lastShow > 20000) { lastShow = performance.now(); fireworks(); } }, { threshold: 0.6 }).observe(scene);
    }
  }

  /* ---------- Greeting card ---------- */
  var card = el("aside", "xmas-card",
    '<div class="xmas-card__art"><span class="xmas-card__fallback" aria-hidden="true">🎄</span></div>' +
    '<div class="xmas-card__text"><p class="xmas-card__kicker">' + (advance ? "Advance season&rsquo;s greetings" : "Season&rsquo;s greetings") + '</p>' +
    '<p class="xmas-card__title">Merry Christmas</p><p class="xmas-card__sub">&amp; Happy New Year <b>' + newYear + '</b></p>' +
    '<p class="xmas-card__from">' + (advance ? "Warm wishes in advance" : "Warm wishes") + ' &mdash; Sutanu</p>' + countdown() + '</div>' +
    '<button type="button" class="xmas-card__close" aria-label="Close greeting"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>' +
    (MUSIC ? '<button type="button" class="xmas-card__music" aria-label="Christmas music"><span aria-hidden="true">\u266A</span></button>' : "") +
    '<button type="button" class="xmas-card__snow"></button>');
  card.setAttribute("aria-label", "Season's greetings");
  var fab = el("button", "xmas-fab", '<span aria-hidden="true">🎄</span>'); fab.type = "button"; fab.setAttribute("aria-label", "Show Christmas greeting");
  document.body.appendChild(card); document.body.appendChild(fab);
  var snowBtn = card.querySelector(".xmas-card__snow"), closeTimer = 0, lottieLoaded = false;
  function labelSnow() { snowBtn.textContent = effectsOn ? "Snow: on" : "Snow: off"; snowBtn.setAttribute("aria-pressed", String(effectsOn)); }
  function loadLottie() {
    if (lottieLoaded) return; lottieLoaded = true;
    var art = card.querySelector(".xmas-card__art"), sc = el("script"); sc.type = "module"; sc.src = LOTTIE_PLAYER;
    sc.onload = function () {
      var p = document.createElement("dotlottie-wc");
      p.setAttribute("src", location.protocol === "file:" ? LOTTIE_REMOTE : LOTTIE_LOCAL); p.setAttribute("autoplay", ""); p.setAttribute("loop", "");
      art.appendChild(p);
      var tries = 0, iv = setInterval(function () {            /* keep the emoji until the animation has really loaded */
        var d = p.dotLottie; if (d && d.isLoaded) { art.classList.add("has-lottie"); clearInterval(iv); } else if (++tries > 40) { clearInterval(iv); p.remove(); }
      }, 250);
    };
    document.head.appendChild(sc);
  }
  function openCard(auto) {
    loadLottie(); card.classList.add("is-open"); fab.classList.remove("is-shown"); clearTimeout(closeTimer);
    if (auto) closeTimer = setTimeout(closeCard, CARD_AUTOCLOSE_MS);
  }
  function closeCard() { clearTimeout(closeTimer); card.classList.remove("is-open"); fab.classList.add("is-shown"); try { sessionStorage.setItem("sutanu-xmas-card", "seen"); } catch (e) {} }
  card.querySelector(".xmas-card__close").addEventListener("click", closeCard);
  card.addEventListener("pointerenter", function () { clearTimeout(closeTimer); });
  fab.addEventListener("click", function () { openCard(false); });
  snowBtn.addEventListener("click", function () {
    effectsOn = !effectsOn; store("sutanu-xmas-snow", effectsOn ? "on" : "off"); html.classList.toggle("xmas-off", !effectsOn); labelSnow();
    if (effectsOn) start(); else stop();
  });
  labelSnow();

  /* ---------- Music: soft instrumental music box (Jingle Bells + We Wish You a Merry Christmas, both public domain) ---------- */
  var musicOn = MUSIC && store("sutanu-xmas-music") !== "off", musicBtn = card.querySelector(".xmas-card__music");
  var actx = null, master = null, bus = null, song = null, songLen = 0, loopStart = 0, nextIdx = 0, begun = false, audioEl = null, BEAT = 0.46;
  var HZ = { C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196, A3: 220, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
  var FIFTH = { C3: "G3", F3: "C4", D3: "A3", G3: "D4", E3: "B3", A3: "E4" };
  function buildSong() {
    var ev = [], t = 0;
    function part(melody, bars, barLen, pickup) {
      var t0 = t, m = melody.split(" "), i;
      for (i = 0; i < m.length; i += 2) { var d = parseFloat(m[i + 1]); ev.push({ t: t, f: HZ[m[i]], d: d, v: 1 }); t += d; }
      for (i = 0; i < bars.length; i++) {
        var bt = t0 + pickup + i * barLen;
        ev.push({ t: bt, f: HZ[bars[i]], d: barLen, v: 0.5 }); ev.push({ t: bt + barLen / 2, f: HZ[FIFTH[bars[i]]], d: barLen / 2, v: 0.32 });
      }
    }
    part("E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 E5 1 D5 1 D5 1 E5 1 D5 2 G5 2 " +
         "E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 G5 1 G5 1 F5 1 D5 1 C5 4",
         ["C3", "C3", "C3", "C3", "F3", "C3", "D3", "G3", "C3", "C3", "C3", "C3", "F3", "C3", "G3", "C3"], 4, 0);
    t += 2;
    for (var r = 0; r < 2; r++) {
      part("G4 1 C5 1 C5 .5 D5 .5 C5 .5 B4 .5 A4 1 A4 1 A4 1 D5 1 D5 .5 E5 .5 D5 .5 C5 .5 B4 1 G4 1 G4 1 E5 1 E5 .5 F5 .5 E5 .5 D5 .5 C5 1 A4 1 G4 .5 G4 .5 A4 1 D5 1 B4 1 C5 2",
           ["C3", "F3", "D3", "G3", "E3", "A3", "F3", "C3"], 3, 1);
    }
    t += 4;
    ev.sort(function (a, b) { return a.t - b.t; }); song = ev; songLen = t;
  }
  function note(f, when, dur, vol) {
    var g = actx.createGain(), o = actx.createOscillator(), o2 = actx.createOscillator(), g2 = actx.createGain(), end = when + Math.max(1.2, dur * BEAT * 1.7);
    o.type = "sine"; o.frequency.value = f; o2.type = "sine"; o2.frequency.value = f * 3; g2.gain.value = 0.1;
    g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, end);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus);
    o.start(when); o2.start(when); o.stop(end + 0.05); o2.stop(when + 0.5);
  }
  function tickMusic() {
    if (!actx || actx.state !== "running" || !musicOn) return;
    if (!begun) { begun = true; loopStart = actx.currentTime + 0.4; master.gain.setValueAtTime(0.0001, actx.currentTime); master.gain.linearRampToValueAtTime(MUSIC_VOLUME, actx.currentTime + 3); }
    while (loopStart + song[nextIdx].t * BEAT < actx.currentTime + 0.9) {
      var e = song[nextIdx]; note(e.f, Math.max(actx.currentTime, loopStart + e.t * BEAT), e.d, e.v);
      if (++nextIdx >= song.length) { nextIdx = 0; loopStart += songLen * BEAT; }
    }
  }
  function wake() {                                    /* browsers only allow sound after the visitor's first click / tap / key press */
    if (!musicOn) return;
    if (audioEl) { if (audioEl.paused) audioEl.play().catch(function () {}); }
    else if (actx && actx.state === "suspended" && !document.hidden) actx.resume().catch(function () {});
  }
  function labelMusic() { if (musicBtn) { musicBtn.classList.toggle("is-off", !musicOn); musicBtn.setAttribute("aria-pressed", String(musicOn)); musicBtn.title = musicOn ? "Music: on" : "Music: off"; } }
  function startMusic() {
    if (!MUSIC || !musicOn || actx || audioEl) return;
    if (MUSIC_FILE) { audioEl = new Audio(MUSIC_FILE); audioEl.loop = true; audioEl.volume = MUSIC_VOLUME; }
    else {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      actx = new AC(); master = actx.createGain(); master.gain.value = 0.0001; master.connect(actx.destination);
      bus = actx.createGain(); bus.gain.value = 0.5; bus.connect(master);
      var dl = actx.createDelay(1), fb = actx.createGain(), wet = actx.createGain(); dl.delayTime.value = 0.29; fb.gain.value = 0.28; wet.gain.value = 0.22;   /* soft echo */
      bus.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(master);
      buildSong(); setInterval(tickMusic, 200);
    }
    wake();
    ["pointerdown", "keydown", "touchstart"].forEach(function (n) { window.addEventListener(n, wake, { passive: true }); });
  }
  function setMusic(on) {
    musicOn = on; store("sutanu-xmas-music", on ? "on" : "off"); labelMusic();
    if (on) { if (!actx && !audioEl) startMusic(); else wake(); if (actx && begun) master.gain.setTargetAtTime(MUSIC_VOLUME, actx.currentTime, 0.4); }
    else if (audioEl) audioEl.pause();
    else if (actx) { master.gain.setTargetAtTime(0.0001, actx.currentTime, 0.15); setTimeout(function () { if (!musicOn && actx.state === "running") actx.suspend(); }, 700); }
  }
  if (musicBtn) musicBtn.addEventListener("click", function (e) { e.stopPropagation(); setMusic(!musicOn); });
  document.addEventListener("visibilitychange", function () {       /* no music from a background tab */
    if (document.hidden) { if (audioEl) audioEl.pause(); else if (actx && actx.state === "running") actx.suspend(); }
    else wake();
  });
  labelMusic();

  /* ---------- Start once the page loader has gone ---------- */
  function go() {
    if (ready) return; ready = true; html.classList.add("xmas-ready"); start(); startMusic();
    var seen = false; try { seen = sessionStorage.getItem("sutanu-xmas-card") === "seen"; } catch (e) {}
    setTimeout(function () { if (seen) fab.classList.add("is-shown"); else openCard(true); }, 1800);
  }
  var loader = document.getElementById("loader");
  if (!loader) go();
  else {
    var mo = new MutationObserver(function () { if (!document.getElementById("loader")) { mo.disconnect(); go(); } });
    mo.observe(document.body, { childList: true });
    setTimeout(function () { mo.disconnect(); go(); }, 7000);
  }
})();
