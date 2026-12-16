/* Christmas / New Year seasonal layer. Self-contained: it only ADDS elements, nothing in the page is changed.
   - canvas snowfall + Santa's sleigh flying across every so often
   - string lights along the top, Santa hats on the logo and the hero name
   - "Merry Christmas & Happy New Year" greeting card (uses a LottieFiles Christmas tree animation)
   To remove it, delete the christmas.css <link> and this <script> from index.html. */
(function () {
  "use strict";

  /* ---------- Settings ---------- */
  var SEASON = { from: [12, 1], to: [1, 7] };   /* shown from 1 Dec to 7 Jan ([month, day]) */
  var SANTA_FIRST_MS = 2600;                    /* first flight after the page has loaded */
  var SANTA_GAP_MS = [16000, 26000];            /* pause between flights (min, max) */
  var SANTA_FLIGHT_MS = 13000;                  /* time to cross the screen */
  var CARD_AUTOCLOSE_MS = 14000;                /* greeting card folds away into the small button */
  var LOTTIE_PLAYER = "https://unpkg.com/@lottiefiles/dotlottie-wc@0.12.3/dist/dotlottie-wc.js";
  var LOTTIE_LOCAL = "./assets/lottie/christmas-tree.lottie"; /* "Christmas Tree" by JAStudio, lottiefiles.com/free-animation/christmas-tree-KqKDiHYvKJ */
  var LOTTIE_REMOTE = "https://assets-v2.lottiefiles.com/a/5f4c4f92-1167-11ee-bb74-6ba7b30a5a69/v6m0RqwoS1.lottie";

  var html = document.documentElement, now = new Date();
  function inSeason() {
    var q = /[?&]xmas=([01])/.exec(location.search); if (q) return q[1] === "1";   /* ?xmas=1 forces it on, ?xmas=0 off */
    var v = (now.getMonth() + 1) * 100 + now.getDate(), a = SEASON.from[0] * 100 + SEASON.from[1], b = SEASON.to[0] * 100 + SEASON.to[1];
    return a <= b ? (v >= a && v <= b) : (v >= a || v <= b);
  }
  if (!inSeason()) return;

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
  var ctx = cv.getContext("2d"), W = 0, H = 0, DPR = 1, flakes = [], sparks = [], santa = null, nextSanta = Infinity, dir = 1, raf = 0, last = 0, ready = false;

  function makeFlake(top) {
    var z = Math.random();                                   /* depth: 0 far, 1 near */
    return { x: Math.random() * W, y: top ? -10 : Math.random() * H, z: z, r: 0.9 + z * 2.6, vy: 22 + z * 58, ph: Math.random() * 6.28, sw: 0.5 + Math.random() * 1.1, a: 0.45 + z * 0.5 };
  }
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var want = Math.round(Math.min(190, Math.max(45, W * H / 8500)));
    while (flakes.length < want) flakes.push(makeFlake(false));
    flakes.length = want;
  }

  function drawSnow(dt, t) {
    var dark = html.dataset.theme === "dark", wind = Math.sin(t * 0.00023) * 16 + Math.sin(t * 0.00071) * 7;
    ctx.fillStyle = dark ? "#FFFFFF" : "#8FAACB";            /* white is invisible on the light theme, so use a frosty blue there */
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy * dt; f.ph += f.sw * dt; f.x += (Math.sin(f.ph) * (10 + f.z * 16) + wind * (0.4 + f.z)) * dt;
      if (f.y > H + 8) { flakes[i] = f = makeFlake(true); }
      if (f.x < -8) f.x = W + 8; else if (f.x > W + 8) f.x = -8;
      ctx.globalAlpha = f.a * (dark ? 0.9 : 0.8);
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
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
    santa = { dir: dir, scale: k, t0: performance.now(), baseY: H * rand(0.2, 0.42), amp: rand(18, 42), span: span, x: 0, y: 0, tilt: 0, emit: 0 };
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
  }
  function drawSparks(dt) {
    for (var i = sparks.length - 1; i >= 0; i--) {
      var p = sparks[i]; p.life += dt; if (p.life >= p.max) { sparks.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 16 * dt;
      var a = 1 - p.life / p.max, r = p.r * (0.6 + a);
      ctx.globalAlpha = a; ctx.fillStyle = p.gold ? "#FFC93C" : "#FFF3C9";
      ctx.beginPath(); ctx.moveTo(p.x, p.y - r * 1.9); ctx.quadraticCurveTo(p.x, p.y, p.x + r * 1.9, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + r * 1.9); ctx.quadraticCurveTo(p.x, p.y, p.x - r * 1.9, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - r * 1.9); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    ctx.clearRect(0, 0, W, H);
    drawSnow(dt, t); drawSparks(dt); stepSanta(dt, t);
  }
  function start() { if (raf || reduced || !effectsOn || !ready) return; last = performance.now(); if (nextSanta === Infinity) nextSanta = last + SANTA_FIRST_MS; raf = requestAnimationFrame(frame); }
  function stop() { cancelAnimationFrame(raf); raf = 0; santa = null; sparks.length = 0; ctx.clearRect(0, 0, W, H); }

  resize();
  var rz = 0; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { resize(); buildLights(); }, 150); });

  /* ---------- Greeting card ---------- */
  var card = el("aside", "xmas-card",
    '<div class="xmas-card__art"><span class="xmas-card__fallback" aria-hidden="true">🎄</span></div>' +
    '<div class="xmas-card__text"><p class="xmas-card__kicker">' + (advance ? "Advance season&rsquo;s greetings" : "Season&rsquo;s greetings") + '</p>' +
    '<p class="xmas-card__title">Merry Christmas</p><p class="xmas-card__sub">&amp; Happy New Year <b>' + newYear + '</b></p>' +
    '<p class="xmas-card__from">' + (advance ? "Warm wishes in advance" : "Warm wishes") + ' &mdash; Sutanu</p></div>' +
    '<button type="button" class="xmas-card__close" aria-label="Close greeting"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>' +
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

  /* ---------- Start once the page loader has gone ---------- */
  function go() {
    if (ready) return; ready = true; html.classList.add("xmas-ready"); start();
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
