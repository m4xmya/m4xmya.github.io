import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE, ACCENTS, PLATFORMS, FAQ_ITEMS } from "./data.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function glyphSvg(platform, className = "platform-glyph") {
  const solid = platform.solid
    ? `<path d="${platform.solid}" fill="currentColor" />`
    : "";
  const lines = platform.lines
    ? `<path d="${platform.lines}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />`
    : "";
  return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true" style="--plat-color:${platform.color}">${solid}${lines}</svg>`;
}

function renderBuiltOn(list) {
  if (!list || !list.length) return "Native Android launcher";
  return list
    .map(
      (item) =>
        `<a href="${item.url}" target="_blank" rel="noopener noreferrer">${esc(item.name)}</a>`
    )
    .join(", ");
}

function breadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE.baseUrl}${item.path}`,
    })),
  };
}

function renderLayout({
  route,
  title,
  description,
  keywords,
  schemas = [],
  body,
  noindex = false,
  prefix = "",
  extraHead = "",
  extraScripts = "",
}) {
  const canonical = `${SITE.baseUrl}${route}`;
  const navItems = [
    { href: "/systems/", label: "Systems" },
    { href: "/windows-on-android/", label: "Windows" },
    { href: "/mac-and-switch-2-on-android/", label: "Mac & Switch 2" },
    { href: "/retro-consoles/", label: "Retro" },
    { href: "/requirements/", label: "Requirements" },
    { href: "/faq/", label: "FAQ" },
  ];

  const schemaTags = schemas
    .map(
      (obj) =>
        `  <script type="application/ld+json">\n${JSON.stringify(obj, null, 2)
          .split("\n")
          .map((l) => "  " + l)
          .join("\n")}\n  </script>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en" data-accent="bone" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  ${keywords ? `<meta name="keywords" content="${esc(keywords)}">` : ""}
  <meta name="robots" content="${noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1"}">
  <meta name="theme-color" content="#111216">
  <link rel="canonical" href="${canonical}">

  <!-- Open Graph / Social -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${SITE.name}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${SITE.ogImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Allulator — One app, one library for Windows, Switch 2, Mac, PlayStation and Nintendo games on Android">

  <!-- Twitter / X Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${SITE.ogImage}">

  <!-- Icons & Manifest -->
  <link rel="icon" type="image/svg+xml" href="${prefix}assets/img/icon-bone.svg">
  <link rel="apple-touch-icon" href="${prefix}assets/img/icon.png">
  <link rel="manifest" href="${prefix}manifest.webmanifest">

  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">

  <!-- Restore saved accent & light/dark preference before paint -->
  <script>
    try {
      var a = localStorage.getItem("allulator_accent");
      if (a) document.documentElement.setAttribute("data-accent", a);
      var t = localStorage.getItem("allulator_theme");
      if (t) document.documentElement.setAttribute("data-theme", t);
    } catch (e) {}
  </script>

  <link rel="stylesheet" href="${prefix}assets/css/styles.css">
${extraHead}
${schemaTags}
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${prefix || "./"}" aria-label="Allulator Home">
        <img class="brand-icon" src="${prefix}assets/img/icon-bone.svg" width="34" height="34" alt="Allulator handheld console icon" data-brand-icon data-prefix="${prefix}">
        <span>Allulator</span>
      </a>

      <nav class="nav-links" aria-label="Primary navigation" data-nav-links>
        ${navItems
          .map(
            (n) =>
              `<a href="${n.href}"${route === n.href ? ' aria-current="page"' : ""}>${n.label}</a>`
          )
          .join("\n        ")}
      </nav>

      <div class="header-actions">
        <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to light theme" title="Switch to light theme">
          <svg data-icon-sun width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
          <svg data-icon-moon width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:none" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>
        </button>
        <a class="btn btn-primary btn-sm header-cta" href="${SITE.releasesUrl}" target="_blank" rel="noopener noreferrer">Download APK</a>
        <button class="mobile-menu-btn" type="button" data-mobile-menu aria-expanded="false" aria-label="Toggle navigation menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
    </div>
  </header>

  <main id="main-content">
${body}
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <a class="brand" href="/">
            <img class="brand-icon" src="${prefix}assets/img/icon-bone.svg" width="32" height="32" alt="" aria-hidden="true" data-brand-icon data-prefix="${prefix}">
            <span>Allulator</span>
          </a>
          <p style="color:var(--text-muted);font-size:0.9rem;margin:12px 0 0;max-width:300px">
            Experimental, non-commercial, open-source (GPL-3.0) multi-system game launcher &amp; emulator for Android 13+. Only for games you legally own.
          </p>
        </div>

        <div class="footer-col">
          <h3>Platforms</h3>
          <ul>
            <li><a href="/systems/">All 14 Supported Systems</a></li>
            <li><a href="/windows-on-android/">Windows PC Games on Android</a></li>
            <li><a href="/mac-and-switch-2-on-android/">Mac &amp; Switch 2 on Android</a></li>
            <li><a href="/retro-consoles/">PlayStation &amp; Nintendo Retro</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3>Documentation</h3>
          <ul>
            <li><a href="/requirements/">Device Requirements &amp; Install</a></li>
            <li><a href="/faq/">Frequently Asked Questions</a></li>
            <li><a href="/terms/">Terms of Use &amp; Disclaimer</a></li>
            <li><a href="${SITE.planUrl}" target="_blank" rel="noopener noreferrer">Project Roadmap</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3>Open Source</h3>
          <ul>
            <li><a href="${SITE.releasesUrl}" target="_blank" rel="noopener noreferrer">Latest APK Release</a></li>
            <li><a href="${SITE.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub Repository</a></li>
            <li><a href="${SITE.issuesUrl}" target="_blank" rel="noopener noreferrer">Report Compatibility Issue</a></li>
            <li><a href="${SITE.noticeUrl}" target="_blank" rel="noopener noreferrer">Upstream Credits (NOTICE.md)</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>Allulator · GPL-3.0 Open Source · Contains no games, BIOS, keys, or firmware.</span>
        <span>Not affiliated with Sony, Nintendo, Apple, Microsoft, Valve, or Razer. All trademarks belong to their respective owners.</span>
      </div>
    </div>
  </footer>

  <div class="lightbox" id="lightbox" aria-hidden="true" role="dialog" aria-label="Expanded screenshot">
    <button class="lightbox-close" type="button" aria-label="Close expanded image">&times;</button>
    <div class="lightbox-content">
      <img src="" alt="">
      <div class="lightbox-caption"></div>
    </div>
  </div>

  <script src="${prefix}assets/js/app.js" defer></script>
${extraScripts}
</body>
</html>
`;
}

// ============================================================================
// Page 1: Home / Landing Page (/)
// ============================================================================
function buildHome() {
  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Allulator",
    alternateName: "Allulator Android Multi-System Emulator",
    operatingSystem: "Android 13+",
    applicationCategory: "GameApplication",
    softwareVersion: SITE.latestKnownVersion,
    license: "https://www.gnu.org/licenses/gpl-3.0.html",
    isAccessibleForFree: true,
    url: `${SITE.baseUrl}/`,
    downloadUrl: SITE.releasesUrl,
    codeRepository: SITE.repoUrl,
    description:
      "Free, open-source all-in-one Android emulator and unified game library for Windows, Switch 2, Apple Silicon Mac, PlayStation, PS2, PSP, PS Vita, Nintendo 64, GameCube, DS, 3DS, Game Boy, and Android games.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    screenshot: [
      `${SITE.baseUrl}/assets/img/home.jpg`,
      `${SITE.baseUrl}/assets/img/stray.jpg`,
      `${SITE.baseUrl}/assets/img/control.jpg`,
      `${SITE.baseUrl}/assets/img/elden-ring.jpg`,
      `${SITE.baseUrl}/assets/img/menu.jpg`,
    ],
    featureList: [
      "Unified library for 14 platforms including Windows, Switch 2, Mac, PS1, PS2, PSP, PS Vita, N64, GameCube, DS, 3DS, and Game Boy",
      "Controller-first interface supporting Xbox, PlayStation, Razer Kishi, and standard Android controllers",
      "Unified in-game HUD and overlay menu with live FPS, temperature, pause, controls, cheats, and saves",
      "Thermal management with Keep the phone cooler mode, FPS caps, AMD FSR, Snapdragon GSR, and Lossless Scaling support",
      "Built-in save scanner, backup, and restore tools",
      "Six customizable accent themes and three tactile sound sets",
    ],
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Allulator",
    url: `${SITE.baseUrl}/`,
  };

  const platformChips = PLATFORMS.map(
    (p) =>
      `<a class="platform-chip" href="${p.page}" style="--plat-color:${p.color}">${glyphSvg(p)}<span>${esc(p.name)}</span></a>`
  ).join("\n        ");

  const accentButtons = ACCENTS.map(
    (a, i) => `
          <button class="accent-btn" type="button" data-accent-choice="${a.id}" aria-pressed="${i === 0 ? "true" : "false"}">
            <img src="assets/img/${a.icon}" width="52" height="52" alt="${a.label} Allulator app icon" loading="lazy">
            <span>${a.label}</span>
          </button>`
  ).join("");

  const engineRows = PLATFORMS.map(
    (p) => `
            <tr>
              <td><a href="${p.page}" style="display:inline-flex;align-items:center;gap:8px;text-decoration:none;font-weight:700;color:var(--text)">${glyphSvg(p)}<span>${esc(p.name)}</span></a></td>
              <td>${esc(p.how)}</td>
              <td>${renderBuiltOn(p.builtOn)}</td>
            </tr>`
  ).join("");

  const topFaqs = FAQ_ITEMS.slice(0, 5)
    .map(
      (item) => `
          <details class="faq-item">
            <summary>${esc(item.q)}</summary>
            <div class="faq-body"><p>${esc(item.a)}</p></div>
          </details>`
    )
    .join("");

  const body = `
    <!-- Hero -->
    <section class="hero">
      <div class="container">
        <div class="hero-centered">
          <div class="eyebrow">
            <span class="eyebrow-dot" aria-hidden="true"></span>
            <span>Open-Source Android 13+ Multi-System Emulator · <span data-latest-release>${SITE.latestKnownVersion}</span></span>
          </div>
          <h1>One app. One library. Every game you own, on Android.</h1>
          <p class="lead">
            Play your Windows, Switch 2, Apple Silicon Mac, PlayStation, PS2, PSP, PS Vita, Nintendo 64, GameCube, DS, 3DS, Game Boy, and Android games side by side — with one controller-first interface and one unified in-game menu.
          </p>
          <div class="cta-row">
            <a class="btn btn-primary" href="${SITE.releasesUrl}" target="_blank" rel="noopener noreferrer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download Latest APK (~700 MB)
            </a>
            <a class="btn btn-secondary" href="${SITE.repoUrl}" target="_blank" rel="noopener noreferrer">
              View Source on GitHub
            </a>
            <a class="btn btn-ghost" href="/systems/">
              Explore All 14 Systems
            </a>
          </div>
          <div class="hero-meta">
            <span>Free &amp; GPL-3.0 Open Source</span>
            <span>·</span>
            <span>No Account or Sign-In</span>
            <span>·</span>
            <span>64-bit ARM · Android 13+</span>
            <span>·</span>
            <span>Bring Your Own Games</span>
          </div>
        </div>

        <!-- Live Playable Allulator Handheld Console -->
        <div class="playable-stage" id="playable-stage">
          <div class="playable-bar">
            <p id="pl-how">Interactive demo: swipe, use the D-pad, arrow keys, or plug in a real controller. Every move has sound.</p>
            <div class="playable-pad-status">
              <span class="playable-pad-dot" id="pl-dot" aria-hidden="true"></span>
              <span id="pl-pad" role="status">Controller: connect &amp; press any button</span>
              <button class="playable-swap-btn" id="pl-swap" type="button" hidden>Swap A / B</button>
            </div>
          </div>

          <div class="con" id="pl-con" tabindex="0" role="application" aria-label="Playable Allulator console. Arrow keys move, Enter is A, Escape is B, Y opens game options.">
            <div class="grip">
              <div class="pad">
                <i></i>
                <button type="button" data-k="up" tabindex="-1" aria-label="Up"></button>
                <button type="button" data-k="left" tabindex="-1" aria-label="Left"></button>
                <button type="button" data-k="right" tabindex="-1" aria-label="Right"></button>
                <button type="button" data-k="down" tabindex="-1" aria-label="Down"></button>
              </div>
              <p class="key-hint">D-Pad / Arrows</p>
            </div>

            <div class="scr" id="pl-scr">
              <div class="lay" id="pl-home">
                <div id="pl-bans"></div>
                <div class="veil"></div>
                <div class="pl-row" id="pl-row"></div>
                <div class="ttl" id="pl-ttl" aria-live="polite"></div>
                <div class="fab" id="pl-fab">
                  <button type="button" data-go="gear" tabindex="-1" aria-label="Open Settings">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>
                  </button>
                  <button type="button" data-go="plus" tabindex="-1" aria-label="Add a game">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
                  </button>
                </div>
              </div>
              <div class="lay set" id="pl-set"></div>
              <div class="shade" id="pl-shade"></div>
              <div class="sheet" id="pl-sheet"></div>
              <div class="msg" id="pl-msg" role="status"></div>
              <div class="lay run" id="pl-run"></div>
              <div class="lay boot" id="pl-boot"></div>
            </div>

            <div class="grip">
              <button class="pow" id="pl-pow" type="button" aria-label="Replay boot animation">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 3v9M6.6 6.8a8 8 0 1 0 10.8 0"/></svg>
              </button>
              <div class="abc">
                <button type="button" data-k="y" tabindex="-1" aria-label="Y, game options">Y</button>
                <button type="button" data-k="b" tabindex="-1" aria-label="B, back">B</button>
                <button type="button" data-k="a" tabindex="-1" aria-label="A, select">A</button>
              </div>
              <p class="key-hint">A Select · B Back<br>Y Game options</p>
            </div>
          </div>

          <p class="playable-footnote">
            Try opening Settings (gear icon) or pressing <strong>Y</strong> on any cover. Demo titles above are invented — <a href="#real-hardware" style="color:var(--primary);text-decoration:underline">see real OnePlus 15 captures below</a> or <a href="#look-and-sound" style="color:var(--primary);text-decoration:underline">customize themes &amp; sounds</a>.
          </p>
        </div>
      </div>
    </section>

    <!-- 14 Supported Systems Strip -->
    <section class="section-tight section-alt">
      <div class="container">
        <div class="section-header" style="margin-bottom:22px">
          <h2>14 Platforms. Zero App-Switching.</h2>
          <p class="section-lead">Drop in a game file, folder, or .zip archive and Allulator automatically identifies the platform and pairs it with the right open-source engine.</p>
        </div>
        <div class="platform-strip">
        ${platformChips}
        </div>
      </div>
    </section>

    <!-- Core Features -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <h2>Built like a handheld console, not a stack of menus</h2>
          <p class="section-lead">Written in Kotlin and Jetpack Compose so every screen—from launching a Windows PC game to swapping Nintendo DS screens—feels like one coherent system.</p>
        </div>

        <div class="grid-3">
          <article class="card">
            <div class="card-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
            </div>
            <h3>One Unified Library</h3>
            <p>Browse Windows, Switch 2, Mac, PlayStation, Nintendo, and Android games side by side as a carousel or cover grid, with optional <a href="/requirements/#covers" style="color:var(--primary);text-decoration:underline">SteamGridDB</a> artwork.</p>
          </article>

          <article class="card">
            <div class="card-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10a5 5 0 0 1 5 5v2a3 3 0 0 1-5.5 1.7l-.9-1.2h-7.2l-.9 1.2a3 3 0 0 1-5.5-1.7v-2a5 5 0 0 1 5-5z"/><path d="M7.7 9.4v3.2M6.1 11h3.2"/></svg>
            </div>
            <h3>Controller-First Everywhere</h3>
            <p>Navigate every screen without touching the glass. One unified page configures Xbox, PlayStation, Razer Kishi, and standard Android controllers across all 14 systems, with a live button tester.</p>
          </article>

          <article class="card">
            <div class="card-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h8.5M19.5 7h.5M4 17h.5M11.5 17h8.5"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg>
            </div>
            <h3>One Menu Over Every Game</h3>
            <p>Swipe from the left or press your controller's guide button to reach pause, aspect ratio, frame caps, touch layout, cheats, and save states in the exact same place across every engine.</p>
          </article>

          <article class="card">
            <div class="card-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 13.8v-8.3a2.5 2.5 0 0 1 5 0v8.3a4 4 0 1 1-5 0z"/></svg>
            </div>
            <h3>Cooler Phones &amp; Steadier FPS</h3>
            <p>Enable <strong>Keep the phone cooler</strong> for Windows games, set per-game frame limits, upscale with AMD FSR or Snapdragon GSR, and add generated frames with your own copy of Lossless Scaling.</p>
          </article>

          <article class="card">
            <div class="card-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            </div>
            <h3>Your Saves Stay Yours</h3>
            <p>Scan your phone for existing game saves, export backups anytime, and restore them effortlessly—plus instant save states and dual-screen touch layouts on classic handhelds.</p>
          </article>

          <article class="card">
            <div class="card-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <h3>Settings Organized by Purpose</h3>
            <p>No cryptic emulator ini jargon. Adjust Picture, Performance, Controls, Saves, and Storage globally or per game—with live CPU, GPU, battery, wattage, and frame-time sidebars.</p>
          </article>
        </div>
      </div>
    </section>

    <!-- Real Hardware Proof -->
    <section class="section section-alt" id="real-hardware">
      <div class="container">
        <div class="section-header">
          <h2>Tested on real hardware: One phone, three modern platforms</h2>
          <p class="section-lead">Captured directly on a OnePlus 15 (Snapdragon 8 Elite Gen 5, 16 GB RAM). Click any screenshot to inspect full detail, including Allulator's live frame-time and thermal sidebar.</p>
        </div>

        <div class="proof-grid">
          <figure class="proof-card">
            <img src="assets/img/stray.jpg" width="1600" height="734" alt="Stray Windows game running at 720p 30 fps on Android in Allulator" loading="lazy" decoding="async" data-lightbox>
            <figcaption>
              <div class="proof-title">
                <span><span class="badge" style="color:#6CB8FF">Windows</span> Stray</span>
                <a class="proof-link" href="https://github.com/m4xmya/Allulator/releases/download/v0.2.0/windows-stray.mp4" target="_blank" rel="noopener noreferrer">Watch video ↗</a>
              </div>
              <span class="proof-desc">720p, capped to a steady 30 fps with live freedreno thermal and 4.2W power telemetry. <a href="/windows-on-android/" style="color:var(--primary)">How Windows runs →</a></span>
            </figcaption>
          </figure>

          <figure class="proof-card">
            <img src="assets/img/control.jpg" width="1600" height="734" alt="Control Ultimate Edition Mac game running at 1080p 30 fps on Android via Machlator in Allulator" loading="lazy" decoding="async" data-lightbox>
            <figcaption>
              <div class="proof-title">
                <span><span class="badge" style="color:#CBD0DC">Mac</span> Control Ultimate Edition</span>
                <a class="proof-link" href="https://github.com/m4xmya/Allulator/releases/download/v0.2.0/mac-control.mp4" target="_blank" rel="noopener noreferrer">Watch video ↗</a>
              </div>
              <span class="proof-desc">Apple Silicon binary at 1080p, 27–31 fps via Metal-to-Vulkan translation. <a href="/mac-and-switch-2-on-android/" style="color:var(--primary)">How Mac runs →</a></span>
            </figcaption>
          </figure>

          <figure class="proof-card">
            <img src="assets/img/elden-ring.jpg" width="1600" height="734" alt="Elden Ring Tarnished Edition Switch 2 game running at 1080p 30 fps in Allulator" loading="lazy" decoding="async" data-lightbox>
            <figcaption>
              <div class="proof-title">
                <span><span class="badge" style="color:#FF6B5E">Switch 2</span> Elden Ring Tarnished Edition</span>
                <a class="proof-link" href="/mac-and-switch-2-on-android/">Details →</a>
              </div>
              <span class="proof-desc">1080p capped to 30 fps (28–31 fps in its first cave) running natively on ARM64 + Vulkan. Heavy thermal load.</span>
            </figcaption>
          </figure>

          <figure class="proof-card">
            <img src="assets/img/menu.jpg" width="1600" height="734" alt="Allulator unified in-game settings overlay over Stray" loading="lazy" decoding="async" data-lightbox>
            <figcaption>
              <div class="proof-title">
                <span><span class="badge">Overlay</span> Unified In-Game Menu</span>
                <a class="proof-link" href="/retro-consoles/">Retro systems →</a>
              </div>
              <span class="proof-desc">Identical layout over Windows, Mac, Switch 2, PlayStation, and Nintendo games—tune aspect ratio, FPS cap, controls, and saves on the fly.</span>
            </figcaption>
          </figure>
        </div>

        <!-- Portrait & UI Gallery -->
        <div class="portrait-grid">
          <figure class="portrait-card">
            <img src="assets/img/game-page.jpg" width="640" height="1395" alt="Allulator individual game page with play button and settings" loading="lazy" decoding="async" data-lightbox>
            <figcaption><strong>Per-Game Page</strong>Play time, quick settings, saves, and storage in one clean view.</figcaption>
          </figure>
          <figure class="portrait-card">
            <img src="assets/img/performance.png" width="640" height="1395" alt="Allulator performance settings screen with upscaling and thermal controls" loading="lazy" decoding="async" data-lightbox>
            <figcaption><strong>Performance Tuning</strong>Resolution, frame cap, FSR/GSR upscaling, and thermal toggles per game.</figcaption>
          </figure>
          <figure class="portrait-card">
            <img src="assets/img/saves.png" width="640" height="1395" alt="Allulator game saves backup and restore screen" loading="lazy" decoding="async" data-lightbox>
            <figcaption><strong>Save Management</strong>Detect, back up, and restore your saves across engines.</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- Interactive Look & Sound Studio -->
    <section class="section" id="look-and-sound">
      <div class="container">
        <div class="section-header">
          <span class="badge" style="margin-bottom:12px">Interactive Look &amp; Sound Studio</span>
          <h2>Six colours, three tactile sound sets.</h2>
          <p class="section-lead">
            In Allulator, choosing a colour updates your home screen icon, the app, and the in-game menu together—and every focus move, toggle, and launch has custom-synthesized console audio. Test every colour and sound live below.
          </p>
        </div>

        <div class="studio-card">
          <div class="studio-top">
            <div>
              <h3 class="studio-label">Icon &amp; Accent Colour</h3>
              <div class="studio-icons" id="pl-icons" role="group" aria-label="Choose Allulator accent palette"></div>
            </div>
            <div>
              <h3 class="studio-label">Appearance</h3>
              <div class="studio-seg" id="pl-modes" role="group" aria-label="Choose Dark or Light mode">
                <button type="button" data-m="dark" aria-pressed="true">Dark</button>
                <button type="button" data-m="light" aria-pressed="false">Light</button>
              </div>

              <h3 class="studio-label" style="margin-top:20px">Sound Pack</h3>
              <div class="studio-seg" id="pl-packs" role="group" aria-label="Choose UI sound set">
                <button type="button" data-p="wood" aria-pressed="true">1 · Wood</button>
                <button type="button" data-p="glass" aria-pressed="false">2 · Glass</button>
                <button type="button" data-p="pixel" aria-pressed="false">3 · Pixel</button>
              </div>

              <label class="studio-vol" for="pl-vol">
                <span>Volume</span>
                <input type="range" id="pl-vol" min="0" max="100" value="80">
              </label>
            </div>
          </div>

          <h3 class="studio-label">Soundboard — Click any cue to hear it</h3>
          <div class="soundboard-grid" id="pl-snd"></div>
        </div>
      </div>
    </section>

    <!-- Engines Architecture Table -->
    <section class="section section-alt">
      <div class="container">
        <div class="section-header">
          <h2>Powered by open-source emulation research</h2>
          <p class="section-lead">Allulator's UI and library are built from scratch in Kotlin &amp; Jetpack Compose, uniting respected open-source emulation engines behind one clean service interface. Full licenses in <a href="${SITE.noticeUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--primary);text-decoration:underline">NOTICE.md</a>.</p>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Platform</th>
                <th>How It Runs</th>
                <th>Built On</th>
              </tr>
            </thead>
            <tbody>
              ${engineRows}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- Quick FAQ -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <h2>Common questions</h2>
          <p class="section-lead">Straight answers on hardware requirements, BIOS files, and what to expect from an experimental emulator. <a href="/faq/" style="color:var(--primary);text-decoration:underline">Read all 12 FAQs →</a></p>
        </div>
        <div class="faq-list">
          ${topFaqs}
        </div>
      </div>
    </section>

    <!-- Disclaimer + Final CTA -->
    <section class="section-tight" style="padding-bottom:80px">
      <div class="container" style="display:grid;gap:24px">
        <div class="notice">
          <strong>Experimental &amp; Strictly Only For Games You Own</strong>
          <p>
            Allulator is an experimental research tool tested primarily on a OnePlus 15 (Snapdragon 8 Elite Gen 5, 16 GB). Some games run smoothly, some run poorly, and many do not run yet. Allulator contains <strong>no games, BIOS, firmware, or encryption keys</strong>, and its <a href="/terms/" style="color:var(--primary);text-decoration:underline">Terms of Use</a> forbid piracy.
          </p>
        </div>

        <div class="cta-banner">
          <h2>Ready to try Allulator on your Android phone?</h2>
          <p>Download the latest signed APK from GitHub Releases. Free, open-source under GPL-3.0, and requires no account.</p>
          <div class="cta-row" style="margin-bottom:0">
            <a class="btn btn-primary" href="${SITE.releasesUrl}" target="_blank" rel="noopener noreferrer">Download Latest APK</a>
            <a class="btn btn-secondary" href="/requirements/">Check Device Requirements</a>
          </div>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    route: "/",
    title: "Allulator — All-in-One Android Emulator for PC, Mac & Retro",
    description:
      "Play your Windows, Switch 2, Mac, PS1, PS2, PSP, PS Vita, N64, GameCube, DS, 3DS & Game Boy games on Android 13+. Free, open-source, controller-first APK.",
    keywords:
      "Allulator, Android emulator, Windows games on Android, Switch 2 emulator Android, Mac games on Android, PS2 emulator Android, PS Vita emulator Android, 3DS emulator Android, multi-system emulator APK",
    schemas: [softwareSchema, websiteSchema],
    body,
    prefix: "",
    extraHead: '  <link rel="stylesheet" href="assets/css/playable.css">',
    extraScripts: '  <script src="assets/js/playable.js" defer></script>',
  });
}

