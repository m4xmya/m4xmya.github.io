/* ==========================================================================
   Allulator Interactive Handheld Console + "Controller engaged" Engine
   Unifies the live interactive app carousel, settings, 12-cue soundboard,
   physical gamepad support, and full clamping "Controller engaged" sequence
   driven by window.ENGAGE with slow-motion and timeline scrubbing.
   ========================================================================== */

(function () {
  "use strict";

  var stage = document.getElementById("playable-stage");
  if (!stage) return;

  var TH = {
    BONE: {
      slug: "bone", en: "Bone",
      c: { ground: "#24262D", groundEnd: "#0C0D10", body: "#FBF8F1", bodyEnd: "#E6E0D3", edge: "#A39C8C", screen: "#1B2230", dpad: "#15161B", buttons: "#FF4B2B" },
      sh: "#000000", so: 0.045,
      dark: { background: "#131417", onBackground: "#F0F1F4", onSurfaceVariant: "#ACAFB9", surfaceContainer: "#222328", surfaceContainerHighest: "#33363C", primary: "#F1EADB", onPrimary: "#1A1A1E", secondaryContainer: "#3A3C42", error: "#FF8A80" },
      light: { background: "#F4F2F3", onBackground: "#14161C", onSurfaceVariant: "#5E616D", surfaceContainer: "#EDEBEA", surfaceContainerHighest: "#E0DEDC", primary: "#26272E", onPrimary: "#FBF8F1", secondaryContainer: "#E4E0DA", error: "#B3261E" }
    },
    ORANGE: {
      slug: "orange", en: "Orange",
      c: { ground: "#FF7A2F", groundEnd: "#F4480F", body: "#26201D", bodyEnd: "#120E0D", edge: "#000000", screen: "#FFD8B0", dpad: "#FF6A22", buttons: "#FFE9D2" },
      sh: "#7A1B00", so: 0.026,
      dark: { background: "#151213", onBackground: "#F1EFF2", onSurfaceVariant: "#B3A8AE", surfaceContainer: "#261F21", surfaceContainerHighest: "#3A3032", primary: "#FF8A47", onPrimary: "#2A0E00", secondaryContainer: "#443332", error: "#FF6B86" },
      light: { background: "#F7EDEC", onBackground: "#14161C", onSurfaceVariant: "#605D67", surfaceContainer: "#F2E3DE", surfaceContainerHighest: "#E6D2CD", primary: "#AD3A00", onPrimary: "#FFFFFF", secondaryContainer: "#ECD0C5", error: "#B00032" }
    },
    LIME: {
      slug: "lime", en: "Lime",
      c: { ground: "#D6FA4E", groundEnd: "#B4E51B", body: "#222819", bodyEnd: "#0E120A", edge: "#000000", screen: "#D3F75A", dpad: "#C8F23A", buttons: "#C8F23A" },
      sh: "#4E6B00", so: 0.026,
      dark: { background: "#131513", onBackground: "#F0F1F2", onSurfaceVariant: "#ABB2AE", surfaceContainer: "#212521", surfaceContainerHighest: "#323932", primary: "#C8F23A", onPrimary: "#1B2400", secondaryContainer: "#384132", error: "#FF8A80" },
      light: { background: "#F1F5EA", onBackground: "#14161C", onSurfaceVariant: "#5C6366", surfaceContainer: "#E9F0DC", surfaceContainerHighest: "#DAE3CA", primary: "#4B6400", onPrimary: "#FFFFFF", secondaryContainer: "#DCE7C0", error: "#B3261E" }
    },
    SUNSET: {
      slug: "sunset", en: "Sunset",
      c: { ground: "#1D1A24", groundEnd: "#0B0A0F", body: "#FFC24A", bodyMid: "#FF6A3D", bodyEnd: "#F0306E", edge: "#8E1546", screen: "#2A1024", dpad: "#1A0D14", buttons: "#1A0D14" },
      sh: "#000000", so: 0.045,
      dark: { background: "#151016", onBackground: "#F1EEF3", onSurfaceVariant: "#B2A2B6", surfaceContainer: "#251B26", surfaceContainerHighest: "#382B39", primary: "#FF7F96", onPrimary: "#3B0614", secondaryContainer: "#422B3D", error: "#FFB74A" },
      light: { background: "#F6E8F0", onBackground: "#14161C", onSurfaceVariant: "#5F586B", surfaceContainer: "#F0DAE6", surfaceContainerHighest: "#E3C6D7", primary: "#B3124A", onPrimary: "#FFFFFF", secondaryContainer: "#E9C0D3", error: "#8A4B00" }
    },
    ICE: {
      slug: "ice", en: "Ice",
      c: { ground: "#10202E", groundEnd: "#060C13", body: "#B9F6FF", bodyMid: "#49C4FF", bodyEnd: "#1A73F5", edge: "#0B3F9E", screen: "#08233F", dpad: "#06131F", buttons: "#06131F" },
      sh: "#000000", so: 0.045,
      dark: { background: "#0F1319", onBackground: "#EDF0F6", onSurfaceVariant: "#9FACC1", surfaceContainer: "#19212C", surfaceContainerHighest: "#273343", primary: "#6CCBFF", onPrimary: "#00263D", secondaryContainer: "#27384D", error: "#FF8A80" },
      light: { background: "#EAF0FA", onBackground: "#14161C", onSurfaceVariant: "#555F74", surfaceContainer: "#DCE8F7", surfaceContainerHighest: "#C9D9EE", primary: "#0059B3", onPrimary: "#FFFFFF", secondaryContainer: "#C4D9F3", error: "#B3261E" }
    },
    RED: {
      slug: "red", en: "Red",
      c: { ground: "#F7F1E4", groundEnd: "#E9DFCB", body: "#F2472F", bodyEnd: "#D42A18", edge: "#8F1609", screen: "#3A0B07", dpad: "#FFF3E2", buttons: "#FFF3E2" },
      sh: "#8A6A4A", so: 0.026,
      dark: { background: "#141014", onBackground: "#F1EEF2", onSurfaceVariant: "#B0A4AF", surfaceContainer: "#241C22", surfaceContainerHighest: "#362C33", primary: "#FF7A66", onPrimary: "#3D0600", secondaryContainer: "#3F2D34", error: "#FFB74A" },
      light: { background: "#F5F2EF", onBackground: "#14161C", onSurfaceVariant: "#5F616A", surfaceContainer: "#EFEAE4", surfaceContainerHighest: "#E2DCD4", primary: "#C02A18", onPrimary: "#FFFFFF", secondaryContainer: "#E7DDCF", error: "#8A4B00" }
    }
  };

  var INK = { BONE: "#FBF8F1", ORANGE: "#1A0B04", LIME: "#12180A", SUNSET: "#FFE9DC", ICE: "#DFF6FF", RED: "#3A0B07" };
  var BTNINK = { BONE: "#1A0502", ORANGE: "#26201D", LIME: "#12180A", SUNSET: "#FFC9A8", ICE: "#B9F6FF", RED: "#A3190B" };
  var SH = {
    ext: "M46.12,30.47 L61.88,30.47 A6.84,6.84 0 0 1 68.27,34.86 L80.16,65.68 A9.31,9.31 0 0 1 74.63,77.8 A9.31,9.31 0 0 1 62.39,71.07 L61.8,68.42 A2.85,2.85 0 0 0 59.02,66.19 L48.98,66.19 A2.85,2.85 0 0 0 46.2,68.42 L45.61,71.07 A9.31,9.31 0 0 1 33.37,77.8 A9.31,9.31 0 0 1 27.84,65.68 L39.73,34.86 A6.84,6.84 0 0 1 46.12,30.47 Z",
    scr: "M46.4,36.83 L61.6,36.83 A2.47,2.47 0 0 1 64.01,38.79 L65.8,47.15 A2.47,2.47 0 0 1 63.39,50.13 L44.61,50.13 A2.47,2.47 0 0 1 42.2,47.15 L43.99,38.79 A2.47,2.47 0 0 1 46.4,36.83 Z",
    gloss: "M53.47,36.83 L46.4,36.83 A2.47,2.47 0 0 0 43.99,38.79 L42.2,47.15 A2.47,2.47 0 0 0 44.61,50.13 L49.12,50.13 Z",
    dp: "M40.32,55.2 L42.22,55.2 A0.8,0.8 0 0 1 43.02,56 L43.02,58.45 L45.47,58.45 A0.8,0.8 0 0 1 46.27,59.25 L46.27,61.15 A0.8,0.8 0 0 1 45.47,61.95 L43.02,61.95 L43.02,64.4 A0.8,0.8 0 0 1 42.22,65.2 L40.32,65.2 A0.8,0.8 0 0 1 39.52,64.4 L39.52,61.95 L37.07,61.95 A0.8,0.8 0 0 1 36.27,61.15 L36.27,59.25 A0.8,0.8 0 0 1 37.07,58.45 L39.52,58.45 L39.52,56 A0.8,0.8 0 0 1 40.32,55.2 Z",
    bt: [[66.73, 56.78], [70.34, 62.96], [63.12, 62.96]]
  };

  var SOUNDS = [
    ["engage", "Controller engaged"],
    ["boot", "App boot"],
    ["move", "Move focus"],
    ["edge", "Row edge"],
    ["select", "Select"],
    ["back", "Back"],
    ["sheet", "Game sheet"],
    ["on", "Toggle on"],
    ["off", "Toggle off"],
    ["launch", "Launch game"],
    ["done", "Game added"],
    ["error", "Error"]
  ];

  var PARTS = [[0, "Clamp"], [0.42, "Buttons"], [0.84, "Reveal"], [1.78, "Dive in"]];
  var PACK = { wood: "Wood", glass: "Glass", pixel: "Pixel" };
  var KEYS = Object.keys(TH);
  var $ = function (id) { return document.getElementById(id); };
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  function iconSvg(k, u) {
    var p = TH[k], c = p.c, d = c.bodyMid;
    return (
      '<svg viewBox="18 18 72 72" role="img" aria-label="' + p.en + ' icon">' +
      '<defs><linearGradient id="' + u + 'g" gradientUnits="userSpaceOnUse" x1="18" y1="18" x2="90" y2="90">' +
      '<stop stop-color="' + c.ground + '"/><stop offset="1" stop-color="' + c.groundEnd + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'b" gradientUnits="userSpaceOnUse" ' + (d ? 'x1="32" y1="32" x2="76" y2="80"' : 'x1="54" y1="30" x2="54" y2="78"') + '>' +
      '<stop stop-color="' + c.body + '"/>' + (d ? '<stop offset=".5" stop-color="' + d + '"/>' : "") + '<stop offset="1" stop-color="' + c.bodyEnd + '"/></linearGradient></defs>' +
      '<rect x="18" y="18" width="72" height="72" fill="url(#' + u + 'g)"/>' +
      '<g transform="translate(0 3.4)" fill="' + p.sh + '" stroke="' + p.sh + '" fill-opacity="' + (p.so * 2) + '" stroke-opacity="' + (p.so * 2) + '" stroke-linejoin="round">' +
      [0.8, 2.4, 4, 5.6].map(function (w) { return '<path stroke-width="' + w + '" d="' + SH.ext + '"/>'; }).join("") +
      '</g><path fill="' + c.screen + '" d="' + SH.scr + '"/><path fill="#fff" fill-opacity=".12" d="' + SH.gloss + '"/>' +
      '<path transform="translate(0 1.5)" fill="' + c.edge + '" fill-rule="evenodd" d="' + SH.ext + ' ' + SH.scr + '"/>' +
      '<path fill="url(#' + u + 'b)" fill-rule="evenodd" d="' + SH.ext + ' ' + SH.scr + '"/>' +
      '<path fill="' + c.dpad + '" d="' + SH.dp + '"/>' +
      SH.bt.map(function (b) { return '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="2.55" fill="' + c.buttons + '"/>'; }).join("") +
      "</svg>"
    );
  }

  var GAMES = [
    { t: "Hollow Harbor", s: "Windows", c: ["#0E4A5A", "#F2A65A"], a: '<rect width="200" height="300" fill="#0E4A5A"/><circle cx="138" cy="86" r="44" fill="#F7C98B"/><path d="M0 178Q50 150 100 176T200 170V300H0Z" fill="#0A3440"/><path d="M58 176 66 78h22l8 98Z" fill="#F4EDE0"/><path d="M62 128h30l2 22H60ZM66 92h22l1 14H65Z" fill="#D9482B"/><path d="M62 78h30L77 58Z" fill="#7A1F12"/><path d="M88 66 200 38V92L88 74Z" fill="#FFE9B8" opacity=".35"/><path d="M0 214Q40 200 80 214T160 214T240 214V300H0Z" fill="#062730"/>' },
    { t: "Salt Road", s: "Windows", c: ["#C2542B", "#FFD9A0"], a: '<rect width="200" height="300" fill="#F0884A"/><circle cx="100" cy="120" r="56" fill="#FFE2AE"/><path d="M0 170Q60 120 120 168T200 150V300H0Z" fill="#C2542B"/><path d="M0 214Q80 160 200 226V300H0Z" fill="#8C3218"/><path d="M96 300 112 196 116 196 150 300Z" fill="#FFE2AE" opacity=".85"/><path d="M36 188v-44M28 152h16M160 178v-30M154 154h12" stroke="#4A160A" stroke-width="4"/>' },
    { t: "Night Courier", s: "Switch 2", c: ["#1B2450", "#FF4F8B"], a: '<rect width="200" height="300" fill="#141B3F"/><circle cx="100" cy="132" r="58" fill="#FF4F8B"/><path d="M36 140h128M38 152h124M46 164h108" stroke="#141B3F" stroke-width="5"/><path d="M0 96h34v104H0ZM42 126h26v74H42ZM136 116h28v84h-28ZM168 84h32v116h-32Z" fill="#0A0F28"/><path d="M8 108h6v6H8ZM20 122h6v6h-6ZM176 100h6v6h-6ZM188 118h6v6h-6ZM144 130h6v6h-6ZM50 140h6v6h-6Z" fill="#FFD25E"/><path d="M0 200h200v100H0Z" fill="#0A0F28"/><path d="M92 200h16l52 100H40Z" fill="#232C5E"/><path d="M99 208h2l2 12h-6ZM97 230h6l1 14H96Z" fill="#FFD25E"/>' },
    { t: "Paper Moons", s: "Mac", c: ["#5CA8C8", "#FFF3D6"], a: '<rect width="200" height="300" fill="#7CC0D8"/><path d="M52 0v72M112 0v124M158 0v50" stroke="#2F6F8A" stroke-width="2.5"/><path d="M52 70a26 26 0 1 0 22 40A30 30 0 0 1 52 70Z" fill="#FFF3D6"/><path d="M112 122a34 34 0 1 0 28 52 40 40 0 0 1-28-52Z" fill="#FFD36B"/><path d="M158 48a18 18 0 1 0 15 28 22 22 0 0 1-15-28Z" fill="#FF8E72"/><path d="M0 236Q50 206 100 232T200 222V300H0Z" fill="#2F6F8A"/>' },
    { t: "Iron Orchard", s: "Windows", c: ["#24452F", "#E7C25A"], a: '<rect width="200" height="300" fill="#E7C25A"/><path d="M0 206Q90 170 200 204V300H0Z" fill="#24452F"/><path d="M62 214V130M144 210V146M106 226V176" stroke="#3B2417" stroke-width="10"/><g fill="#B8452A"><circle cx="62" cy="108" r="36"/><circle cx="144" cy="130" r="28"/></g><circle cx="106" cy="166" r="20" fill="#6E8C3A"/><g fill="none" stroke="#7A2414" stroke-width="9" stroke-dasharray="11 11.6"><circle cx="62" cy="108" r="40"/><circle cx="144" cy="130" r="32"/></g><circle cx="62" cy="108" r="11" fill="#E7C25A"/><circle cx="144" cy="130" r="9" fill="#E7C25A"/>' },
    { t: "Tide Nine", s: "Switch 2", c: ["#0B5FA5", "#CFF3FF"], a: '<rect width="200" height="300" fill="#CFF3FF"/><path d="M0 120C60 40 150 50 160 108c6 34-34 44-46 22 10 60 86 40 86 20V300H0Z" fill="#1C86D1"/><path d="M0 176C50 110 120 120 128 164c4 26-26 32-36 16 12 46 108 30 108 8V300H0Z" fill="#0B5FA5"/><path d="M0 232C60 190 130 206 200 224V300H0Z" fill="#073C6B"/><circle cx="160" cy="46" r="17" fill="#FF7A4D"/>' },
    { t: "Glass Canyon", s: "Mac", c: ["#7A2E3E", "#FFC7B0"], a: '<rect width="200" height="300" fill="#FFC7B0"/><path d="M0 60 58 104 40 300H0Z" fill="#C2495B"/><path d="M58 104 84 176 70 300H40Z" fill="#E77A7A"/><path d="M200 34 138 92 156 300H200Z" fill="#7A2E3E"/><path d="M138 92 116 168 126 300H156Z" fill="#A83C50"/><path d="M84 176 100 214 116 168 126 300H70Z" fill="#FFF0E6"/>' }
  ];

  function cover(g, showTitle) {
    if (showTitle === undefined) showTitle = true;
    return (
      '<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      g.a +
      (showTitle ? '<text x="100" y="274" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-weight="700" font-size="22" fill="#fff">' + g.t + "</text>" : "") +
      "</svg>"
    );
  }

  /* ---------- Persistent State (localStorage + shareable URL params) ---------- */
  var S = { color: "BONE", mode: "dark", pack: "wood", vol: 80, swap: false };
  try {
    var saved = JSON.parse(localStorage.getItem("allulator_playable") || "{}");
    Object.assign(S, saved);
    var siteAccent = localStorage.getItem("allulator_accent");
    if (siteAccent && TH[siteAccent.toUpperCase()]) S.color = siteAccent.toUpperCase();
    var siteTheme = localStorage.getItem("allulator_theme");
    if (siteTheme === "light" || siteTheme === "dark") S.mode = siteTheme;

    var params = new URLSearchParams(window.location.search);
    var qAccent = params.get("accent");
    if (qAccent && TH[qAccent.toUpperCase()]) S.color = qAccent.toUpperCase();
    var qTheme = params.get("theme");
    if (qTheme === "light" || qTheme === "dark") S.mode = qTheme;
    var qPack = params.get("pack");
    if (qPack && PACK[qPack]) S.pack = qPack;
  } catch (e) {}

  if (!TH[S.color]) S.color = "BONE";
  if (!PACK[S.pack]) S.pack = "wood";
  if (S.mode !== "light") S.mode = "dark";

  function keep(updateUrl) {
    try {
      localStorage.setItem("allulator_playable", JSON.stringify(S));
      localStorage.setItem("allulator_accent", TH[S.color].slug);
      localStorage.setItem("allulator_theme", S.mode);
      if (updateUrl && window.history && window.history.replaceState) {
        var url = new URL(window.location.href);
        url.searchParams.set("accent", TH[S.color].slug);
        url.searchParams.set("theme", S.mode);
        url.searchParams.set("pack", S.pack);
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    } catch (e) {}
  }

  /* ---------- Audio Engine ---------- */
  var ctx, out, scriptPromise;
  var BUF = {}, LOAD = {};
  var C = { on: false, mute: false, was: {}, dir: "", next: 0, id: "", i: -1 };

  function gain() { return Math.pow(S.vol / 100, 1.6) * 1.25; }

  function ensureSoundScript() {
    if (window.SOUND_FILES) return Promise.resolve();
    if (scriptPromise) return scriptPromise;
    scriptPromise = new Promise(function (resolve) {
      var s = document.createElement("script");
      s.src = "assets/js/sounds.js";
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { resolve(); };
      document.head.appendChild(s);
    });
    return scriptPromise;
  }

  function decodeCue(p, n, audioCtx) {
    var d = window.SOUND_FILES && window.SOUND_FILES[p] && window.SOUND_FILES[p][n];
    if (d) {
      var raw = Uint8Array.from(atob(d), function (ch) { return ch.charCodeAt(0); }).buffer;
      return audioCtx.decodeAudioData(raw.slice(0)).catch(function () {
        if (n === "engage") return null;
        return fetch("assets/sounds/" + p + "/" + n + ".wav")
          .then(function (r) { return r.arrayBuffer(); })
          .then(function (arr) { return audioCtx.decodeAudioData(arr); });
      });
    }
    if (n === "engage") return Promise.resolve(null);
    return fetch("assets/sounds/" + p + "/" + n + ".wav")
      .then(function (r) { return r.arrayBuffer(); })
      .then(function (arr) { return audioCtx.decodeAudioData(arr); });
  }

  function loadPack(p) {
    if (LOAD[p]) return LOAD[p];
    LOAD[p] = ensureSoundScript()
      .then(function () {
        var A = ctx || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 48000);
        return Promise.all(
          SOUNDS.map(function (pair) {
            var n = pair[0];
            return decodeCue(p, n, A).then(function (decoded) {
              if (!decoded) return;
              if (!BUF[p]) BUF[p] = {};
              BUF[p][n] = decoded;
            }).catch(function () {});
          })
        );
      })
      .then(function () {
        if (S.pack === p) {
          waves();
          drawEngageWave();
        }
      })
      .catch(function () { delete LOAD[p]; });
    return LOAD[p];
  }

  function wake() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC({ latencyHint: "interactive" });
      out = ctx.createGain();
      out.connect(ctx.destination);
    }
    out.gain.value = gain();
    if (ctx.state !== "running") ctx.resume().catch(function () {});
  }

  function audible() {
    wake();
    if (!ctx) return Promise.resolve(false);
    if (ctx.state === "running") return Promise.resolve(true);
    return Promise.race([ctx.resume().catch(function () {}), wait(150)]).then(function () {
      return ctx && ctx.state === "running";
    });
  }

  function snd(n, o) {
    o = o || {};
    wake();
    if (!ctx) return;
    if (ctx.state !== "running" && navigator.userActivation && !navigator.userActivation.hasBeenActive) {
      var padEl = $("pl-pad");
      if (padEl) padEl.textContent = "Click console once to enable audio";
      C.mute = true;
      return;
    }
    if (C.mute) {
      C.mute = false;
      if (C.on) named();
      else if ($("pl-pad")) $("pl-pad").textContent = "Connect a controller or preview it";
    }
    var b = BUF[S.pack] && BUF[S.pack][n];
    if (!b) {
      loadPack(S.pack).then(function () {
        if (BUF[S.pack] && BUF[S.pack][n] && !o.again) snd(n, Object.assign({}, o, { again: 1 }));
      });
      return;
    }
    var src = ctx.createBufferSource();
    src.buffer = b;
    src.playbackRate.value = o.rate || 1;
    if (ctx.createStereoPanner) {
      var panner = ctx.createStereoPanner();
      panner.pan.value = o.pan || 0;
      src.connect(panner).connect(out);
    } else {
      src.connect(out);
    }
    src.start();

    var tile = document.querySelector('[data-s="' + n + '"]');
    if (tile) {
      tile.classList.add("hit");
      clearTimeout(tile._off);
      tile._off = setTimeout(function () { tile.classList.remove("hit"); }, Math.min(b.duration * 600, 900));
    }
  }

  function waves() {
    SOUNDS.forEach(function (pair) {
      var n = pair[0];
      var b = BUF[S.pack] && BUF[S.pack][n];
      var el = document.querySelector('[data-s="' + n + '"] svg');
      if (!b || !el) return;
      var d = b.getChannelData(0);
      var N = Math.max(7, Math.round(44 * Math.min(1, Math.sqrt(b.duration / 3))));
      var W = Math.max(1, Math.floor((d.length * 0.8) / N));
      var mx = 0;
      var vals = [];
      for (var i = 0; i < N; i++) {
        var m = 0;
        for (var j = i * W; j < (i + 1) * W && j < d.length; j += 3) {
          var v = Math.abs(d[j]);
          if (v > m) m = v;
        }
        if (m > mx) mx = m;
        vals.push(m);
      }
      el.innerHTML = vals
        .map(function (m, i) {
          var h = Math.max(1.5, Math.sqrt(m / (mx || 1)) * 24);
          return '<rect x="' + (i * 3) + '" y="' + (13 - h / 2) + '" width="1.8" height="' + h + '" rx=".9" fill="currentColor"/>';
        })
        .join("");
    });
  }

  /* ---------- "Controller engaged" Animation & Timeline Engine ---------- */
  var ENG = window.ENGAGE;
  var engStage = ENG ? ENG.make($("pl-scr")) : null;
  var con = $("pl-con");
  var gripL = $("pl-grip-l");
  var gripR = $("pl-grip-r");
  var engNow = ENG ? ENG.T.END : 2.62;
  var engRunning = false;
  var engTurn = 0;
  var engFrame = 0;
  var engHeard = null;
  var engSpeed = 1;
  var engFar = 44;
  var engPart = -1;

  function setLaneSvg(id, box, body) {
    var el = $(id);
    if (!el) return;
    var svg = '<svg viewBox="' + box + '" preserveAspectRatio="none" aria-hidden="true">' + body + "</svg>";
    el.innerHTML = svg + svg;
  }

  function drawEngageWave() {
    if (!ENG) return;
    var b = BUF[S.pack] && BUF[S.pack].engage;
    if (!b) return;
    var d = b.getChannelData(0), N = 131, W = Math.floor((ENG.T.END / N) * b.sampleRate);
    var v = [], topVal = 0;
    for (var i = 0; i < N; i++) {
      var m = 0;
      for (var j = i * W; j < (i + 1) * W && j < d.length; j += 2) {
        var val = Math.abs(d[j]);
        if (val > m) m = val;
      }
      if (m > topVal) topVal = m;
      v.push(m);
    }
    setLaneSvg(
      "pl-eng-wave",
      "0 0 262 46",
      v.map(function (m, i) {
        var h = Math.max(1.5, Math.sqrt(m / (topVal || 1)) * 44);
        return '<rect x="' + (i * 2 + 0.3) + '" y="' + (23 - h / 2).toFixed(1) + '" width="1.3" height="' + h.toFixed(1) + '"/>';
      }).join("")
    );
  }

  function drawEngageRumble() {
    if (!ENG) return;
    setLaneSvg(
      "pl-eng-shakes",
      "0 0 262 20",
      ENG.RUMBLE.map(function (r) {
        return '<rect x="' + (r[0] * 100) + '" y="' + (20 - 20 * r[2]) + '" width="' + (r[1] / 10) + '" height="' + (20 * r[2]) + '"/>';
      }).join("") + '<rect y="19" width="262" height="1" opacity=".45"/>'
    );
  }

  function rumble(ms, power) {
    var all = pads();
    var g = all && all.find(function (p) { return p.index === C.i; });
    try {
      if (C.on && g && g.vibrationActuator) {
        var res = g.vibrationActuator.playEffect("dual-rumble", { duration: ms, strongMagnitude: power, weakMagnitude: power * 0.6 });
        if (res && res.catch) res.catch(function () {});
      } else if (window.matchMedia("(pointer: coarse)").matches && navigator.vibrate) {
        navigator.vibrate(ms);
      }
    } catch (e) {}
  }

  function showEngage(t) {
    if (!ENG || !engStage) return;
    var T = ENG.T;
    engNow = t;
    engStage.draw(t);
    if (t <= 0 || t >= T.END) engStage.hide();

    var g = ENG.apart(t, engFar, 7);
    if (gripL) gripL.style.transform = t >= T.END ? "" : "translateX(" + (-g) + "px)";
    if (gripR) gripR.style.transform = t >= T.END ? "" : "translateX(" + g + "px)";
    con.style.transform = t <= 0 || t >= T.END ? "" : "translateY(" + (ENG.shake(t) * 0.4).toFixed(2) + "px)";

    if (engRunning || (t > 0 && t < T.END)) {
      var onBeat = function (b) { return t >= b && t < b + 0.09; };
      ["up", "down", "left", "right"].forEach(function (k) { lit(k, onBeat(T.PAD)); });
      ["b", "y", "a"].forEach(function (k, i) { lit(k, onBeat(T.B[i])); });
    } else if (t >= T.END) {
      ["up", "down", "left", "right", "b", "y", "a"].forEach(function (k) { lit(k, false); });
    }

    var pct = Math.max(0, Math.min(1, t / T.END));
    var timeEl = $("pl-eng-time");
    if (timeEl) {
      timeEl.style.setProperty("--p", (pct * 100).toFixed(2) + "%");
      timeEl.style.setProperty("--p-num", pct.toFixed(4));
    }
    var rangeEl = $("pl-eng-at");
    if (rangeEl) {
      rangeEl.value = Math.round(t * 1000);
      rangeEl.setAttribute("aria-valuetext", t.toFixed(2) + " seconds");
    }

    var partIdx = -1;
    if (t > 0 && t < T.END) {
      for (var i = PARTS.length - 1; i >= 0; i--) {
        if (t >= PARTS[i][0]) { partIdx = i; break; }
      }
    }
    if (partIdx !== engPart) {
      engPart = partIdx;
      var partsEl = $("pl-eng-parts");
      if (partsEl) {
        Array.from(partsEl.children).forEach(function (btn, idx) {
          btn.classList.toggle("on", idx === partIdx);
        });
      }
    }
  }

  function hushEngage() {
    var h = engHeard;
    engHeard = null;
    if (!h) return;
    try {
      h.g.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
      h.s.stop(ctx.currentTime + 0.2);
    } catch (e) {}
  }

  function haltEngage() {
    engTurn++;
    engRunning = false;
    cancelAnimationFrame(engFrame);
    hushEngage();
    con.classList.remove("is-opening");
  }

  function finishEngage() {
    if (!ENG) return;
    haltEngage();
    showEngage(ENG.T.END);
  }

  function playEngage(from) {
    if (!ENG || !engStage) return;
    from = from || 0;
    var soundPromise = audible();
    haltEngage();
    var mine = engTurn;
    var still = calm.matches;

    Promise.resolve()
      .then(function () {
        var r = $("pl-scr").getBoundingClientRect();
        if (Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0) < r.height * 0.75) {
          con.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" });
          return wait(still ? 0 : 320);
        }
      })
      .then(function () {
        if (mine !== engTurn) return;
        if (from < ENG.T.HIT && engNow >= ENG.T.HIT && !still) {
          con.classList.add("is-opening");
          showEngage(0);
          return wait(220).then(function () {
            if (mine !== engTurn) return;
            con.classList.remove("is-opening");
          });
        }
      })
      .then(function () {
        if (mine !== engTurn) return;
        engRunning = true;
        showEngage(still ? ENG.T.HOLD : from);
        return soundPromise.then(function (ok) {
          if (!ok || mine !== engTurn) return 0;
          return Promise.race([loadPack(S.pack), wait(1500)]).then(function () {
            if (mine !== engTurn) return 0;
            var b = BUF[S.pack] && BUF[S.pack].engage;
            if (!b) return 0;
            var s = ctx.createBufferSource();
            var g = ctx.createGain();
            var startAt = ctx.currentTime + 0.03;
            s.buffer = b;
            s.playbackRate.value = engSpeed;
            if (from) {
              g.gain.setValueAtTime(0, startAt);
              g.gain.linearRampToValueAtTime(1, startAt + 0.012);
            }
            s.connect(g).connect(out);
            s.start(startAt, still ? ENG.T.LAND : from);
            engHeard = { s: s, g: g };
            return 30 + 1000 * (ctx.outputLatency || ctx.baseLatency || 0);
          });
        });
      })
      .then(function (late) {
        if (mine !== engTurn || late === undefined) return;
        var begin = performance.now() + late;
        var rate = engSpeed;
        var was = from - 0.001;
        function tick() {
          if (mine !== engTurn) return;
          var elapsed = Math.max(0, performance.now() - begin) / 1000;
          if (still ? elapsed >= 0.9 : from + elapsed * rate >= ENG.T.END) {
            engRunning = false;
            showEngage(ENG.T.END);
            return;
          }
          if (!still) {
            var t = from + elapsed * rate;
            ENG.RUMBLE.forEach(function (r) {
              if (r[0] > was && r[0] <= t) rumble(r[1] / rate, r[2]);
            });
            was = t;
            showEngage(t);
          }
          engFrame = requestAnimationFrame(tick);
        }
        tick();
      });
  }

  function fitEngage() {
    if (!ENG || !engStage) return;
    engFar = parseFloat(getComputedStyle(con).getPropertyValue("--far")) || 44;
    engStage.size();
    if (!engRunning) showEngage(engNow);
  }

  /* ---------- Paint Console + Engage + Entire Landing Page ---------- */
  function paint(updateUrl) {
    var p = TH[S.color], c = p.c, s = p[S.mode];
    var cVars = {
      ground: c.ground, groundEnd: c.groundEnd, body: c.body, bodyMid: c.bodyMid || c.body, bodyEnd: c.bodyEnd,
      edge: c.edge, dpad: c.dpad, btn: c.buttons, btnInk: BTNINK[S.color], ink: INK[S.color],
      bg: s.background, on: s.onBackground, soft: s.onSurfaceVariant, card: s.surfaceContainer,
      high: s.surfaceContainerHighest, pri: s.primary, onPri: s.onPrimary, sec: s.secondaryContainer, err: s.error
    };
    Object.keys(cVars).forEach(function (k) { stage.style.setProperty("--c-" + k, cVars[k]); });

    // Unprefixed variables scoped to #playable-stage for engage.js
    stage.style.setProperty("--ground", c.ground);
    stage.style.setProperty("--groundEnd", c.groundEnd);
    stage.style.setProperty("--body", c.body);
    stage.style.setProperty("--bodyMid", c.bodyMid || c.body);
    stage.style.setProperty("--bodyEnd", c.bodyEnd);
    stage.style.setProperty("--edge", c.edge);
    stage.style.setProperty("--lcd", c.screen);
    stage.style.setProperty("--dpad", c.dpad);
    stage.style.setProperty("--btn", c.buttons);
    if (engStage) engStage.paint(S.color);

    document.documentElement.setAttribute("data-accent", p.slug);
    document.documentElement.setAttribute("data-theme", S.mode);
    document.querySelectorAll("[data-brand-icon]").forEach(function (img) {
      var prefix = img.getAttribute("data-prefix") || "";
      img.setAttribute("src", prefix + "assets/img/icon-" + p.slug + ".svg");
    });

    var toggle = document.querySelector("[data-theme-toggle]");
    if (toggle) {
      var sun = toggle.querySelector("[data-icon-sun]");
      var moon = toggle.querySelector("[data-icon-moon]");
      if (sun && moon) {
        sun.style.display = S.mode === "dark" ? "block" : "none";
        moon.style.display = S.mode === "dark" ? "none" : "block";
      }
    }

    document.querySelectorAll("#pl-icons button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.c === S.color ? "true" : "false");
    });
    document.querySelectorAll("#pl-modes button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.m === S.mode ? "true" : "false");
    });
    document.querySelectorAll("#pl-packs button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.p === S.pack ? "true" : "false");
    });
    document.querySelectorAll("#pl-eng-speeds button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(engSpeed) === b.dataset.v ? "true" : "false");
    });

    $("pl-boot").innerHTML = iconSvg(S.color, "bt");
    keep(updateUrl);
  }

  /* ---------- Interactive App State Machine ---------- */
  var at = 2, zone = "row", top = "home", fi = 0, busy = false, tm;
  var O = { numbers: false, refresh: true };
  var LINES = [["play", "Play"], ["gs", "Game settings"], ["art", "Choose a cover"], ["del", "Remove from library"]];
  var ROWS = [
    ["color"],
    ["mode"],
    ["pack"],
    ["numbers", "Numbers over the game", "Frames per second and more"],
    ["refresh", "Highest refresh rate", "Runs the screen at its fastest during a game"]
  ];

  function home() {
    Array.from($("pl-row").children).forEach(function (e, i) {
      var d = i - at, a = Math.abs(d);
      e.style.transform = "translateX(" + (d * 100 + Math.sign(d) * 2) + "%) scale(" + (d ? 0.78 : 1) + ")";
      e.style.opacity = a > 3 ? 0 : d ? 0.62 : 1;
      e.style.zIndex = 9 - a;
      e.classList.toggle("on", !d);
    });
    Array.from($("pl-bans").children).forEach(function (e, i) { e.classList.toggle("on", i === at); });
    $("pl-row").classList.toggle("off", zone !== "row");
    $("pl-ttl").innerHTML = "<b>" + GAMES[at].t + "</b><span>" + GAMES[at].s + "</span>";
    Array.from($("pl-fab").children).forEach(function (b) {
      b.classList.toggle("on", top === "home" && b.dataset.go === zone);
    });
  }

  function sheet() {
    var g = GAMES[at];
    $("pl-sheet").innerHTML =
      '<div class="hd">' + cover(g, false) + "<div><b>" + g.t + "</b><span>" + g.s + " game</span></div></div>" +
      LINES.map(function (pair, i) {
        return '<button class="ln ' + pair[0] + (i === fi ? " on" : "") + '" data-i="' + i + '" tabindex="-1">' + pair[1] + "</button>";
      }).join("");
    var q = $("pl-sheet"), y = q.children[fi + 1];
    if (y) {
      var lo = y.offsetTop + y.offsetHeight + 18 - q.clientHeight;
      if (q.scrollTop < lo) q.scrollTop = lo;
      else if (fi === 0) q.scrollTop = 0;
      else if (q.scrollTop > y.offsetTop - 12) q.scrollTop = y.offsetTop - 12;
    }
  }

  function page() {
    var v = {
      color: function () {
        return '<span><b>Icon and colour</b><small class="p">' + TH[S.color].en + '</small></span><span class="six">' +
          KEYS.map(function (k) { return '<span data-c="' + k + '" class="' + (k === S.color ? "on" : "") + '">' + iconSvg(k, "s" + k) + "</span>"; }).join("") +
          "</span>";
      },
      mode: function () { return '<span><b>Theme</b><small class="p">' + (S.mode === "dark" ? "Dark" : "Light") + "</small></span>"; },
      pack: function () { return '<span><b>Sounds</b><small class="p">' + PACK[S.pack] + "</small></span>"; }
    };
    var rowHtml = function (r, i) {
      return '<button class="opt ' + (r[0] === "color" ? "col " : "") + (i === fi ? "on" : "") + '" data-i="' + i + '" tabindex="-1">' +
        (v[r[0]] ? v[r[0]]() : "<span><b>" + r[1] + "</b><small>" + r[2] + '</small></span><span class="sw ' + (O[r[0]] ? "on" : "") + '"></span>') +
        "</button>";
    };
    $("pl-set").innerHTML =
      '<header><button data-i="back" tabindex="-1" aria-label="Back"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button><b>Settings</b></header>' +
      '<h3>Look and sound</h3><div class="crd">' + ROWS.slice(0, 3).map(rowHtml).join("") + "</div>" +
      '<h3>Every game</h3><div class="crd">' + ROWS.slice(3).map(function (r, i) { return rowHtml(r, i + 3); }).join("") + "</div>";
    var b = $("pl-set").querySelector(".opt.on");
    if (b) {
      var sc = $("pl-set"), y = b.getBoundingClientRect(), z = sc.getBoundingClientRect();
      if (y.bottom > z.bottom - 14) sc.scrollTop += y.bottom - z.bottom + 22;
      else if (y.top < z.top + 70) sc.scrollTop -= z.top + 70 - y.top;
    }
  }

  function say(t) {
    $("pl-msg").textContent = t;
    $("pl-msg").classList.add("on");
    clearTimeout(tm);
    tm = setTimeout(function () { $("pl-msg").classList.remove("on"); }, 2600);
  }

  function show(t) {
    top = t;
    $("pl-set").classList.toggle("on", t === "set");
    $("pl-sheet").classList.toggle("on", t === "sheet");
    $("pl-shade").classList.toggle("on", t === "sheet");
    $("pl-run").classList.toggle("on", t === "run");
    home();
  }

  function step(d) {
    if (at + d < 0 || at + d >= GAMES.length) return snd("edge", { pan: d * 0.35 });
    at += d;
    snd("move", { pan: d * 0.22, rate: 1 + (at - 3) * 0.012 });
    home();
  }

  function play() {
    var g = GAMES[at];
    snd("launch");
    $("pl-run").innerHTML = cover(g, false) + "<p>" + g.t + " is running. Press B or click to go back.</p>";
    show("run");
  }

  function boot() {
    if (busy) return;
    if (engRunning || (ENG && engNow < ENG.T.END)) finishEngage();
    busy = true;
    show("home");
    zone = "row";
    $("pl-boot").classList.add("on");
    snd("boot");
    setTimeout(function () {
      $("pl-boot").classList.remove("on");
      busy = false;
      home();
    }, calm.matches ? 900 : 2100);
  }

  function look(k, v) {
    var old = S[k];
    S[k] = v;
    paint(true);
    if (k === "pack") { loadPack(v); waves(); drawEngageWave(); }
    if (top === "set") page();
    if (!engRunning && ENG && engNow > 0 && engNow < ENG.T.END) showEngage(engNow);
    return old !== v;
  }

  function turn(r, d) {
    var k = ROWS[r][0];
    if (k === "color") {
      var idx = KEYS.indexOf(S.color) + d;
      if (idx < 0 || idx >= KEYS.length) return snd("edge", { pan: d * 0.35 });
      look("color", KEYS[idx]);
      snd("move", { pan: d * 0.2 });
    } else if (k === "mode") {
      look("mode", S.mode === "dark" ? "light" : "dark");
      snd(S.mode === "light" ? "on" : "off");
    } else if (k === "pack") {
      var p = Object.keys(PACK);
      look("pack", p[(p.indexOf(S.pack) + d + 3) % 3]);
      snd("select");
    } else {
      O[k] = !O[k];
      snd(O[k] ? "on" : "off");
      page();
    }
  }

  function key(k) {
    if (engRunning) return finishEngage();
    if (ENG && engNow < ENG.T.END) showEngage(ENG.T.END);
    if (busy) return;
    if (k === "b") {
      if (top === "home") {
        if (zone !== "row") { zone = "row"; snd("back"); home(); } else snd("edge");
      } else { snd("back"); show("home"); }
      return;
    }
    if (top === "run") return;
    if (top === "home") {
      if (k === "left" || k === "right") {
        var d = k === "left" ? -1 : 1;
        if (zone === "row") step(d);
        else {
          var z = d < 0 ? "gear" : "plus";
          if (z === zone) snd("edge", { pan: d * 0.35 });
          else { zone = z; snd("move", { pan: d * 0.2 }); home(); }
        }
      } else if (k === "down") {
        if (zone === "row") { zone = "gear"; snd("move", { rate: 0.97 }); home(); } else snd("edge");
      } else if (k === "up") {
        if (zone !== "row") { zone = "row"; snd("move", { rate: 1.03 }); home(); } else snd("edge");
      } else if (k === "y") {
        if (zone === "row") { fi = 0; sheet(); snd("sheet"); show("sheet"); }
      } else if (k === "a") {
        if (zone === "row") play();
        else if (zone === "gear") { fi = 0; snd("select"); show("set"); page(); }
        else { snd("done"); say("Salt Road was added to your library."); }
      }
    } else if (top === "sheet") {
      if (k === "up" || k === "down") {
        var n = fi + (k === "up" ? -1 : 1);
        if (n < 0 || n >= LINES.length) return snd("edge");
        fi = n; snd("move", { rate: 1 - (fi - 1) * 0.012 }); sheet();
      } else if (k === "y") {
        snd("back"); show("home");
      } else if (k === "a") {
        var l = LINES[fi][0];
        if (l === "play") play();
        else if (l === "gs") { fi = 0; snd("select"); show("set"); page(); }
        else if (l === "art") { snd("error"); show("home"); say("That picture could not be read."); }
        else { snd("error"); show("home"); say("Demo game stays in library."); }
      }
    } else if (top === "set") {
      if (k === "up" || k === "down") {
        var nr = fi + (k === "up" ? -1 : 1);
        if (nr < 0 || nr >= ROWS.length) return snd("edge");
        fi = nr; snd("move", { rate: 1 - (fi - 2) * 0.012 }); page();
      } else if (k === "left" || k === "right") {
        if (fi < 3) turn(fi, k === "left" ? -1 : 1);
      } else if (k === "a") {
        if (ROWS[fi][0] === "color") { look("color", KEYS[(KEYS.indexOf(S.color) + 1) % 6]); snd("select"); }
        else turn(fi, 1);
      }
    }
  }

  /* ---------- Build DOM ---------- */
  $("pl-row").innerHTML = GAMES.map(function (g, i) { return '<div class="cov" data-i="' + i + '">' + cover(g) + "</div>"; }).join("");
  $("pl-bans").innerHTML = GAMES.map(function (g) { return '<div class="ban" style="background:linear-gradient(120deg,' + g.c[0] + "," + g.c[1] + ')"></div>'; }).join("");

  if ($("pl-icons")) {
    $("pl-icons").innerHTML = KEYS.map(function (k) {
      return '<button type="button" data-c="' + k + '">' + iconSvg(k, "p" + k) + "<span>" + TH[k].en + "</span></button>";
    }).join("");
  }
  if ($("pl-snd")) {
    $("pl-snd").innerHTML = SOUNDS.map(function (pair) {
      return '<button type="button" data-s="' + pair[0] + '"><span>' + pair[1] + '</span><svg viewBox="0 0 131 26" preserveAspectRatio="none" aria-hidden="true"></svg></button>';
    }).join("");
  }
  if ($("pl-eng-parts") && ENG) {
    $("pl-eng-parts").innerHTML = PARTS.map(function (pair, i) {
      var next = PARTS[i + 1] ? PARTS[i + 1][0] : ENG.T.END;
      var w = Math.round((next - pair[0]) * 100);
      return '<button type="button" data-i="' + i + '" style="--w:' + w + '">' + pair[1] + "</button>";
    }).join("");
  }
  if ($("pl-vol")) $("pl-vol").value = S.vol;

  drawEngageRumble();
  paint(false);
  home();
  fitEngage();
  if (window.ResizeObserver) new ResizeObserver(fitEngage).observe($("pl-scr"));

  var warm = function () {
    loadPack(S.pack).then(function () {
      Object.keys(PACK).forEach(function (p) { if (p !== S.pack) loadPack(p); });
    });
  };
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(warm, { timeout: 1800 });
  } else {
    setTimeout(warm, 1200);
  }

  /* ---------- Keyboard & Physical Controls ---------- */
  var MAP = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Enter: "a", " ": "a", Escape: "b", Backspace: "b", y: "y", Y: "y", a: "a", b: "b" };

  document.addEventListener("keydown", function (e) {
    var k = MAP[e.key];
    if (!k || e.ctrlKey || e.metaKey || e.altKey) return;
    var focused = document.activeElement === con || con.contains(document.activeElement);
    if (!focused) {
      if ((k === "left" || k === "right") && document.activeElement === document.body) {
        var r = con.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
      } else if (engRunning && (k === "a" || k === "b")) {
        // Allow skipping running engage animation
      } else {
        return;
      }
    }
    e.preventDefault();
    if (e.repeat && (engRunning || k === "a" || k === "b" || k === "y")) return;
    lit(k, true);
    key(k);
  });

  document.addEventListener("keyup", function (e) {
    var k = MAP[e.key];
    if (k) lit(k, false);
  });

  con.querySelectorAll("[data-k]").forEach(function (b) {
    var t, rep;
    var up = function () { clearTimeout(t); clearInterval(rep); b.classList.remove("down"); };
    b.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      con.focus({ preventScroll: true });
      b.classList.add("down");
      key(b.dataset.k);
      if (b.closest(".pad") && !engRunning) {
        t = setTimeout(function () { rep = setInterval(function () { key(b.dataset.k); }, 150); }, 380);
      }
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { b.addEventListener(ev, up); });
    b.addEventListener("click", function (e) { if (e.detail === 0) key(b.dataset.k); });
  });

  /* ---------- Gamepad Support (auto-plays "Controller engaged" on connect!) ---------- */
  var PS = /054c|dualsense|dualshock|playstation/i;
  var NIN = /057e|nintendo|pro controller|joy-?con/i;
  function pads() {
    try { return Array.from(navigator.getGamepads()).filter(Boolean); } catch (e) { return null; }
  }
  function cleanName(id) {
    return id.replace(/\s*\(.*$/, "").replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i, "").trim() || "Controller";
  }
  function named() {
    var el = $("pl-pad");
    if (el) el.textContent = "Connected: " + cleanName(C.id);
  }
  function hello(g) {
    var isNew = C.id !== g.id || C.i !== g.index;
    C.id = g.id; C.i = g.index;
    var name = cleanName(g.id);
    named();
    if (engStage) engStage.name(name);
    if ($("pl-dot")) $("pl-dot").className = "playable-pad-dot on";
    if ($("pl-swap")) {
      $("pl-swap").hidden = false;
      $("pl-swap").setAttribute("aria-pressed", S.swap ? "true" : "false");
    }
    if ($("pl-how")) {
      $("pl-how").textContent = PS.test(g.id)
        ? "Cross to select, Circle to go back, Triangle for options, L1 and R1 for colour, Square for sounds."
        : "A to select, B to go back, Y for options, LB and RB for colour, X for sounds.";
    }
    if (isNew) playEngage(0);
  }
  function held(g) {
    var b = function (i) { var q = g.buttons[i]; return !!q && (q.pressed || q.value > 0.5); };
    var n = NIN.test(g.id) !== S.swap;
    var x = (b(15) ? 1 : 0) - (b(14) ? 1 : 0);
    var y = (b(13) ? 1 : 0) - (b(12) ? 1 : 0);
    if (!x && !y && g.mapping !== "standard" && g.axes.length > 9 && Math.abs(g.axes[9]) <= 1.01) {
      var h = Math.round((g.axes[9] + 1) * 3.5);
      x = [0, 1, 1, 1, 0, -1, -1, -1][h];
      y = [-1, -1, 0, 1, 1, 1, 0, -1][h];
    }
    if (!x && !y) {
      var px = g.axes[0] || 0, py = g.axes[1] || 0;
      if (Math.max(Math.abs(px), Math.abs(py)) >= (C.dir ? 0.35 : 0.55)) {
        if (Math.abs(px) > Math.abs(py)) x = Math.sign(px); else y = Math.sign(py);
      }
    }
    return {
      a: b(n ? 1 : 0), b: b(n ? 0 : 1), x: b(n ? 3 : 2), y: b(n ? 2 : 3),
      l: b(4), r: b(5), start: b(9),
      dir: x < 0 ? "left" : x > 0 ? "right" : y < 0 ? "up" : y > 0 ? "down" : ""
    };
  }
  function lit(k, on) {
    var el = con.querySelector('[data-k="' + k + '"]');
    if (el) el.classList.toggle("down", on);
  }
  function cycle(k, all, d) {
    look(k, all[(all.indexOf(S[k]) + d + all.length) % all.length]);
    snd("select");
  }
  function inView() {
    var r = con.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) {
      con.scrollIntoView({ block: r.height > window.innerHeight ? "start" : "center", behavior: "smooth" });
    }
  }
  function tickPad(t) {
    var all = pads() || [];
    var g = all.find(function (p) { return p.index === C.i; });
    var busyOne = all.find(function (p) { return p !== g && p.buttons.some(function (b) { return b.pressed; }); });
    if (busyOne || !g) g = busyOne || all[0];
    if (!g) {
      C.on = false; C.was = {}; C.id = ""; C.i = -1;
      if (C.dir) lit(C.dir, false);
      C.dir = "";
      if (engStage) engStage.name("Xbox Wireless Controller");
      if ($("pl-dot")) $("pl-dot").className = "playable-pad-dot";
      if ($("pl-pad")) $("pl-pad").textContent = "Controller disconnected";
      return;
    }
    if (g.id !== C.id || g.index !== C.i) hello(g);
    var h = held(g), w = C.was;
    var hit = function (k) { return h[k] && !w[k]; };
    if (["a", "b", "x", "y", "l", "r", "start"].some(hit) || (h.dir && !C.dir)) inView();
    ["a", "b", "y"].forEach(function (k) {
      if (!engRunning && h[k] !== !!w[k]) lit(k, h[k]);
      if (hit(k)) key(k);
    });
    if (!busy && !engRunning) {
      if (hit("l")) cycle("color", KEYS, -1);
      if (hit("r")) cycle("color", KEYS, 1);
      if (hit("x")) cycle("pack", Object.keys(PACK), 1);
      if (hit("start")) boot();
    }
    if (h.dir !== C.dir) {
      if (C.dir && !engRunning) lit(C.dir, false);
      C.dir = h.dir;
      if (h.dir) { if (!engRunning) lit(h.dir, true); key(h.dir); C.next = t + 380; }
    } else if (h.dir && t >= C.next && !engRunning) {
      key(h.dir); C.next = t + 120;
    }
    C.was = h;
    requestAnimationFrame(tickPad);
  }
  function findPad() {
    if (C.on) return;
    var p = pads();
    if (!p) return;
    if (p.length) { C.on = true; requestAnimationFrame(tickPad); }
  }
  window.addEventListener("gamepadconnected", findPad);
  setInterval(findPad, 1000);
  findPad();

  if ($("pl-swap")) {
    $("pl-swap").addEventListener("click", function () {
      S.swap = !S.swap;
      $("pl-swap").setAttribute("aria-pressed", S.swap ? "true" : "false");
      keep(false);
    });
  }

  /* ---------- Pointer, Swipe, Engage Controls & Soundboard ---------- */
  var px = null, moved = false;
  $("pl-row").addEventListener("pointerdown", function (e) { px = e.clientX; moved = false; con.focus({ preventScroll: true }); });
  $("pl-row").addEventListener("pointermove", function (e) {
    if (px === null) return;
    var d = e.clientX - px;
    if (Math.abs(d) > 46) { moved = true; px = e.clientX; zone = "row"; step(d < 0 ? 1 : -1); }
  });
  window.addEventListener("pointerup", function () { px = null; });
  $("pl-row").addEventListener("click", function (e) {
    var cov = e.target.closest(".cov");
    if (!cov || moved) return;
    var i = +cov.dataset.i;
    zone = "row";
    if (i === at) play();
    else { var d = Math.sign(i - at); at = i; snd("move", { pan: d * 0.22 }); home(); }
  });
  $("pl-row").addEventListener("contextmenu", function (e) {
    if (e.target.closest(".cov.on")) { e.preventDefault(); key("y"); }
  });

  $("pl-fab").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { zone = b.dataset.go; key("a"); }
  });
  $("pl-shade").addEventListener("click", function () { key("b"); });
  $("pl-sheet").addEventListener("click", function (e) {
    var b = e.target.closest("[data-i]");
    if (b) { fi = +b.dataset.i; key("a"); }
  });
  $("pl-set").addEventListener("click", function (e) {
    var b = e.target.closest("[data-i]");
    if (!b) return;
    if (b.dataset.i === "back") return key("b");
    fi = +b.dataset.i;
    var cEl = e.target.closest("[data-c]");
    if (cEl) { look("color", cEl.dataset.c); snd("select"); }
    else key("a");
  });
  $("pl-run").addEventListener("click", function () { key("b"); });
  $("pl-pow").addEventListener("click", boot);

  // Engage triggers & timeline scrubber
  document.querySelectorAll("[data-engage-play]").forEach(function (btn) {
    btn.addEventListener("click", function () { playEngage(0); });
  });
  if ($("pl-eng")) {
    $("pl-eng").addEventListener("click", function () { if (engRunning) finishEngage(); });
  }
  if ($("pl-eng-at")) {
    $("pl-eng-at").addEventListener("input", function (e) {
      var t = +e.target.value / 1000;
      haltEngage();
      showEngage(t);
    });
  }
  if ($("pl-eng-parts")) {
    $("pl-eng-parts").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) playEngage(PARTS[+b.dataset.i][0]);
    });
  }
  if ($("pl-eng-speeds")) {
    $("pl-eng-speeds").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      engSpeed = +b.dataset.v;
      paint(false);
      if (engRunning) playEngage(0);
    });
  }

  if ($("pl-icons")) {
    $("pl-icons").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) { look("color", b.dataset.c); snd("select"); }
    });
  }
  if ($("pl-modes")) {
    $("pl-modes").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) { look("mode", b.dataset.m); snd(b.dataset.m === "light" ? "on" : "off"); }
    });
  }
  if ($("pl-packs")) {
    $("pl-packs").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) { look("pack", b.dataset.p); snd("select"); }
    });
  }
  if ($("pl-snd")) {
    $("pl-snd").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) snd(b.dataset.s);
    });
  }
  if ($("pl-vol")) {
    $("pl-vol").addEventListener("input", function (e) {
      S.vol = +e.target.value;
      if (out) out.gain.value = gain();
      keep(false);
    });
    $("pl-vol").addEventListener("change", function () { snd("move"); });
  }

  window.addEventListener("allulator:themechange", function (e) {
    if (e.detail && (e.detail.theme === "dark" || e.detail.theme === "light") && S.mode !== e.detail.theme) {
      look("mode", e.detail.theme);
    }
  });
})();
