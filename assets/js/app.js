/* ==========================================================================
   Allulator — Shared Site Script (Zero dead code)
   Theme toggle, mobile nav, screenshot lightbox, show-more tables, release tag.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var ACCENTS = ["bone", "orange", "lime", "sunset", "ice", "red"];

  function syncIcons(accent) {
    if (ACCENTS.indexOf(accent) === -1) accent = "bone";
    root.setAttribute("data-accent", accent);
    document.querySelectorAll("[data-brand-icon]").forEach(function (img) {
      var prefix = img.getAttribute("data-prefix") || "";
      img.setAttribute("src", prefix + "assets/img/icon-" + accent + ".svg");
    });
  }

  function applyTheme(theme) {
    if (theme !== "light" && theme !== "dark") theme = "dark";
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem("allulator_theme", theme); } catch (e) {}

    var toggle = document.querySelector("[data-theme-toggle]");
    if (toggle) {
      var label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
      toggle.setAttribute("aria-label", label);
      toggle.setAttribute("title", label);
      var sun = toggle.querySelector("[data-icon-sun]");
      var moon = toggle.querySelector("[data-icon-moon]");
      if (sun && moon) {
        sun.style.display = theme === "dark" ? "block" : "none";
        moon.style.display = theme === "dark" ? "none" : "block";
      }
    }
    window.dispatchEvent(new CustomEvent("allulator:themechange", { detail: { theme: theme } }));
  }

  // Restore saved preferences (and honour shareable URL query params if present)
  try {
    var params = new URLSearchParams(window.location.search);
    var qAccent = params.get("accent");
    var qTheme = params.get("theme");
    var savedAccent = (qAccent && ACCENTS.indexOf(qAccent) !== -1) ? qAccent : localStorage.getItem("allulator_accent");
    if (savedAccent) syncIcons(savedAccent);
    var savedTheme = (qTheme === "light" || qTheme === "dark") ? qTheme : localStorage.getItem("allulator_theme");
    if (savedTheme) applyTheme(savedTheme);
  } catch (e) {}

  var themeBtn = document.querySelector("[data-theme-toggle]");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  var menuBtn = document.querySelector("[data-mobile-menu]");
  var navLinks = document.querySelector("[data-nav-links]");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Show more / Show fewer for capped tables
  document.querySelectorAll("[data-show-more]").forEach(function (btn) {
    var targetId = btn.getAttribute("data-show-more");
    var moreLabel = btn.getAttribute("data-more-label") || "Show more";
    var lessLabel = btn.getAttribute("data-less-label") || "Show fewer";
    btn.addEventListener("click", function () {
      var table = document.getElementById(targetId);
      if (!table) return;
      var expanded = btn.getAttribute("aria-expanded") === "true";
      table.querySelectorAll("tr.is-extra").forEach(function (row) {
        row.hidden = expanded;
      });
      btn.setAttribute("aria-expanded", expanded ? "false" : "true");
      btn.textContent = expanded ? moreLabel : lessLabel;
    });
  });

  // Lightbox modal for hardware screenshots
  var lightbox = document.getElementById("lightbox");
  if (lightbox) {
    var lbImg = lightbox.querySelector("img");
    var lbCap = lightbox.querySelector(".lightbox-caption");
    var lbClose = lightbox.querySelector(".lightbox-close");

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
    }

    document.querySelectorAll("[data-lightbox]").forEach(function (img) {
      img.addEventListener("click", function () {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
        lbCap.textContent = img.alt;
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
        lbClose.focus();
      });
    });

    lbClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lightbox.classList.contains("is-open")) closeLightbox();
    });
  }

  // Non-blocking latest GitHub release tag for tooltips / download label
  var releaseTargets = document.querySelectorAll("[data-latest-release]");
  if (releaseTargets.length && window.fetch) {
    fetch("https://api.github.com/repos/m4xmya/Allulator/releases/latest", {
      headers: { Accept: "application/vnd.github+json" }
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.tag_name) return;
        releaseTargets.forEach(function (el) { el.textContent = data.tag_name; });
      })
      .catch(function () {});
  }
})();