// ============================================================================
// Page 2: Supported Systems Hub (/systems/)
// ============================================================================
function buildSystems() {
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Supported Gaming Systems in Allulator for Android",
    numberOfItems: PLATFORMS.length,
    itemListElement: PLATFORMS.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      url: `${SITE.baseUrl}${p.page}`,
      description: p.how,
    })),
  };

  const cards = PLATFORMS.map(
    (p) => `
          <article class="card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px">
              <div style="display:inline-flex;align-items:center;gap:10px">
                ${glyphSvg(p)}
                <h3 style="margin:0">${esc(p.name)}</h3>
              </div>
              <a href="${p.page}" class="proof-link">Guide →</a>
            </div>
            <p style="margin-bottom:12px">${esc(p.how)}</p>
            <div style="font-size:0.84rem;color:var(--text-subtle);display:grid;gap:4px">
              <div><strong style="color:var(--text-muted)">Engine:</strong> ${renderBuiltOn(p.builtOn)}</div>
              <div><strong style="color:var(--text-muted)">BIOS / Files:</strong> ${esc(p.bios)}</div>
            </div>
          </article>`
  ).join("");

  const body = `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a> <span>/</span> <span aria-current="page">Supported Systems</span>
        </nav>
        <h1>All 14 Supported Systems in Allulator</h1>
        <p class="lead" style="margin-left:0">
          From modern Windows PC, Apple Silicon Mac, and Switch 2 binaries to classic Sony and Nintendo consoles—every engine shares one library, one controller map, and one overlay menu.
        </p>
        <div class="cta-row" style="justify-content:flex-start;margin-bottom:0">
          <a class="btn btn-primary btn-sm" href="/windows-on-android/">Windows Guide</a>
          <a class="btn btn-secondary btn-sm" href="/mac-and-switch-2-on-android/">Mac &amp; Switch 2 Guide</a>
          <a class="btn btn-secondary btn-sm" href="/retro-consoles/">PlayStation &amp; Nintendo Retro</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid-2">
          ${cards}
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="container">
        <div class="grid-2" style="align-items:center">
          <div>
            <h2>Automatic Game Detection &amp; Grid View</h2>
            <p class="section-lead" style="margin-bottom:16px">
              Pick a game file, a folder, or even a single game inside a <code>.zip</code> archive—Allulator inspects the binary header to determine which platform it belongs to automatically.
            </p>
            <p style="color:var(--text-muted)">
              Also integrated under the hood: Ryujinx's shader translator, SPIRV-Cross, AMD FidelityFX Super Resolution (FSR), Snapdragon Game Super Resolution (GSR), libadrenotools, dav1d, and libvpx.
            </p>
            <div style="margin-top:20px">
              <a class="btn btn-primary" href="/requirements/">Check Requirements &amp; BIOS Matrix</a>
            </div>
          </div>
          <figure class="proof-card">
            <img src="../assets/img/grid.png" width="1371" height="616" alt="Allulator home screen displayed as a clean grid of game covers" loading="lazy" decoding="async" data-lightbox>
            <figcaption><span class="proof-desc">Switch between the couch-friendly carousel and a dense cover grid anytime.</span></figcaption>
          </figure>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    route: "/systems/",
    title: "14 Supported Gaming Systems & Engines — Allulator Android",
    description:
      "Explore all 14 gaming platforms in Allulator for Android: Windows, Switch 2, Mac, PS1, PS2, PSP, PS Vita, N64, GameCube, DS, 3DS, Game Boy & Android.",
    keywords:
      "Allulator supported consoles, Android emulator systems list, Winlator Machlator ARMSX2 Vita3K Dolphin Azahar mGBA",
    schemas: [
      itemListSchema,
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Supported Systems", path: "/systems/" },
      ]),
    ],
    body,
    prefix: "../",
  });
}

// ============================================================================
// Page 3: Windows PC Games on Android (/windows-on-android/)
// ============================================================================
function buildWindows() {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: "Play Your Windows PC Games on Android with Allulator",
    description:
      "How Allulator runs Windows PC games on Android using Wine, Box64/FEX, and DXVK with thermal management, FSR/GSR upscaling, and controller support.",
    image: `${SITE.baseUrl}/assets/img/stray.jpg`,
    dateModified: SITE.lastMod,
    author: { "@type": "Organization", name: "Allulator" },
  };

  const body = `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a> <span>/</span> <a href="/systems/">Systems</a> <span>/</span> <span aria-current="page">Windows on Android</span>
        </nav>
        <h1>Play Your Windows PC Games on Android</h1>
        <p class="lead" style="margin-left:0">
          Allulator integrates a Wine + Box64/FEX + DXVK engine (built on Winlator-Ludashi and brunodev85's Winlator) directly into a controller-first Android launcher—with per-game thermal limits, upscaling, and one unified menu.
        </p>
        <div class="cta-row" style="justify-content:flex-start;margin-bottom:0">
          <a class="btn btn-primary" href="${SITE.releasesUrl}" target="_blank" rel="noopener noreferrer">Download Latest APK</a>
          <a class="btn btn-secondary" href="https://github.com/m4xmya/Allulator/releases/download/v0.2.0/windows-stray.mp4" target="_blank" rel="noopener noreferrer">Watch Stray 30 FPS Video ↗</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <figure class="proof-card" style="margin-bottom:36px">
          <img src="../assets/img/stray.jpg" width="1600" height="734" alt="Stray Windows PC game running at 720p 30 fps on Android inside Allulator" fetchpriority="high" decoding="async" data-lightbox>
          <figcaption>
            <div class="proof-title">
              <span>Stray (Windows) · 720p @ locked 30 fps · 4.2 W total board power</span>
              <a class="proof-link" href="https://github.com/m4xmya/Allulator/releases/download/v0.2.0/windows-stray.mp4" target="_blank" rel="noopener noreferrer">Gameplay video ↗</a>
            </div>
            <span class="proof-desc">Tested on OnePlus 15 (Snapdragon 8 Elite Gen 5, 16 GB RAM) using Allulator's live frame-time, thermal, and wattage HUD.</span>
          </figcaption>
        </figure>

        <div class="grid-3">
          <article class="card">
            <h3>Wine + Box64 / FEX + DXVK</h3>
            <p>Translates x86/x64 Windows instructions to 64-bit ARM and converts DirectX calls into native Vulkan via DXVK and Adreno Turnip/freedreno drivers.</p>
          </article>
          <article class="card">
            <h3>Keep the Phone Cooler</h3>
            <p>Toggle Allulator's thermal-friendly mode, lock frame rates (e.g. 30 fps) for smooth frame pacing, and monitor live CPU, GPU, body, and battery temperatures in the sidebar.</p>
          </article>
          <article class="card">
            <h3>FSR, Snapdragon GSR &amp; Lossless Scaling</h3>
            <p>Render at a lighter internal resolution and upscale sharply with AMD FidelityFX Super Resolution or Snapdragon GSR—plus frame generation with your own copy of Lossless Scaling.</p>
          </article>
        </div>

        <div class="prose" style="margin-top:44px">
          <h2>Key advantages over standalone PC emulators</h2>
          <ul>
            <li><strong>No container micro-management:</strong> Pick your Windows game folder and configure Picture, Performance, Controls, and Saves using plain-language switches instead of raw environment flags.</li>
            <li><strong>Controller-ready from launch:</strong> Your Xbox, PlayStation, or Razer Kishi controller works identically across your Windows games and console games without remapping per container.</li>
            <li><strong>Offline "Start without Steam" option:</strong> For Windows games you legally purchased that fail to launch because the Steam desktop client cannot run inside the container. Off by default, offline only, and strictly prohibited for pirated copies (see <a href="/terms/">Terms of Use</a>).</li>
            <li><strong>Built-in save backup:</strong> Locate and export Windows game saves on your phone so progress is never trapped inside an emulator container.</li>
          </ul>

          <h2>Hardware recommendations for Windows games</h2>
          <p>
            Modern 3D Windows PC titles are the most demanding workload on Android. Allulator is developed on Snapdragon hardware with Adreno GPUs (Android 13+, 64-bit ARM) and high RAM capacity (12–16 GB recommended for large 3D games). See the full <a href="/requirements/">Requirements &amp; Compatibility Guide</a>.
          </p>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    route: "/windows-on-android/",
    title: "Play Windows PC Games on Android — Allulator (Box64 & DXVK)",
    description:
      "Run your Windows PC games on Android 13+ with Allulator. Built on Winlator-Ludashi with Box64/FEX, DXVK, FSR/GSR upscaling, thermal caps & controllers.",
    keywords:
      "play Windows games on Android, Windows emulator Android, Winlator alternative, Box64 FEX DXVK Android, Snapdragon PC gaming Android",
    schemas: [
      articleSchema,
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Supported Systems", path: "/systems/" },
        { name: "Windows on Android", path: "/windows-on-android/" },
      ]),
    ],
    body,
    prefix: "../",
  });
}

