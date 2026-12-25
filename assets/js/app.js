/* ==========================================================================
   Allulator Landing Site — Progressive Enhancement Script
   Handles: 6-accent theme switcher, Dark/Light toggle, interactive hero
   showcase tabs, screenshot lightbox, mobile nav, & live GitHub release tag.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var ACCENTS = ["bone", "orange", "lime", "sunset", "ice", "red"];

  function applyAccent(accent) {
    if (ACCENTS.indexOf(accent) === -1) accent = "bone";
    root.setAttribute("data-accent", accent);
    try { localStorage.setItem("allulator_accent", accent); } catch (e) {}

    document.querySelectorAll("[data-brand-icon]").forEach(function (brandIcon) {
      var prefix = brandIcon.getAttribute("data-prefix") || "";
      brandIcon.setAttribute("src", prefix + "assets/img/icon-" + accent + ".svg");
    });

    document.querySelectorAll("[data-accent-choice]").forEach(function (btn) {
      var active = btn.getAttribute("data-accent-choice") === accent;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function applyTheme(theme) {
    if (theme !== "light" && theme !== "dark") theme = "dark";
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem("allulator_theme", theme); } catch (e) {}

    var toggle = document.querySelector("[data-theme-toggle]");
    if (toggle) {
      toggle.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
      toggle.setAttribute("title", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
      var sun = toggle.querySelector("[data-icon-sun]");
      var moon = toggle.querySelector("[data-icon-moon]");
      if (sun && moon) {
        sun.style.display = theme === "dark" ? "block" : "none";
        moon.style.display = theme === "dark" ? "none" : "block";
      }
    }
    window.dispatchEvent(new CustomEvent("allulator:themechange", { detail: { theme: theme } }));
  }

  // Restore persisted preferences
  try {
    var savedAccent = localStorage.getItem("allulator_accent");
    if (savedAccent) applyAccent(savedAccent);
    var savedTheme = localStorage.getItem("allulator_theme");
    if (savedTheme) applyTheme(savedTheme);
  } catch (e) {}

  // Bind accent picker buttons
  document.querySelectorAll("[data-accent-choice]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyAccent(btn.getAttribute("data-accent-choice"));
    });
  });

  // Bind dark/light theme toggle
  var themeBtn = document.querySelector("[data-theme-toggle]");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  // Mobile navigation drawer
  var menuBtn = document.querySelector("[data-mobile-menu]");
  var navLinks = document.querySelector("[data-nav-links]");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Interactive Hero Phone Showcase Tabs
  var stageImg = document.querySelector("[data-stage-img]");
  var stageCaption = document.querySelector("[data-stage-caption]");
  var stageTabs = document.querySelectorAll("[data-stage-tab]");
  if (stageImg && stageTabs.length) {
    stageTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        stageTabs.forEach(function (t) {
          t.classList.remove("is-active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");

        var src = tab.getAttribute("data-src");
        var alt = tab.getAttribute("data-alt");
        var caption = tab.getAttribute("data-caption");
        var video = tab.getAttribute("data-video");

        stageImg.setAttribute("src", src);
        stageImg.setAttribute("alt", alt);
        if (stageCaption) {
          stageCaption.textContent = caption;
          if (video) {
            var sep = document.createTextNode(" · ");
            var link = document.createElement("a");
            link.href = video;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Watch gameplay video";
            stageCaption.appendChild(sep);
            stageCaption.appendChild(link);
          }
        }
      });
    });
  }

  // Lightbox modal for screenshots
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

  // Non-blocking latest GitHub release tag enhancement
  var releaseTargets = document.querySelectorAll("[data-latest-release]");
  if (releaseTargets.length && window.fetch) {
    fetch("https://api.github.com/repos/m4xmya/Allulator/releases/latest", {
      headers: { Accept: "application/vnd.github+json" }
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.tag_name) return;
        releaseTargets.forEach(function (el) {
          el.textContent = data.tag_name;
        });
      })
      .catch(function () {});
  }
})();
