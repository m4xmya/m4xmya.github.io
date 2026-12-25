import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE, PLATFORMS, FAQ_ITEMS } from "./data.mjs";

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

const CHEVRON_SVG =
  '<svg class="breadcrumb-sep" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4l4 4-4 4"/></svg>';

function renderBreadcrumb(items) {
  return `<nav class="breadcrumb" aria-label="Breadcrumb">${items
    .map((item, idx) => {
      const last = idx === items.length - 1;
      const node = last
        ? `<span aria-current="page">${esc(item.name)}</span>`
        : `<a href="${item.path}">${esc(item.name)}</a>`;
      return idx === 0 ? node : `${CHEVRON_SVG}${node}`;
    })
    .join("")}</nav>`;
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
    { href: "/mac-and-switch-2-on-android/", label: "Mac and Switch 2" },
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
  <meta name="theme-color" content="#0F1014">
  <link rel="canonical" href="${canonical}">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${SITE.name}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${SITE.ogImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Allulator multi-system Android emulator">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${SITE.ogImage}">

  <link rel="icon" type="image/svg+xml" href="${prefix}assets/img/icon-bone.svg">
  <link rel="apple-touch-icon" href="${prefix}assets/img/icon.png">
  <link rel="manifest" href="${prefix}manifest.webmanifest">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">

  <script>
    try {
      var p = new URLSearchParams(location.search);
      var a = p.get("accent") || localStorage.getItem("allulator_accent");
      if (a) document.documentElement.setAttribute("data-accent", a);
      var t = p.get("theme") || localStorage.getItem("allulator_theme");
      if (t) document.documentElement.setAttribute("data-theme", t);
    } catch (e) {}
  </script>

  <link rel="stylesheet" href="${prefix}assets/css/styles.css?v=3">
${extraHead}
${schemaTags}
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${prefix || "./"}" aria-label="Allulator home">
        <img class="brand-icon" src="${prefix}assets/img/icon-bone.svg" width="30" height="30" alt="" aria-hidden="true" data-brand-icon data-prefix="${prefix}">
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
        <a class="btn btn-secondary btn-sm header-cta" href="${SITE.releasesUrl}" target="_blank" rel="noopener noreferrer" title="Latest release APK (~700 MB), Android 13+">Download APK</a>
        <button class="mobile-menu-btn" type="button" data-mobile-menu aria-expanded="false" aria-label="Toggle menu">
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
            <img class="brand-icon" src="${prefix}assets/img/icon-bone.svg" width="28" height="28" alt="" aria-hidden="true" data-brand-icon data-prefix="${prefix}">
            <span>Allulator</span>
          </a>
          <p style="color:var(--text-muted);font-size:0.9rem;margin:10px 0 0;max-width:290px">
            Open-source multi-system game launcher and emulator for Android 13+. Licensed under GPL-3.0.
          </p>
        </div>

        <div class="footer-col">
          <h3>Systems</h3>
          <ul>
            <li><a href="/systems/">All 14 systems</a></li>
            <li><a href="/windows-on-android/">Windows on Android</a></li>
            <li><a href="/mac-and-switch-2-on-android/">Mac and Switch 2</a></li>
            <li><a href="/retro-consoles/">PlayStation and Nintendo</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3>Documentation</h3>
          <ul>
            <li><a href="/requirements/">Requirements and install</a></li>
            <li><a href="/faq/">Frequently asked questions</a></li>
            <li><a href="/terms/">Terms and disclaimer</a></li>
            <li><a href="${SITE.planUrl}" target="_blank" rel="noopener noreferrer">Project roadmap</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3>Source</h3>
          <ul>
            <li><a href="${SITE.releasesUrl}" target="_blank" rel="noopener noreferrer">Latest release APK</a></li>
            <li><a href="${SITE.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub repository</a></li>
            <li><a href="${SITE.issuesUrl}" target="_blank" rel="noopener noreferrer">Report an issue</a></li>
            <li><a href="${SITE.noticeUrl}" target="_blank" rel="noopener noreferrer">Upstream credits</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>Contains no games, BIOS, keys, or firmware.</span>
        <span>Not affiliated with Sony, Nintendo, Apple, Microsoft, Valve, or Razer.</span>
      </div>
    </div>
  </footer>

  <div class="lightbox" id="lightbox" aria-hidden="true" role="dialog" aria-label="Expanded screenshot">
    <button class="lightbox-close" type="button" aria-label="Close image">&times;</button>
    <div class="lightbox-content">
      <img src="" alt="">
      <div class="lightbox-caption"></div>
    </div>
  </div>

  <script src="${prefix}assets/js/app.js?v=3" defer></script>
${extraScripts}
</body>
</html>
`;
}

// ============================================================================
// Page 1: Home (/)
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
      "Free, open-source Android emulator and unified game library for Windows, Switch 2, Apple Silicon Mac, PlayStation, PS2, PSP, PS Vita, Nintendo 64, GameCube, DS, 3DS, Game Boy, and Android games.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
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
      "Six accent themes and three synthesized UI sound sets",
    ],
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Allulator",
    url: `${SITE.baseUrl}/`,
  };

  const platformRows = PLATFORMS.map(
    (p) =>
      `<a class="platform-chip" href="${p.page}"><span class="platform-chip-main">${glyphSvg(p)}<span>${esc(p.name)}</span></span><span class="row-cue" aria-hidden="true">→</span></a>`
  ).join("\n        ");

  const engineRows = PLATFORMS.map(
    (p, idx) => `
            <tr${idx >= 6 ? ' class="is-extra" hidden' : ""}>
              <td><a href="${p.page}" style="display:inline-flex;align-items:center;gap:8px;text-decoration:none;font-weight:600;color:var(--text)">${glyphSvg(p)}<span>${esc(p.name)}</span></a></td>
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

  const winPlatform = PLATFORMS.find((p) => p.id === "windows");
  const macPlatform = PLATFORMS.find((p) => p.id === "mac");
  const sw2Platform = PLATFORMS.find((p) => p.id === "switch2");

  const body = `
    <!-- Hero + Dominant Playable Handheld Console Above the Fold -->
    <section class="hero">
      <div class="container">
        <div class="hero-head">
          <div class="hero-copy">
            <h1>Play your PC, Mac, Switch 2, and console games on Android</h1>
            <p class="lead">One open-source library for 14 systems on Android 13+. Bring your own games.</p>
          </div>
          <div class="hero-actions">
            <a class="btn btn-primary" href="${SITE.releasesUrl}" target="_blank" rel="noopener noreferrer" title="Latest release APK (~700 MB), free GPL-3.0, no account required">
              <span>Download APK (<span data-latest-release>${SITE.latestKnownVersion}</span>)</span>
            </a>
            <a class="btn btn-secondary" href="${SITE.repoUrl}" target="_blank" rel="noopener noreferrer">View source</a>
          </div>
        </div>

        <div class="playable-stage" id="playable-stage">
          <div class="playable-bar">
            <p id="pl-how">Interactive preview: swipe, press the D-pad or arrow keys, or plug in a controller.</p>
            <div class="playable-pad-status">
              <span class="playable-pad-dot" id="pl-dot" aria-hidden="true"></span>
              <span id="pl-pad" role="status">Connect a controller or preview it</span>
              <button class="playable-inline-btn" type="button" data-engage-play>Connect controller</button>
              <button class="playable-inline-btn" id="pl-swap" type="button" hidden>Swap A and B</button>
            </div>
          </div>

          <div class="con" id="pl-con" tabindex="0" role="application" aria-label="Playable Allulator console. Arrow keys move, Enter selects, Escape goes back, Y opens game options.">
            <div class="grip" id="pl-grip-l">
              <div class="pad">
                <i></i>
                <button type="button" data-k="up" tabindex="-1" aria-label="Up"></button>
                <button type="button" data-k="left" tabindex="-1" aria-label="Left"></button>
                <button type="button" data-k="right" tabindex="-1" aria-label="Right"></button>
                <button type="button" data-k="down" tabindex="-1" aria-label="Down"></button>
              </div>
              <p class="key-hint">D-pad or arrows</p>
            </div>

            <div class="pl-phone">
              <div class="scr" id="pl-scr">
                <div class="pl-clip" data-e="clip">
                  <div class="pl-inner" data-e="inner">
                    <div class="lay" id="pl-home">
                      <div id="pl-bans"></div>
                      <div class="veil"></div>
                      <div class="pl-row" id="pl-row"></div>
                      <div class="ttl" id="pl-ttl" aria-live="polite"></div>
                      <div class="fab" id="pl-fab">
                        <button type="button" data-go="gear" tabindex="-1" aria-label="Open settings">
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>
                        </button>
                        <button type="button" data-go="plus" tabindex="-1" aria-label="Add a game">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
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
                </div>

                <!-- Full-screen "Controller engaged" animation driven by engage.js -->
                <div class="eng" data-e="eng" id="pl-eng" title="Click or press any button to skip">
                  <div class="rig" data-e="rig">
                    <div class="ground" data-e="ground"></div>
                    <div class="hot" data-e="hot"></div>
                    <svg data-big aria-hidden="true">
                      <g data-e="echo" fill="none" stroke="var(--e-text)">
                        <path data-e="echo1" d="M46.12,30.47 L61.88,30.47 A6.84,6.84 0 0 1 68.27,34.86 L80.16,65.68 A9.31,9.31 0 0 1 74.63,77.8 A9.31,9.31 0 0 1 62.39,71.07 L61.8,68.42 A2.85,2.85 0 0 0 59.02,66.19 L48.98,66.19 A2.85,2.85 0 0 0 46.2,68.42 L45.61,71.07 A9.31,9.31 0 0 1 33.37,77.8 A9.31,9.31 0 0 1 27.84,65.68 L39.73,34.86 A6.84,6.84 0 0 1 46.12,30.47 Z" opacity="0"/>
                        <path data-e="echo2" d="M46.12,30.47 L61.88,30.47 A6.84,6.84 0 0 1 68.27,34.86 L80.16,65.68 A9.31,9.31 0 0 1 74.63,77.8 A9.31,9.31 0 0 1 62.39,71.07 L61.8,68.42 A2.85,2.85 0 0 0 59.02,66.19 L48.98,66.19 A2.85,2.85 0 0 0 46.2,68.42 L45.61,71.07 A9.31,9.31 0 0 1 33.37,77.8 A9.31,9.31 0 0 1 27.84,65.68 L39.73,34.86 A6.84,6.84 0 0 1 46.12,30.47 Z" opacity="0"/>
                      </g>
                    </svg>
                    <div class="words" data-e="words">
                      <div data-e="word1">Controller</div>
                      <div data-e="word2">engaged</div>
                      <div data-e="name">Xbox Wireless Controller</div>
                    </div>
                    <svg data-big aria-hidden="true">
                      <defs>
                        <linearGradient id="pl-eng-fill" data-e="fill" gradientUnits="userSpaceOnUse">
                          <stop stop-color="var(--body)"/>
                          <stop offset=".5" stop-color="var(--e-mid)"/>
                          <stop offset="1" stop-color="var(--bodyEnd)"/>
                        </linearGradient>
                      </defs>
                      <g data-e="cam1">
                        <path data-e="bandL" fill="var(--edge)"/>
                        <path data-e="bandR" fill="var(--edge)"/>
                        <path data-e="topL" fill="url(#pl-eng-fill)"/>
                        <path data-e="topR" fill="url(#pl-eng-fill)"/>
                        <path data-e="seam" fill="none" stroke="var(--edge)" stroke-width=".16"/>
                        <path data-e="shade" fill="#000" fill-opacity=".22"/>
                        <path data-e="under" fill="var(--edge)"/>
                        <path data-e="body" fill="url(#pl-eng-fill)"/>
                      </g>
                    </svg>
                    <canvas data-e="field" aria-hidden="true"></canvas>
                    <svg data-big aria-hidden="true">
                      <g data-e="cam2">
                        <g data-e="lcd">
                          <path d="M46.4,36.83 L61.6,36.83 A2.47,2.47 0 0 1 64.01,38.79 L65.8,47.15 A2.47,2.47 0 0 1 63.39,50.13 L44.61,50.13 A2.47,2.47 0 0 1 42.2,47.15 L43.99,38.79 A2.47,2.47 0 0 1 46.4,36.83 Z" fill="var(--lcd)"/>
                          <path d="M53.47,36.83 L46.4,36.83 A2.47,2.47 0 0 0 43.99,38.79 L42.2,47.15 A2.47,2.47 0 0 0 44.61,50.13 L49.12,50.13 Z" fill="#fff" fill-opacity=".12"/>
                        </g>
                        <g fill="none">
                          <circle data-e="ring0" cx="41.27" cy="60.2" stroke="var(--e-lit)"/>
                          <circle data-e="ring1" cx="63.12" cy="62.96" stroke="var(--e-ring)"/>
                          <circle data-e="ring2" cx="66.73" cy="56.78" stroke="var(--e-ring)"/>
                          <circle data-e="ring3" cx="70.34" cy="62.96" stroke="var(--e-ring)"/>
                        </g>
                        <g data-e="capsL">
                          <path data-e="dpadLow" d="M40.32,55.2 L42.22,55.2 A0.8,0.8 0 0 1 43.02,56 L43.02,58.45 L45.47,58.45 A0.8,0.8 0 0 1 46.27,59.25 L46.27,61.15 A0.8,0.8 0 0 1 45.47,61.95 L43.02,61.95 L43.02,64.4 A0.8,0.8 0 0 1 42.22,65.2 L40.32,65.2 A0.8,0.8 0 0 1 39.52,64.4 L39.52,61.95 L37.07,61.95 A0.8,0.8 0 0 1 36.27,61.15 L36.27,59.25 A0.8,0.8 0 0 1 37.07,58.45 L39.52,58.45 L39.52,56 A0.8,0.8 0 0 1 40.32,55.2 Z" transform="translate(0 .62)" fill="var(--e-low)"/>
                          <g data-e="dpad">
                            <path d="M40.32,55.2 L42.22,55.2 A0.8,0.8 0 0 1 43.02,56 L43.02,58.45 L45.47,58.45 A0.8,0.8 0 0 1 46.27,59.25 L46.27,61.15 A0.8,0.8 0 0 1 45.47,61.95 L43.02,61.95 L43.02,64.4 A0.8,0.8 0 0 1 42.22,65.2 L40.32,65.2 A0.8,0.8 0 0 1 39.52,64.4 L39.52,61.95 L37.07,61.95 A0.8,0.8 0 0 1 36.27,61.15 L36.27,59.25 A0.8,0.8 0 0 1 37.07,58.45 L39.52,58.45 L39.52,56 A0.8,0.8 0 0 1 40.32,55.2 Z" fill="var(--dpad)"/>
                            <path data-e="dpadLit" d="M40.32,55.2 L42.22,55.2 A0.8,0.8 0 0 1 43.02,56 L43.02,58.45 L45.47,58.45 A0.8,0.8 0 0 1 46.27,59.25 L46.27,61.15 A0.8,0.8 0 0 1 45.47,61.95 L43.02,61.95 L43.02,64.4 A0.8,0.8 0 0 1 42.22,65.2 L40.32,65.2 A0.8,0.8 0 0 1 39.52,64.4 L39.52,61.95 L37.07,61.95 A0.8,0.8 0 0 1 36.27,61.15 L36.27,59.25 A0.8,0.8 0 0 1 37.07,58.45 L39.52,58.45 L39.52,56 A0.8,0.8 0 0 1 40.32,55.2 Z" fill="var(--e-lit)" opacity="0"/>
                          </g>
                        </g>
                        <g data-e="capsR">
                          <circle data-e="low0" cx="63.12" cy="63.58" r="2.55" fill="var(--e-low)"/>
                          <g data-e="b0"><circle cx="63.12" cy="62.96" r="2.55" fill="var(--btn)"/><circle data-e="lit0" cx="63.12" cy="62.96" r="2.55" fill="var(--e-lit2)" opacity="0"/></g>
                          <circle data-e="low1" cx="66.73" cy="57.40" r="2.55" fill="var(--e-low)"/>
                          <g data-e="b1"><circle cx="66.73" cy="56.78" r="2.55" fill="var(--btn)"/><circle data-e="lit1" cx="66.73" cy="56.78" r="2.55" fill="var(--e-lit2)" opacity="0"/></g>
                          <circle data-e="low2" cx="70.34" cy="63.58" r="2.55" fill="var(--e-low)"/>
                          <g data-e="b2"><circle cx="70.34" cy="62.96" r="2.55" fill="var(--btn)"/><circle data-e="lit2" cx="70.34" cy="62.96" r="2.55" fill="var(--e-lit2)" opacity="0"/></g>
                        </g>
                      </g>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div class="grip" id="pl-grip-r">
              <button class="pow" id="pl-pow" type="button" aria-label="Replay boot animation" title="Replay boot animation">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 3v9M6.6 6.8a8 8 0 1 0 10.8 0"/></svg>
              </button>
              <div class="abc">
                <button type="button" data-k="y" tabindex="-1" aria-label="Y, game options">Y</button>
                <button type="button" data-k="b" tabindex="-1" aria-label="B, back">B</button>
                <button type="button" data-k="a" tabindex="-1" aria-label="A, select">A</button>
              </div>
              <p class="key-hint">A select<br>B back, Y options</p>
            </div>
          </div>

          <!-- Controls directly below the console they change -->
          <div class="console-controls" id="look-and-sound">
            <div class="controls-row">
              <div class="control-group">
                <span class="control-label">Icon and colour</span>
                <div class="studio-icons" id="pl-icons" role="group" aria-label="Icon and colour"></div>
              </div>

              <div class="control-group">
                <span class="control-label">Theme</span>
                <div class="studio-seg" id="pl-modes" role="group" aria-label="Theme">
                  <button type="button" data-m="dark" aria-pressed="true">Dark</button>
                  <button type="button" data-m="light" aria-pressed="false">Light</button>
                </div>
              </div>

              <div class="control-group">
                <span class="control-label">Sound set</span>
                <div class="studio-seg" id="pl-packs" role="group" aria-label="Sound set">
                  <button type="button" data-p="wood" aria-pressed="true">Wood</button>
                  <button type="button" data-p="glass" aria-pressed="false">Glass</button>
                  <button type="button" data-p="pixel" aria-pressed="false">Pixel</button>
                </div>
              </div>

              <div class="control-group">
                <label class="control-label" for="pl-vol">Volume</label>
                <div class="studio-vol">
                  <input type="range" id="pl-vol" min="0" max="100" value="80">
                </div>
              </div>
            </div>

            <div class="drawer-row">
              <details class="soundboard-drawer" id="pl-engage-drawer">
                <summary>Inspect controller connection animation</summary>
                <div class="engage-panel">
                  <div class="engage-bar">
                    <button class="btn btn-secondary btn-sm" type="button" data-engage-play>Play animation</button>
                    <div class="studio-seg" id="pl-eng-speeds" role="group" aria-label="Playback speed">
                      <button type="button" data-v="1" aria-pressed="true">1x</button>
                      <button type="button" data-v="0.5" aria-pressed="false">0.5x</button>
                      <button type="button" data-v="0.25" aria-pressed="false">0.25x</button>
                    </div>
                  </div>
                  <div class="engage-time" id="pl-eng-time">
                    <span class="engage-nm">Sound</span>
                    <span class="engage-nm">Rumble</span>
                    <div class="engage-lanes">
                      <div class="engage-lane" id="pl-eng-wave"></div>
                      <div class="engage-lane low" id="pl-eng-shakes"></div>
                      <span class="engage-playhead" aria-hidden="true"></span>
                      <input type="range" id="pl-eng-at" min="0" max="2620" step="10" value="2620" aria-label="Scrub animation timeline">
                    </div>
                    <div class="engage-parts" id="pl-eng-parts"></div>
                  </div>
                </div>
              </details>

              <details class="soundboard-drawer">
                <summary>Test all 12 UI sounds</summary>
                <div class="soundboard-grid" id="pl-snd"></div>
              </details>
            </div>
          </div>

          <p class="playable-footnote">The covers in the interactive preview are invented demo titles. Real phone captures are below.</p>
        </div>
      </div>
    </section>

    <!-- Supported Systems -->
    <section class="section section-alt">
      <div class="container">
        <div class="section-header">
          <div>
            <h2>Supported systems</h2>
            <p class="section-lead">Pick a file, folder, or zip archive and Allulator identifies the system automatically.</p>
          </div>
          <a class="proof-link" href="/systems/">Compare all 14 systems →</a>
        </div>
        <div class="platform-grid">
        ${platformRows}
        </div>
      </div>
    </section>

    <!-- What Allulator does (no decorative icon boxes, no nested card borders) -->
    <section class="section">
      <div class="container">
        <div class="section-header-stack">
          <h2>What Allulator does</h2>
        </div>

        <div class="grid-3">
          <div class="feature-item">
            <h3>One library</h3>
            <p>Browse PC, Mac, Switch 2, PlayStation, Nintendo, and Android games as a carousel or cover grid, with optional <a class="inline-link" href="/requirements/#covers">SteamGridDB</a> covers.</p>
          </div>

          <div class="feature-item">
            <h3>Controller navigation everywhere</h3>
            <p>Use every screen without touching the display. One setup page configures Xbox, PlayStation, Razer Kishi, and standard Android controllers across all engines.</p>
          </div>

          <div class="feature-item">
            <h3>One menu over every game</h3>
            <p>Swipe from the left edge or press the controller guide button for pause, aspect ratio, frame caps, touch layout, cheats, and save states in the same place every time.</p>
          </div>

          <div class="feature-item">
            <h3>Thermal and frame control</h3>
            <p>Keep the phone cooler on Windows games, lock frame rates, upscale with AMD FSR or Snapdragon GSR, and add frames with your own copy of Lossless Scaling.</p>
          </div>

          <div class="feature-item">
            <h3>Portable game saves</h3>
            <p>Scan your phone for game saves, export backups anytime, and restore them cleanly. Classic consoles also support instant save states and dual-screen layouts.</p>
          </div>

          <div class="feature-item">
            <h3>Plain-language settings</h3>
            <p>Tune picture, performance, controls, saves, and storage globally or per game, alongside live CPU, GPU, wattage, and frame-time sidebars.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Real Hardware Captures -->
    <section class="section section-alt" id="real-hardware">
      <div class="container">
        <div class="section-header-stack">
          <h2>On a phone</h2>
          <p class="section-lead">Captured on a OnePlus 15 (Snapdragon 8 Elite Gen 5, 16 GB RAM). Click any capture to enlarge.</p>
        </div>

        <div class="proof-grid">
          <figure class="proof-card">
            <img src="assets/img/stray.jpg" width="1600" height="734" alt="Stray Windows game running at 720p 30 fps on Android in Allulator" loading="lazy" decoding="async" data-lightbox>
            <figcaption>
              <div class="proof-title">
                <span class="proof-platform">${glyphSvg(winPlatform)}<span>Stray (Windows)</span></span>
                <a class="proof-link" href="https://github.com/m4xmya/Allulator/releases/download/v0.2.0/windows-stray.mp4" target="_blank" rel="noopener noreferrer">Watch video ↗</a>
              </div>
              <span class="proof-desc">720p locked to 30 fps at 4.2 W with live thermal telemetry. <a class="inline-link" href="/windows-on-android/">Windows details</a></span>
            </figcaption>
          </figure>

          <figure class="proof-card">
            <img src="assets/img/control.jpg" width="1600" height="734" alt="Control Ultimate Edition Mac game running at 1080p 30 fps on Android via Machlator" loading="lazy" decoding="async" data-lightbox>
            <figcaption>
              <div class="proof-title">
                <span class="proof-platform">${glyphSvg(macPlatform)}<span>Control Ultimate Edition (Mac)</span></span>
                <a class="proof-link" href="https://github.com/m4xmya/Allulator/releases/download/v0.2.0/mac-control.mp4" target="_blank" rel="noopener noreferrer">Watch video ↗</a>
              </div>
              <span class="proof-desc">Apple Silicon binary at 1080p, 27 to 31 fps via Metal-to-Vulkan translation. <a class="inline-link" href="/mac-and-switch-2-on-android/">Mac details</a></span>
            </figcaption>
          </figure>

          <figure class="proof-card">
            <img src="assets/img/elden-ring.jpg" width="1600" height="734" alt="Elden Ring Tarnished Edition Switch 2 game running at 1080p 30 fps in Allulator" loading="lazy" decoding="async" data-lightbox>
            <figcaption>
              <div class="proof-title">
                <span class="proof-platform">${glyphSvg(sw2Platform)}<span>Elden Ring (Switch 2)</span></span>
                <span class="badge-warn">Experimental</span>
              </div>
              <span class="proof-desc">1080p at 28 to 31 fps in its first cave on ARM64 and Vulkan. Heavy thermal load.</span>
            </figcaption>
          </figure>

          <figure class="proof-card">
            <img src="assets/img/menu.jpg" width="1600" height="734" alt="Allulator unified in-game settings overlay over Stray" loading="lazy" decoding="async" data-lightbox>
            <figcaption>
              <div class="proof-title">
                <span>In-game menu</span>
                <a class="proof-link" href="/retro-consoles/">Retro consoles →</a>
              </div>
              <span class="proof-desc">Same overlay over every system for aspect ratio, FPS cap, controls, and saves.</span>
            </figcaption>
          </figure>
        </div>

        <div class="portrait-grid">
          <figure class="portrait-card">
            <img src="assets/img/game-page.jpg" width="640" height="1395" alt="Allulator game page with play button and quick settings" loading="lazy" decoding="async" data-lightbox>
            <figcaption><strong>Game page</strong>Launch, settings, saves, and storage in one screen.</figcaption>
          </figure>
          <figure class="portrait-card">
            <img src="assets/img/performance.png" width="640" height="1395" alt="Allulator performance settings screen with upscaling and thermal controls" loading="lazy" decoding="async" data-lightbox>
            <figcaption><strong>Performance</strong>Resolution, frame limit, FSR, GSR, and cooling switches.</figcaption>
          </figure>
          <figure class="portrait-card">
            <img src="assets/img/saves.png" width="640" height="1395" alt="Allulator game saves backup and restore screen" loading="lazy" decoding="async" data-lightbox>
            <figcaption><strong>Saves</strong>Find, export, and restore saves across every engine.</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- Engines Table (capped to 6 rows with Show more) -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <h2>Engines</h2>
            <p class="section-lead">Allulator pairs a custom Kotlin and Jetpack Compose interface with open-source emulation engines. Full licenses are in <a class="inline-link" href="${SITE.noticeUrl}" target="_blank" rel="noopener noreferrer">NOTICE.md</a>.</p>
          </div>
        </div>

        <div class="table-wrap">
          <table id="engines-table">
            <thead>
              <tr>
                <th>System</th>
                <th>How it runs</th>
                <th>Built on</th>
              </tr>
            </thead>
            <tbody>
              ${engineRows}
            </tbody>
          </table>
        </div>
        <div class="table-footer">
          <button class="btn btn-secondary btn-sm" type="button" data-show-more="engines-table" data-more-label="Show all 14 engines" data-less-label="Show fewer" aria-expanded="false">Show all 14 engines</button>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="section section-alt">
      <div class="container">
        <div class="section-header">
          <h2>Common questions</h2>
          <a class="proof-link" href="/faq/">Read all 12 questions →</a>
        </div>
        <div class="faq-list">
          ${topFaqs}
        </div>
      </div>
    </section>

    <!-- Single Legal Notice + Download Band -->
    <section class="section-tight" style="padding-bottom:72px">
      <div class="container" style="display:grid;gap:18px">
        <div class="notice">
          <strong>Experimental software, only for games you own</strong>
          <p>
            Some games run well, some run poorly, and many do not run yet. Allulator contains no games, BIOS, keys, or firmware, and piracy is prohibited under the <a class="inline-link" href="/terms/">Terms of Use</a>.
          </p>
        </div>

        <div class="action-band">
          <div>
            <h2 style="margin:0">Download Allulator</h2>
            <p>Latest release APK (~700 MB) on GitHub Releases. Free under GPL-3.0, no account required.</p>
          </div>
          <div class="hero-actions">
            <a class="btn btn-secondary" href="/requirements/">Check requirements</a>
            <a class="btn btn-secondary" href="${SITE.releasesUrl}" target="_blank" rel="noopener noreferrer">Download APK</a>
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
    extraHead: '  <link rel="stylesheet" href="assets/css/playable.css?v=3">',
    extraScripts: '  <script src="assets/js/engage.js?v=3" defer></script>\n  <script src="assets/js/playable.js?v=3" defer></script>',
  });
}

// ============================================================================
// Page 2: Supported Systems (/systems/)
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

  const cards = PLATFORMS.map((p) => {
    const isSelf = p.page === "/systems/";
    const inner = `
            <div class="card-head">
              <span class="proof-platform">${glyphSvg(p)}<h3 style="margin:0">${esc(p.name)}</h3></span>
              ${isSelf ? "" : '<span class="row-cue" aria-hidden="true">→</span>'}
            </div>
            <p>${esc(p.how)}</p>
            <div class="card-meta">
              <div><strong>Engine:</strong> ${esc(p.builtOn.length ? p.builtOn.map((b) => b.name).join(", ") : "Native Android launcher")}</div>
              <div><strong>BIOS:</strong> ${esc(p.bios)}</div>
            </div>`;
    return isSelf
      ? `\n          <article class="card">${inner}\n          </article>`
      : `\n          <a class="card card-link" href="${p.page}">${inner}\n          </a>`;
  }).join("");

  const body = `
    <section class="page-hero">
      <div class="container">
        ${renderBreadcrumb([
          { name: "Home", path: "/" },
          { name: "Supported systems", path: "/systems/" },
        ])}
        <h1>Supported systems</h1>
        <p class="lead">All 14 platforms share one library, one controller map, and one in-game menu.</p>
        <div class="page-actions">
          <a class="btn btn-primary btn-sm" href="/requirements/">Check requirements</a>
          <a class="btn btn-secondary btn-sm" href="/windows-on-android/">Windows</a>
          <a class="btn btn-secondary btn-sm" href="/mac-and-switch-2-on-android/">Mac and Switch 2</a>
          <a class="btn btn-secondary btn-sm" href="/retro-consoles/">Retro consoles</a>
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
        <div class="grid-2" style="align-items:center;gap:28px">
          <div>
            <h2>Automatic detection and grid view</h2>
            <p class="section-lead" style="margin-bottom:14px">
              Select a game file, folder, or single game inside a <code>.zip</code> archive and Allulator inspects the file header to detect the platform.
            </p>
            <p style="color:var(--text-muted);margin:0">
              Shared components include Ryujinx's shader translator, SPIRV-Cross, AMD FidelityFX Super Resolution, Snapdragon Game Super Resolution, libadrenotools, dav1d, and libvpx.
            </p>
          </div>
          <figure class="proof-card">
            <img src="../assets/img/grid.png" width="1371" height="616" alt="Allulator home screen displayed as a grid of game covers" loading="lazy" decoding="async" data-lightbox>
            <figcaption><span class="proof-desc">Switch between carousel and cover grid views anytime.</span></figcaption>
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
        { name: "Supported systems", path: "/systems/" },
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
    headline: "Play Windows PC Games on Android with Allulator",
    description:
      "How Allulator runs Windows PC games on Android using Wine, Box64/FEX, and DXVK with thermal management, FSR/GSR upscaling, and controller support.",
    image: `${SITE.baseUrl}/assets/img/stray.jpg`,
    dateModified: SITE.lastMod,
    author: { "@type": "Organization", name: "Allulator" },
  };

  const body = `
    <section class="page-hero">
      <div class="container">
        ${renderBreadcrumb([
          { name: "Home", path: "/" },
          { name: "Systems", path: "/systems/" },
          { name: "Windows on Android", path: "/windows-on-android/" },
        ])}
        <h1>Windows PC games on Android</h1>
        <p class="lead">Wine with Box64 or FEX and DXVK, integrated from Winlator-Ludashi and Winlator inside Allulator's unified interface.</p>
        <div class="page-actions">
          <a class="btn btn-primary btn-sm" href="${SITE.releasesUrl}" target="_blank" rel="noopener noreferrer">Download APK</a>
          <a class="btn btn-secondary btn-sm" href="https://github.com/m4xmya/Allulator/releases/download/v0.2.0/windows-stray.mp4" target="_blank" rel="noopener noreferrer">Watch Stray video ↗</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <figure class="proof-card" style="margin-bottom:32px">
          <img src="../assets/img/stray.jpg" width="1600" height="734" alt="Stray Windows PC game running at 720p 30 fps on Android inside Allulator" fetchpriority="high" decoding="async" data-lightbox>
          <figcaption>
            <div class="proof-title">
              <span>Stray at 720p, locked to 30 fps (4.2 W)</span>
              <a class="proof-link" href="https://github.com/m4xmya/Allulator/releases/download/v0.2.0/windows-stray.mp4" target="_blank" rel="noopener noreferrer">Watch video ↗</a>
            </div>
            <span class="proof-desc">Captured on OnePlus 15 (Snapdragon 8 Elite Gen 5, 16 GB RAM) showing Allulator's thermal and frame-time sidebar.</span>
          </figcaption>
        </figure>

        <div class="grid-3">
          <div class="feature-item">
            <h3>Wine, Box64 or FEX, and DXVK</h3>
            <p>Translates x86 and x64 instructions to 64-bit ARM and converts DirectX graphics calls to Vulkan on Adreno GPUs.</p>
          </div>
          <div class="feature-item">
            <h3>Thermal controls</h3>
            <p>Turn on "Keep the phone cooler", cap frame rates for steady pacing, and watch live CPU, GPU, body, and battery temperatures.</p>
          </div>
          <div class="feature-item">
            <h3>Upscaling and frame generation</h3>
            <p>Use AMD FSR or Snapdragon GSR to sharpen lower internal resolutions, and optionally add frames with your own copy of Lossless Scaling.</p>
          </div>
        </div>

        <div class="prose" style="margin-top:40px">
          <h2>How Allulator handles Windows titles</h2>
          <ul>
            <li><strong>Plain settings:</strong> Pick a Windows game folder and tune picture, performance, controls, and saves without editing raw container flags.</li>
            <li><strong>Shared controller map:</strong> Xbox, PlayStation, and Razer Kishi gamepads work identically across Windows and console titles.</li>
            <li><strong>Offline "Start without Steam":</strong> Off by default, for legally purchased Windows games that fail to launch because the Steam client cannot run here. Piracy is forbidden under the <a href="/terms/">Terms of Use</a>.</li>
            <li><strong>Save backups:</strong> Scan, export, and restore Windows game saves directly from the game page.</li>
          </ul>

          <h2>Hardware expectations</h2>
          <p>
            Modern 3D Windows titles need a 64-bit ARM phone on Android 13 or newer with a Qualcomm Snapdragon SoC, Adreno GPU, and 12 to 16 GB RAM. Read the full <a href="/requirements/">Requirements guide</a>.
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
        { name: "Systems", path: "/systems/" },
        { name: "Windows on Android", path: "/windows-on-android/" },
      ]),
    ],
    body,
    prefix: "../",
  });
}

// ============================================================================
// Page 4: Mac & Switch 2 (/mac-and-switch-2-on-android/)
// ============================================================================
function buildMacSwitch2() {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: "Run Apple Silicon Mac and Switch 2 Games on Android with Allulator",
    description:
      "How Allulator runs Apple Silicon Mac binaries via Machlator (Metal to Vulkan) and Switch 2 binaries natively on ARM64 + Vulkan on Android phones.",
    image: `${SITE.baseUrl}/assets/img/control.jpg`,
    dateModified: SITE.lastMod,
    author: { "@type": "Organization", name: "Allulator" },
  };

  const macPlatform = PLATFORMS.find((p) => p.id === "mac");
  const sw2Platform = PLATFORMS.find((p) => p.id === "switch2");

  const body = `
    <section class="page-hero">
      <div class="container">
        ${renderBreadcrumb([
          { name: "Home", path: "/" },
          { name: "Systems", path: "/systems/" },
          { name: "Mac and Switch 2", path: "/mac-and-switch-2-on-android/" },
        ])}
        <h1>Apple Silicon Mac and Switch 2 on Android</h1>
        <p class="lead">Compatible ARM64 binaries execute natively on your phone's CPU with graphics translated directly to Vulkan.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="proof-grid" style="margin-bottom:32px">
          <figure class="proof-card">
            <img src="../assets/img/control.jpg" width="1600" height="734" alt="Control Ultimate Edition Mac game running at 1080p 30 fps on Android in Allulator" fetchpriority="high" decoding="async" data-lightbox>
            <figcaption>
              <div class="proof-title">
                <span class="proof-platform">${glyphSvg(macPlatform)}<span>Control Ultimate Edition (Mac)</span></span>
                <a class="proof-link" href="https://github.com/m4xmya/Allulator/releases/download/v0.2.0/mac-control.mp4" target="_blank" rel="noopener noreferrer">Watch video ↗</a>
              </div>
              <span class="proof-desc">1080p capped to 30 fps (27 to 31 fps in play) using a native Mach-O loader and Metal-to-Vulkan translation.</span>
            </figcaption>
          </figure>

          <figure class="proof-card">
            <img src="../assets/img/elden-ring.jpg" width="1600" height="734" alt="Elden Ring Tarnished Edition Switch 2 running at 1080p 30 fps on Android" loading="lazy" decoding="async" data-lightbox>
            <figcaption>
              <div class="proof-title">
                <span class="proof-platform">${glyphSvg(sw2Platform)}<span>Elden Ring (Switch 2)</span></span>
                <span class="badge-warn">Experimental</span>
              </div>
              <span class="proof-desc">1080p capped to 30 fps (28 to 31 fps in its first cave) on OnePlus 15. Generates heavy heat under load.</span>
            </figcaption>
          </figure>
        </div>

        <div class="grid-2">
          <article class="card">
            <h3>Apple Silicon Mac (Machlator)</h3>
            <p style="margin-bottom:10px">
              Powered by <a class="inline-link" href="https://github.com/K1rAQu/Machlator" target="_blank" rel="noopener noreferrer">Machlator</a>, Allulator loads ARM64 macOS Mach-O binaries natively and translates Apple Metal to Vulkan with SPIRV-Cross.
            </p>
            <p>With no x86 CPU emulation overhead, compatible titles can run at 1080p on Snapdragon Adreno hardware.</p>
          </article>

          <article class="card">
            <h3>Switch 2 on ARM64 and Vulkan</h3>
            <p style="margin-bottom:10px">
              Built on <a class="inline-link" href="https://github.com/0xm3trix/elden-native" target="_blank" rel="noopener noreferrer">Elden Native</a>, <a class="inline-link" href="https://git.eden-emu.dev/Wick3dPhant0m/BananaNative" target="_blank" rel="noopener noreferrer">Banana Native</a>, and <a class="inline-link" href="https://github.com/seedds/nxnative" target="_blank" rel="noopener noreferrer">nxnative</a> using Ryujinx's shader translator.
            </p>
            <p>Runs ARM64 instructions natively inside the same controller layout, HUD sidebar, and save manager.</p>
          </article>
        </div>

        <div class="notice" style="margin-top:24px">
          <strong>Experimental compatibility</strong>
          <p>
            Only a subset of Mac and Switch 2 titles run today. Expect high RAM usage (12 to 16 GB) and high phone temperatures under 1080p load. Allulator includes no games, keys, or firmware.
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
        { name: "Systems", path: "/systems/" },
        { name: "Mac and Switch 2", path: "/mac-and-switch-2-on-android/" },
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
            <div class="card-head">
              <span class="proof-platform">${glyphSvg(p)}<h3 style="margin:0">${esc(p.name)}</h3></span>
            </div>
            <p>${esc(p.how)}</p>
            <div class="card-meta">
              <div><strong>Core:</strong> ${renderBuiltOn(p.builtOn)}</div>
              <div><strong>BIOS:</strong> ${esc(p.bios)}</div>
            </div>
          </article>`
      )
      .join("");

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: "PlayStation, PS2, PSP, PS Vita, N64, GameCube, DS, 3DS and Game Boy on Android",
    description:
      "Allulator unifies SwanStation, ARMSX2 (PCSX2), PPSSPP, Vita3K, Mupen64Plus-Next, Dolphin, melonDS DS, Azahar, and mGBA into one Android 13+ app.",
    image: `${SITE.baseUrl}/assets/img/controls.png`,
    dateModified: SITE.lastMod,
    author: { "@type": "Organization", name: "Allulator" },
  };

  const body = `
    <section class="page-hero">
      <div class="container">
        ${renderBreadcrumb([
          { name: "Home", path: "/" },
          { name: "Systems", path: "/systems/" },
          { name: "Retro consoles", path: "/retro-consoles/" },
        ])}
        <h1>PlayStation and Nintendo consoles</h1>
        <p class="lead">Nine classic console engines unified under shared save states, cheats, touch buttons, and controller mapping.</p>
      </div>
    </section>

    <section class="section" id="sony">
      <div class="container">
        <div class="section-header-stack">
          <h2>Sony PlayStation</h2>
        </div>
        <div class="grid-2">${renderGroup(sony)}</div>
      </div>
    </section>

    <section class="section section-alt" id="nintendo">
      <div class="container">
        <div class="section-header-stack">
          <h2>Nintendo consoles and handhelds</h2>
          <p class="section-lead">No BIOS required to start. DS and 3DS include side-by-side dual screens, direct touch, microphone, lid close, and motion input.</p>
        </div>
        <div class="grid-2">${renderGroup(nintendo)}</div>

        <div class="notice" style="margin-top:20px">
          <strong>Known Nintendo limitations</strong>
          <p>
            Encrypted 3DS dumps and <code>.cia</code> files cannot be added. Wii games are not supported yet, and DSi, 3DS, and Game Boy Camera hardware are not emulated. Start GameCube games at 1x native resolution.
          </p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid-2" style="align-items:center;gap:28px">
          <div>
            <h2>Shared controller setup and touch layout</h2>
            <p class="section-lead" style="margin-bottom:12px">
              Configure an Xbox, PlayStation, or Razer Kishi gamepad once for every console.
            </p>
            <p style="color:var(--text-muted);margin:0">
              On-screen touch controls can be dragged, resized, or hidden, and dual-screen DS and 3DS layouts switch orientation with one tap.
            </p>
          </div>
          <figure class="proof-card">
            <img src="../assets/img/controls.png" width="1400" height="642" alt="Allulator controller configuration and live button test screen" loading="lazy" decoding="async" data-lightbox>
            <figcaption><span class="proof-desc">Controller setup with live button, trigger, and stick verification.</span></figcaption>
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
        { name: "Systems", path: "/systems/" },
        { name: "Retro consoles", path: "/retro-consoles/" },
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
        text: "Open GitHub Releases (github.com/m4xmya/Allulator/releases/latest) and download the latest APK (~700 MB).",
      },
      {
        "@type": "HowToStep",
        name: "Install the APK on your Android 13+ phone",
        text: "Open the APK and allow installation from your browser or file manager. No account or sign-in is needed.",
      },
      {
        "@type": "HowToStep",
        name: "Add your own games and optional BIOS files",
        text: "Accept the Terms of Use, then select a game file, folder, or .zip archive. Allulator detects the platform automatically and prompts for your own console BIOS only when required (PS2 or retail PS Vita).",
      },
    ],
  };

  const body = `
    <section class="page-hero">
      <div class="container">
        ${renderBreadcrumb([
          { name: "Home", path: "/" },
          { name: "Requirements and install", path: "/requirements/" },
        ])}
        <h1>Requirements and installation</h1>
        <p class="lead">Hardware expectations, BIOS requirements per system, and APK install steps for Android 13+.</p>
        <div class="page-actions">
          <a class="btn btn-primary btn-sm" href="${SITE.releasesUrl}" target="_blank" rel="noopener noreferrer">Download APK</a>
          <a class="btn btn-secondary btn-sm" href="${SITE.actionsUrl}" target="_blank" rel="noopener noreferrer">View CI builds</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header-stack">
          <h2>What you need</h2>
          <p class="section-lead">Developed primarily on a OnePlus 15 (Snapdragon 8 Elite Gen 5, 16 GB RAM). Retro consoles run on a wider range of Android 13+ devices.</p>
        </div>

        <div class="table-wrap" style="margin-bottom:36px">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Requirement</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Phone and OS</strong></td>
                <td>64-bit ARM (ARM64-v8a), Android 13 or newer. Built for Qualcomm Snapdragon phones with Adreno GPUs; non-Adreno GPUs may not work on modern engines.</td>
              </tr>
              <tr>
                <td><strong>Memory and storage</strong></td>
                <td>The APK is ~700 MB and takes several GB once set up, plus each game's own size. Large Windows, Mac, and Switch 2 titles benefit from 12 to 16 GB RAM.</td>
              </tr>
              <tr>
                <td><strong>Games</strong></td>
                <td>Your own original, legally owned copies.</td>
              </tr>
              <tr>
                <td><strong>PlayStation 2</strong></td>
                <td>Your own console's BIOS file (requested on first PS2 launch).</td>
              </tr>
              <tr>
                <td><strong>PS Vita</strong></td>
                <td>Two system files from your console for retail games (unencrypted only). Homebrew needs none.</td>
              </tr>
              <tr>
                <td><strong>PlayStation 1</strong></td>
                <td>No BIOS required (includes free OpenBIOS).</td>
              </tr>
              <tr>
                <td><strong>Nintendo 3DS</strong></td>
                <td>No BIOS required. Games must be unencrypted (<code>.cia</code> not supported).</td>
              </tr>
              <tr>
                <td><strong>Nintendo DS</strong></td>
                <td>No BIOS required except for DSi-only or encrypted dumps.</td>
              </tr>
              <tr>
                <td><strong>Windows, Mac, PSP, N64, GameCube, Game Boy</strong></td>
                <td>No console BIOS required.</td>
              </tr>
              <tr>
                <td><strong>Controller</strong></td>
                <td>Optional. Xbox, PlayStation, Razer Kishi, Backbone, and standard Android HID gamepads work out of the box.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="grid-2" id="install">
          <article class="card">
            <h3>Install or update the APK</h3>
            <p>
              Download the newest release APK from GitHub Releases and install it on your phone. Updating over an older version keeps your library, saves, and settings intact.
            </p>
          </article>

          <article class="card" id="covers">
            <h3>Optional SteamGridDB artwork</h3>
            <p>
              To fetch vertical cover art automatically, paste your own free <a class="inline-link" href="https://www.steamgriddb.com" target="_blank" rel="noopener noreferrer">SteamGridDB</a> API key in Allulator settings.
            </p>
          </article>
        </div>

        <div class="prose" style="margin-top:36px">
          <h2>Build from source</h2>
          <p>
            Every push to <code>main</code> builds via GitHub Actions. To compile locally, install JDK 17 and the Android SDK and NDK specified in <code>.github/workflows/build.yml</code>, then run:
          </p>
          <p><code>./gradlew :app:assembleRelease</code></p>
          <p>
            Read <a href="${SITE.repoUrl}/blob/main/docs/SIGNING.md" target="_blank" rel="noopener noreferrer">docs/SIGNING.md</a> for release signing, or <a href="${SITE.issuesUrl}" target="_blank" rel="noopener noreferrer">open an issue</a> with your phone model and game name to report compatibility.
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
        { name: "Requirements and install", path: "/requirements/" },
      ]),
    ],
    body,
    prefix: "../",
  });
}

// ============================================================================
// Page 7: FAQ (/faq/)
// ============================================================================
function buildFaq() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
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
        ${renderBreadcrumb([
          { name: "Home", path: "/" },
          { name: "FAQ", path: "/faq/" },
        ])}
        <h1>Frequently asked questions</h1>
        <p class="lead">Supported hardware, BIOS requirements, APK size, controls, and licensing.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="faq-list">
          ${faqHtml}
        </div>

        <div class="action-band" style="margin-top:32px">
          <div>
            <h2 style="margin:0">Report a compatibility issue</h2>
            <p>Include the game name, phone model, processor, and Android version.</p>
          </div>
          <div class="hero-actions">
            <a class="btn btn-primary btn-sm" href="${SITE.issuesUrl}" target="_blank" rel="noopener noreferrer">Open GitHub issue</a>
            <a class="btn btn-secondary btn-sm" href="${SITE.planUrl}" target="_blank" rel="noopener noreferrer">View roadmap</a>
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
    name: "Allulator Terms of Use, Legal Disclaimer and Open Source Licenses",
    url: `${SITE.baseUrl}/terms/`,
    dateModified: SITE.lastMod,
  };

  const body = `
    <section class="page-hero">
      <div class="container">
        ${renderBreadcrumb([
          { name: "Home", path: "/" },
          { name: "Terms and disclaimer", path: "/terms/" },
        ])}
        <h1>Terms of use and disclaimer</h1>
        <p class="lead">Version 1, 23 December 2026. For the Allulator app and its published builds.</p>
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

        <h2>Terms of use</h2>
        <h3>1. Your own, original games only</h3>
        <p>You may use Allulator only with games and software that you own as original copies, or that their makers let you use for free. You copy them yourself, from hardware and media that are yours, and only where the law allows it.</p>

        <h3>2. No piracy</h3>
        <p>You may not use Allulator to run, copy, share, or sell pirated games, to run cracked copies, or to circumvent copy protection. Requests for games, keys, firmware, or cracks are closed immediately. The offline "Start without Steam" option exists solely for Windows games you legally purchased that cannot launch because the Steam client cannot run in the environment.</p>

        <h3>3. No hacking</h3>
        <p>Allulator does not break into, unlock, or modify any console, computer, account, store, or online service. You may not use it as part of doing so or to cheat in online games.</p>

        <h3>4. You are responsible</h3>
        <p>You decide what you run and where. You are responsible for complying with the laws of your jurisdiction and the terms accepted from the makers of your games, hardware, and accounts.</p>

        <h3>5. No liability and no warranty</h3>
        <p>Allulator is provided "as is", with no warranty of any kind. It may fail to run, lose saves or data, or cause a device to become hot. To the extent permitted by law, authors and contributors are not liable for any damage arising from its use. Keep backups of important saves.</p>

        <h3>6. Source code and licenses</h3>
        <p>
          Allulator's source code is licensed under <a href="${SITE.licenseUrl}" target="_blank" rel="noopener noreferrer">GPL-3.0</a>, and every integrated open-source engine keeps its own license as documented in <a href="${SITE.noticeUrl}" target="_blank" rel="noopener noreferrer">NOTICE.md</a>. Nothing in these terms restricts rights granted by those open-source licenses.
        </p>

        <h3>7. Rights holders and contact</h3>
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
        { name: "Terms and disclaimer", path: "/terms/" },
      ]),
    ],
    body,
    prefix: "../",
  });
}

// ============================================================================
// 404 Page (Plain, literal copy — zero cute slogans)
// ============================================================================
function build404() {
  const body = `
    <section class="section">
      <div class="container">
        <h1>Page not found</h1>
        <p class="lead" style="margin:8px 0 24px">The page you requested does not exist or has moved.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="/">Go to home</a>
          <a class="btn btn-secondary" href="/systems/">View supported systems</a>
          <a class="btn btn-secondary" href="/faq/">Read FAQ</a>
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

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE.baseUrl}/sitemap.xml
`;
fs.writeFileSync(path.join(ROOT, "robots.txt"), robots, "utf8");

const manifest = {
  name: "Allulator — Multi-System Android Emulator",
  short_name: "Allulator",
  description: SITE.tagline,
  start_url: "/",
  display: "standalone",
  background_color: "#0F1014",
  theme_color: "#0F1014",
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

fs.writeFileSync(path.join(ROOT, ".nojekyll"), "", "utf8");

console.log(`Built ${PAGES.length} deslopped SEO pages + 404.html + sitemap.xml + robots.txt + manifest.webmanifest`);