// ============================================================================
// Page 4: Mac & Switch 2 on Android (/mac-and-switch-2-on-android/)
// ============================================================================
function buildMacSwitch2() {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: "Run Apple Silicon Mac & Switch 2 Games on Android with Allulator",
    description:
      "How Allulator runs Apple Silicon Mac binaries via Machlator (Metal to Vulkan) and Switch 2 binaries natively on ARM64 + Vulkan on Android phones.",
    image: `${SITE.baseUrl}/assets/img/control.jpg`,
    dateModified: SITE.lastMod,
    author: { "@type": "Organization", name: "Allulator" },
  };

  const body = `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a> <span>/</span> <a href="/systems/">Systems</a> <span>/</span> <span aria-current="page">Mac &amp; Switch 2 on Android</span>
        </nav>
        <h1>Apple Silicon Mac &amp; Switch 2 on Android</h1>
        <p class="lead" style="margin-left:0">
          Because modern Android flagships, Apple Silicon Macs, and Switch 2 all share 64-bit ARM architectures, Allulator executes compatible ARM64 binaries natively and translates graphics directly to Vulkan.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="proof-grid" style="margin-bottom:40px">
          <figure class="proof-card">
            <img src="../assets/img/control.jpg" width="1600" height="734" alt="Control Ultimate Edition Mac game running at 1080p 30 fps on Android in Allulator" fetchpriority="high" decoding="async" data-lightbox>
            <figcaption>
              <div class="proof-title">
                <span><span class="badge" style="color:#CBD0DC">Mac</span> Control Ultimate Edition</span>
                <a class="proof-link" href="https://github.com/m4xmya/Allulator/releases/download/v0.2.0/mac-control.mp4" target="_blank" rel="noopener noreferrer">Watch video ↗</a>
              </div>
              <span class="proof-desc">1080p capped at 30 fps (27–31 fps in play) using a native Mach-O loader and Metal-to-Vulkan translation.</span>
            </figcaption>
          </figure>

          <figure class="proof-card">
            <img src="../assets/img/elden-ring.jpg" width="1600" height="734" alt="Elden Ring Tarnished Edition Switch 2 running at 1080p 30 fps on Android" loading="lazy" decoding="async" data-lightbox>
            <figcaption>
              <div class="proof-title">
                <span><span class="badge" style="color:#FF6B5E">Switch 2</span> Elden Ring Tarnished Edition</span>
                <span class="badge">Experimental</span>
              </div>
              <span class="proof-desc">1080p capped at 30 fps (28–31 fps in its first cave) on OnePlus 15. Generates significant heat under load.</span>
            </figcaption>
          </figure>
        </div>

        <div class="grid-2">
          <article class="card">
            <h3>Apple Silicon Mac (Machlator)</h3>
            <p style="margin-bottom:12px">
              Powered by <a href="https://github.com/K1rAQu/Machlator" target="_blank" rel="noopener noreferrer" style="color:var(--primary);text-decoration:underline">Machlator</a>, Allulator loads ARM64 macOS Mach-O executables natively on your Android phone's CPU and translates Apple Metal shaders and draw calls to Vulkan via SPIRV-Cross.
            </p>
            <p>
              Because there is no x86 CPU emulation overhead, compatible Apple Silicon titles can reach 1080p at steady frame rates on flagship Snapdragon Adreno GPUs.
            </p>
          </article>

          <article class="card">
            <h3>Switch 2 Native ARM + Vulkan</h3>
            <p style="margin-bottom:12px">
              Built on <a href="https://github.com/0xm3trix/elden-native" target="_blank" rel="noopener noreferrer" style="color:var(--primary);text-decoration:underline">Elden Native</a>, <a href="https://git.eden-emu.dev/Wick3dPhant0m/BananaNative" target="_blank" rel="noopener noreferrer" style="color:var(--primary);text-decoration:underline">Banana Native</a>, and <a href="https://github.com/seedds/nxnative" target="_blank" rel="noopener noreferrer" style="color:var(--primary);text-decoration:underline">nxnative</a> with Ryujinx's shader translator.
            </p>
            <p>
              Runs ARM64 instructions natively with Vulkan rendering inside the exact same Allulator controller interface, performance overlay, and save backup workflow.
            </p>
          </article>
        </div>

        <div class="notice" style="margin-top:32px">
          <strong>Honest Experimental Expectations</strong>
          <p>
            Both Mac and Switch 2 execution on Android are early compatibility research. Only a subset of titles run today, large games require high RAM (12–16 GB) and fast Adreno Vulkan drivers, and sustained 1080p loads will warm your phone significantly. Allulator includes zero copyrighted games, keys, or firmware—use only software you legally own.
          </p>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    route: "/mac-and-switch-2-on-android/",
    title: "Mac & Switch 2 Games on Android — Allulator (ARM64 + Vulkan)",
    description:
      "See how Allulator runs Apple Silicon Mac games via Machlator (Metal to Vulkan) and Switch 2 binaries natively on ARM64 + Vulkan on Android 13+ phones.",
    keywords:
      "Mac games on Android, Machlator Android, Metal to Vulkan Android, Switch 2 emulator Android, Elden Native Banana Native Android, ARM64 native Android emulation",
    schemas: [
      articleSchema,
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Supported Systems", path: "/systems/" },
        { name: "Mac & Switch 2 on Android", path: "/mac-and-switch-2-on-android/" },
      ]),
    ],
    body,
    prefix: "../",
  });
}

// ============================================================================
// Page 5: Retro Consoles (/retro-consoles/)
// ============================================================================
function buildRetro() {
  const sony = PLATFORMS.filter((p) => p.category === "sony");
  const nintendo = PLATFORMS.filter((p) => p.category === "nintendo");

  const renderGroup = (list) =>
    list
      .map(
        (p) => `
          <article class="card">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
              ${glyphSvg(p)}
              <h3 style="margin:0">${esc(p.name)}</h3>
            </div>
            <p style="margin-bottom:10px">${esc(p.how)}</p>
            <div style="font-size:0.84rem;color:var(--text-subtle);display:grid;gap:4px">
              <div><strong style="color:var(--text-muted)">Core:</strong> ${renderBuiltOn(p.builtOn)}</div>
              <div><strong style="color:var(--text-muted)">BIOS / System files:</strong> ${esc(p.bios)}</div>
            </div>
          </article>`
      )
      .join("");

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: "PlayStation, PS2, PSP, PS Vita, N64, GameCube, DS, 3DS & Game Boy on Android",
    description:
      "Allulator unifies SwanStation, ARMSX2 (PCSX2), PPSSPP, Vita3K, Mupen64Plus-Next, Dolphin, melonDS DS, Azahar, and mGBA into one Android 13+ app.",
    image: `${SITE.baseUrl}/assets/img/controls.png`,
    dateModified: SITE.lastMod,
    author: { "@type": "Organization", name: "Allulator" },
  };

  const body = `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a> <span>/</span> <a href="/systems/">Systems</a> <span>/</span> <span aria-current="page">Retro Consoles</span>
        </nav>
        <h1>PlayStation &amp; Nintendo Consoles in One App</h1>
        <p class="lead" style="margin-left:0">
          Stop configuring nine separate emulators. Allulator brings PS1, PS2, PSP, PS Vita, Nintendo 64, GameCube, DS, 3DS, and Game Boy (Color &amp; Advance) together with shared save states, cheats, touch controls, and controller mapping.
        </p>
      </div>
    </section>

    <section class="section" id="sony">
      <div class="container">
        <div class="section-header">
          <h2>Sony PlayStation Systems</h2>
          <p class="section-lead">Vulkan-accelerated emulation across four generations of PlayStation hardware—from PS1 with built-in OpenBIOS to PS2 and PS Vita.</p>
        </div>
        <div class="grid-2">${renderGroup(sony)}</div>
      </div>
    </section>

    <section class="section section-alt" id="nintendo">
      <div class="container">
        <div class="section-header">
          <h2>Nintendo Home &amp; Handheld Consoles</h2>
          <p class="section-lead">None of the Nintendo consoles require a BIOS to start—including side-by-side dual screens, direct touch input, microphone, lid close, and motion support on DS and 3DS.</p>
        </div>
        <div class="grid-2">${renderGroup(nintendo)}</div>

        <div class="notice" style="margin-top:28px">
          <strong>Good to know for Nintendo consoles</strong>
          <p>
            Encrypted 3DS games and <code>.cia</code> installs are not supported (use unencrypted dumps). Wii games are not enabled on Dolphin yet, and DSi/3DS/Game Boy Camera hardware is not emulated. For GameCube, start at 1× native resolution before scaling up.
          </p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid-2" style="align-items:center">
          <div>
            <h2>One Controller Setup &amp; Custom Touch Buttons</h2>
            <p class="section-lead" style="margin-bottom:14px">
              Every retro engine shares Allulator's unified controller mapping page—set up an Xbox, PlayStation, or Razer Kishi gamepad once and play every console immediately.
            </p>
            <p style="color:var(--text-muted)">
              Playing without a controller? Touch buttons can be dragged, resized, or hidden on screen, and dual-screen DS/3DS layouts switch orientation with one tap.
            </p>
          </div>
          <figure class="proof-card">
            <img src="../assets/img/controls.png" width="1400" height="642" alt="Allulator unified controller configuration and live button tester screen" loading="lazy" decoding="async" data-lightbox>
            <figcaption><span class="proof-desc">Unified controller setup with live button, trigger, and stick verification across all systems.</span></figcaption>
          </figure>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    route: "/retro-consoles/",
    title: "PS1, PS2, Vita, GameCube, 3DS & GBA on Android — Allulator",
    description:
      "Play PS1, PS2 (ARMSX2), PSP, PS Vita (Vita3K), N64, GameCube (Dolphin), DS, 3DS (Azahar) & Game Boy (mGBA) in one unified Android 13+ emulator app.",
    keywords:
      "PS2 emulator Android ARMSX2, PS Vita emulator Android Vita3K, 3DS emulator Android Azahar, GameCube Dolphin Android, all-in-one retro emulator Android",
    schemas: [
      articleSchema,
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Supported Systems", path: "/systems/" },
        { name: "Retro Consoles", path: "/retro-consoles/" },
      ]),
    ],
    body,
    prefix: "../",
  });
}

// ============================================================================
// Page 6: Requirements & Install (/requirements/)
// ============================================================================
function buildRequirements() {
  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to Download and Install Allulator APK on Android",
    description: "Step-by-step guide to installing Allulator on a 64-bit ARM Android 13+ phone.",
    step: [
      {
        "@type": "HowToStep",
        name: "Download the latest Allulator APK",
        text: "Open the official GitHub Releases page (github.com/m4xmya/Allulator/releases/latest) and download the latest release APK (~700 MB).",
      },
      {
        "@type": "HowToStep",
        name: "Install the APK on your Android 13+ phone",
        text: "Tap the downloaded APK and grant your browser or file manager permission to install unknown apps. No account or sign-in is needed.",
      },
      {
        "@type": "HowToStep",
        name: "Add your own games and optional BIOS files",
        text: "Accept the non-piracy Terms of Use, then select a game file, folder, or .zip archive. Allulator detects the platform automatically and prompts for your own console BIOS only if required (PS2 or retail PS Vita).",
      },
    ],
  };

  const body = `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a> <span>/</span> <span aria-current="page">Requirements &amp; Install</span>
        </nav>
        <h1>Requirements, Installation &amp; Compatibility</h1>
        <p class="lead" style="margin-left:0">
          Everything you need to run Allulator on Android 13+, including hardware expectations, BIOS requirements per console, and SteamGridDB artwork setup.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <h2>What You Need</h2>
          <p class="section-lead">Allulator is currently tested primarily on a OnePlus 15 (Snapdragon 8 Elite Gen 5, 16 GB RAM). Retro consoles run on a wider range of Android 13+ phones, while Windows, Mac, and Switch 2 demand flagship Snapdragon hardware.</p>
        </div>

        <div class="table-wrap" style="margin-bottom:44px">
          <table>
            <thead>
              <tr>
                <th>Requirement</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Phone &amp; OS</strong></td>
                <td>64-bit ARM (ARM64-v8a), <strong>Android 13 or newer</strong>. Engines are developed on Qualcomm Snapdragon phones with Adreno GPUs; Mali/Xclipse/PowerVR GPUs may not work on modern engines.</td>
              </tr>
              <tr>
                <td><strong>RAM &amp; Storage</strong></td>
                <td>High memory and free storage recommended. The APK is ~700 MB and expands to several GB once initialized; modern PC/Switch 2/Mac games require substantial RAM (12–16 GB ideal) plus each game's own disk footprint.</td>
              </tr>
              <tr>
                <td><strong>Games</strong></td>
                <td>Your own original, legally owned game copies. Allulator includes zero games.</td>
              </tr>
              <tr>
                <td><strong>PlayStation 2</strong></td>
                <td>The BIOS file dumped from your own PS2 console. Allulator prompts for it when you launch your first PS2 game.</td>
              </tr>
              <tr>
                <td><strong>PS Vita</strong></td>
                <td>The two system files from your own PS Vita console for retail games (unencrypted only). Homebrew requires no system files.</td>
              </tr>
              <tr>
                <td><strong>PlayStation 1</strong></td>
                <td>No BIOS required to start (bundles free OpenBIOS).</td>
              </tr>
              <tr>
                <td><strong>Nintendo 3DS</strong></td>
                <td>No BIOS required. Games must be unencrypted (<code>.cia</code> files are not supported).</td>
              </tr>
              <tr>
                <td><strong>Nintendo DS</strong></td>
                <td>No BIOS required for standard DS games. Only DSi-exclusive and encrypted titles need your console's files.</td>
              </tr>
              <tr>
                <td><strong>Windows, Mac, PSP, N64, GameCube, GB/GBC/GBA</strong></td>
                <td>No console BIOS required.</td>
              </tr>
              <tr>
                <td><strong>Controller</strong></td>
                <td>Optional. Xbox, PlayStation DualSense/DualShock, Razer Kishi, Backbone, and standard Android HID gamepads work out of the box.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="grid-2" id="install">
          <article class="card">
            <h3>1. Download &amp; Install APK</h3>
            <p style="margin-bottom:14px">
              Grab the latest release (~700 MB) directly from GitHub Releases. Installing a newer version updates over your existing installation while preserving your library, saves, and settings.
            </p>
            <a class="btn btn-primary btn-sm" href="${SITE.releasesUrl}" target="_blank" rel="noopener noreferrer">Get Newest APK on GitHub</a>
          </article>

          <article class="card" id="covers">
            <h3>2. Optional SteamGridDB Artwork</h3>
            <p style="margin-bottom:14px">
              Want crisp vertical box art for every game in your carousel and grid? Paste your own free <a href="https://www.steamgriddb.com" target="_blank" rel="noopener noreferrer" style="color:var(--primary);text-decoration:underline">SteamGridDB</a> API key inside Allulator settings.
            </p>
            <a class="btn btn-secondary btn-sm" href="${SITE.actionsUrl}" target="_blank" rel="noopener noreferrer">Nightly CI Builds (GitHub Actions)</a>
          </article>
        </div>

        <div class="prose" style="margin-top:40px">
          <h2>Building Allulator from Source</h2>
          <p>
            Allulator is open source under GPL-3.0. Every push to <code>main</code> builds via GitHub Actions, or you can compile locally with JDK 17 and the Android SDK/NDK specified in <code>.github/workflows/build.yml</code>:
          </p>
          <p><code>./gradlew :app:assembleRelease</code></p>
          <p>
            For signing details, read <a href="${SITE.repoUrl}/blob/main/docs/SIGNING.md" target="_blank" rel="noopener noreferrer">docs/SIGNING.md</a>, and to report how a game runs on your phone, <a href="${SITE.issuesUrl}" target="_blank" rel="noopener noreferrer">open a GitHub issue</a> with the game name and your device model.
          </p>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    route: "/requirements/",
    title: "Allulator Requirements, BIOS Matrix & APK Install Guide",
    description:
      "Check Android 13+ Snapdragon hardware requirements, BIOS file matrix for PS2, PS Vita, 3DS & DS, and step-by-step instructions to install Allulator APK.",
    keywords:
      "Allulator requirements, Allulator APK download, Snapdragon Adreno Android emulator, PS2 BIOS Android, Vita3K firmware requirements",
    schemas: [
      howToSchema,
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Requirements & Install", path: "/requirements/" },
      ]),
    ],
    body,
    prefix: "../",
  });
}

// ============================================================================
// Page 7: FAQ (/faq/) — Full FAQPage JSON-LD for Google Rich Results
// ============================================================================
function buildFaq() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  const faqHtml = FAQ_ITEMS.map(
    (item, idx) => `
          <details class="faq-item"${idx < 3 ? " open" : ""}>
            <summary>${esc(item.q)}</summary>
            <div class="faq-body"><p>${esc(item.a)}</p></div>
          </details>`
  ).join("");

  const body = `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a> <span>/</span> <span aria-current="page">FAQ</span>
        </nav>
        <h1>Frequently Asked Questions</h1>
        <p class="lead" style="margin-left:0">
          Answers about Allulator's supported platforms, APK size, BIOS files, hardware compatibility, thermals, and open-source licensing.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="faq-list">
          ${faqHtml}
        </div>

        <div class="cta-banner" style="margin-top:44px">
          <h2>Still have a question or compatibility report?</h2>
          <p>Check the live engineering roadmap or open an issue on GitHub with your phone model and game details.</p>
          <div class="cta-row" style="margin-bottom:0">
            <a class="btn btn-primary" href="${SITE.issuesUrl}" target="_blank" rel="noopener noreferrer">Open GitHub Issue</a>
            <a class="btn btn-secondary" href="${SITE.planUrl}" target="_blank" rel="noopener noreferrer">View Project Plan</a>
          </div>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    route: "/faq/",
    title: "Allulator FAQ — Requirements, BIOS Files & Compatibility",
    description:
      "Answers to common questions about Allulator for Android: supported phones, BIOS files, 700 MB APK install, controllers, thermal controls & GPL-3.0.",
    keywords:
      "Allulator FAQ, is Allulator safe, Allulator BIOS files, Allulator APK size, how to install Allulator",
    schemas: [
      faqSchema,
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "FAQ", path: "/faq/" },
      ]),
    ],
    body,
    prefix: "../",
  });
}

// ============================================================================
// Page 8: Terms & Disclaimer (/terms/)
// ============================================================================
function buildTerms() {
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Allulator Terms of Use, Legal Disclaimer & Open Source Licenses",
    url: `${SITE.baseUrl}/terms/`,
    dateModified: SITE.lastMod,
  };

  const body = `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a> <span>/</span> <span aria-current="page">Terms &amp; Disclaimer</span>
        </nav>
        <h1>Terms of Use &amp; Legal Disclaimer</h1>
        <p class="lead" style="margin-left:0">
          Version 1, 23 December 2026. Allulator is an independent, non-commercial, open-source tool strictly for software you legally own.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container prose">
        <h2>Disclaimer</h2>
        <p><strong>Allulator is an experimental, non-commercial, open-source tool.</strong> It lets software you already have run on hardware it was not made for.</p>
        <ul>
          <li><strong>It does not hack anything.</strong> It does not break into, unlock, jailbreak, or change any console, computer, phone, account, store, or online service, and provides no way to do so.</li>
          <li><strong>It contains nothing that belongs to a console or system maker.</strong> No games, no BIOS or firmware, no encryption keys, and no system software. It does not say where to obtain them.</li>
          <li><strong>Piracy is not allowed.</strong> These terms forbid using Allulator with games you did not buy, with cracked copies, or to bypass copy protection. The app requires you to agree before opening for the first time.</li>
          <li><strong>No responsibility for unlawful use.</strong> What you run, and whether the law where you live allows it, is your responsibility alone.</li>
          <li><strong>No warranty.</strong> The software is provided as-is without warranty of any kind.</li>
          <li><strong>No affiliation.</strong> Allulator is not made, approved, or supported by Sony, Nintendo, Apple, Microsoft, Valve, Razer, or any publisher. All names and trademarks belong to their owners.</li>
        </ul>

        <h2>Terms of Use</h2>
        <h3>1. Your own, original games only</h3>
        <p>You may use Allulator only with games and software that you own as original copies, or that their makers let you use for free. You copy them yourself, from hardware and media that are yours, and only where the law allows it.</p>

        <h3>2. No piracy</h3>
        <p>You may not use Allulator to run, copy, share, or sell pirated games, to run cracked copies, or to circumvent copy protection. Requests for games, keys, firmware, or cracks are closed immediately. The offline "Start without Steam" option exists solely for Windows games you legally purchased that cannot launch because the Steam client cannot run in the environment.</p>

        <h3>3. No hacking</h3>
        <p>Allulator does not break into, unlock, or modify any console, computer, account, store, or online service. You may not use it as part of doing so or to cheat in online games.</p>

        <h3>4. You are responsible</h3>
        <p>You decide what you run and where. You are responsible for complying with the laws of your jurisdiction and the terms accepted from the makers of your games, hardware, and accounts.</p>

        <h3>5. No liability &amp; no warranty</h3>
        <p>Allulator is provided "as is", with no warranty of any kind. It may fail to run, lose saves or data, or cause a device to become hot. To the extent permitted by law, authors and contributors are not liable for any damage arising from its use. Keep backups of important saves.</p>

        <h3>6. Source code &amp; open-source licenses</h3>
        <p>
          Allulator's source code is licensed under <a href="${SITE.licenseUrl}" target="_blank" rel="noopener noreferrer">GPL-3.0</a>, and every integrated open-source engine keeps its own license as documented in <a href="${SITE.noticeUrl}" target="_blank" rel="noopener noreferrer">NOTICE.md</a>. Nothing in these terms restricts rights granted by those open-source licenses.
        </p>

        <h3>7. Rights holders &amp; contact</h3>
        <p>
          If you hold rights to something and believe it should not be present in the project, please <a href="${SITE.issuesUrl}" target="_blank" rel="noopener noreferrer">open an issue on GitHub</a>.
        </p>
      </div>
    </section>
  `;

  return renderLayout({
    route: "/terms/",
    title: "Terms of Use, Legal Disclaimer & License — Allulator",
    description:
      "Official Terms of Use, anti-piracy policy, legal disclaimer, and GPL-3.0 open-source license details for the Allulator Android emulator.",
    keywords: "Allulator terms of use, Allulator disclaimer, GPL-3.0 emulator license",
    schemas: [
      webPageSchema,
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Terms & Disclaimer", path: "/terms/" },
      ]),
    ],
    body,
    prefix: "../",
  });
}

// ============================================================================
// 404 Page
// ============================================================================
function build404() {
  const body = `
    <section class="hero" style="padding:96px 0">
      <div class="container hero-centered">
        <div class="eyebrow"><span class="eyebrow-dot"></span><span>404 · Page Not Found</span></div>
        <h1>This cartridge slot is empty.</h1>
        <p class="lead">The page you requested doesn't exist or has moved. Head back to Allulator's home page or browse all 14 supported gaming systems.</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="/">Go to Home</a>
          <a class="btn btn-secondary" href="/systems/">Browse All 14 Systems</a>
          <a class="btn btn-ghost" href="/faq/">Read FAQ</a>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    route: "/404.html",
    title: "Page Not Found — Allulator",
    description: "The requested Allulator page could not be found.",
    noindex: true,
    body,
    prefix: "/",
  });
}

// ============================================================================
// Write All Files + Sitemap + Robots + Manifest + .nojekyll
// ============================================================================
const PAGES = [
  { file: "index.html", route: "/", priority: "1.0", changefreq: "weekly", html: buildHome() },
  { file: "systems/index.html", route: "/systems/", priority: "0.9", changefreq: "weekly", html: buildSystems() },
  { file: "windows-on-android/index.html", route: "/windows-on-android/", priority: "0.9", changefreq: "monthly", html: buildWindows() },
  { file: "mac-and-switch-2-on-android/index.html", route: "/mac-and-switch-2-on-android/", priority: "0.9", changefreq: "monthly", html: buildMacSwitch2() },
  { file: "retro-consoles/index.html", route: "/retro-consoles/", priority: "0.9", changefreq: "monthly", html: buildRetro() },
  { file: "requirements/index.html", route: "/requirements/", priority: "0.8", changefreq: "monthly", html: buildRequirements() },
  { file: "faq/index.html", route: "/faq/", priority: "0.8", changefreq: "monthly", html: buildFaq() },
  { file: "terms/index.html", route: "/terms/", priority: "0.5", changefreq: "yearly", html: buildTerms() },
];

for (const page of PAGES) {
  const outPath = path.join(ROOT, page.file);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, page.html, "utf8");
}

fs.writeFileSync(path.join(ROOT, "404.html"), build404(), "utf8");

// sitemap.xml
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(
  (p) => `  <url>
    <loc>${SITE.baseUrl}${p.route}</loc>
    <lastmod>${SITE.lastMod}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap, "utf8");

// robots.txt
const robots = `User-agent: *
Allow: /

Sitemap: ${SITE.baseUrl}/sitemap.xml
`;
fs.writeFileSync(path.join(ROOT, "robots.txt"), robots, "utf8");

// manifest.webmanifest
const manifest = {
  name: "Allulator — Multi-System Android Emulator",
  short_name: "Allulator",
  description: SITE.tagline,
  start_url: "/",
  display: "standalone",
  background_color: "#111216",
  theme_color: "#111216",
  icons: [
    { src: "/assets/img/icon.png", sizes: "512x512", type: "image/png" },
    { src: "/assets/img/icon-bone.svg", sizes: "any", type: "image/svg+xml" },
  ],
};
fs.writeFileSync(
  path.join(ROOT, "manifest.webmanifest"),
  JSON.stringify(manifest, null, 2) + "\n",
  "utf8"
);

// .nojekyll so GitHub Pages serves static files directly
fs.writeFileSync(path.join(ROOT, ".nojekyll"), "", "utf8");

console.log(`Built ${PAGES.length} SEO pages + 404.html + sitemap.xml + robots.txt + manifest.webmanifest`);
